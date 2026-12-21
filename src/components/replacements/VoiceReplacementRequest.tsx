import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useMemberDirectory } from "@/hooks/useMemberDirectory";
import { DirectoryMember, cargoLabel, fullName, voiceOf } from "@/lib/memberDirectory";
import { MemberChoiceCard } from "@/components/members/MemberChoiceCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mic, Users, RefreshCw, Send, Clock, CheckCircle, XCircle, AlertCircle, AlertTriangle, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format, addDays } from "date-fns";
import { es } from "date-fns/locale";

interface Service {
  id: string;
  title: string;
  service_date: string;
  leader: string;
  assigned_group_id: string | null;
  worship_groups?: {
    id: string;
    name: string;
    color_theme: string;
  };
}

interface GroupSeat {
  group_id: string;
  user_id: string;
  is_leader: boolean | null;
  mic_order: number | null;
}

interface VoiceRequest {
  id: string;
  service_id: string;
  original_member_id: string;
  replacement_member_id: string;
  group_name: string;
  voice_type: string | null;
  mic_position: number | null;
  reason: string | null;
  notes: string | null;
  status: string;
  requested_at: string;
  expires_at: string | null;
}

const VoiceReplacementRequest = () => {
  const { members: directory, byId, isLoading: directoryLoading } = useMemberDirectory();
  const [services, setServices] = useState<Service[]>([]);
  const [seats, setSeats] = useState<GroupSeat[]>([]);
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [selectedReplacement, setSelectedReplacement] = useState<string>('');
  const [reason, setReason] = useState('');
  const [pendingRequests, setPendingRequests] = useState<VoiceRequest[]>([]);
  const [myRequests, setMyRequests] = useState<VoiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const { data: { user } } = await supabase.auth.getUser();

      // Fetch upcoming services with group info
      const today = new Date().toISOString().split('T')[0];
      const { data: servicesData } = await supabase
        .from('services')
        .select(`
          *,
          worship_groups (id, name, color_theme)
        `)
        .gte('service_date', today)
        .order('service_date', { ascending: true })
        .limit(20);

      setServices(servicesData || []);

      // The singers of each group, as saved in Grupos
      const { data: seatsData } = await supabase
        .from('group_members')
        .select('group_id, user_id, is_leader, mic_order')
        .eq('is_active', true)
        .order('mic_order', { ascending: true });

      setSeats(seatsData || []);

      // Fetch pending requests
      const { data: pendingData } = await supabase
        .from('voice_replacement_requests')
        .select('*')
        .eq('status', 'pending');

      setPendingRequests(pendingData || []);

      // Fetch user's requests
      if (user) {
        const { data: myRequestsData } = await supabase
          .from('voice_replacement_requests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);

        setMyRequests(myRequestsData || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const service = services.find(s => s.id === selectedService);
  const assignedGroup = service?.worship_groups?.name || null;
  const assignedGroupId = service?.worship_groups?.id || service?.assigned_group_id || null;

  const { assignedMembers, availableReplacements, replacementWarning } = useMemo(() => {
    const toSinger = (seat: GroupSeat) => {
      const member = byId.get(seat.user_id);
      return member && member.is_active ? { member, seat } : null;
    };
    const singers = seats.map(toSinger).filter(Boolean) as { member: DirectoryMember; seat: GroupSeat }[];
    const assigned = singers.filter(s => s.seat.group_id === assignedGroupId);
    const assignedIds = new Set(assigned.map(s => s.member.id));
    // Resting groups first, then the group that already sings that day
    const resting = singers.filter(s => !assignedIds.has(s.member.id));
    const seen = new Set<string>();
    const candidates = [...resting, ...assigned]
      .filter(s => s.member.id !== selectedMember)
      .filter(s => (seen.has(s.member.id) ? false : (seen.add(s.member.id), true)))
      .map(s => ({ ...s, singsThatDay: assignedIds.has(s.member.id) }));

    let warning: string | null = null;
    if (service && selectedReplacement) {
      const day = service.service_date.split('T')[0];
      const clash = services.find(s =>
        s.service_date.split('T')[0] === day &&
        seats.some(seat => seat.user_id === selectedReplacement && seat.group_id === (s.worship_groups?.id || s.assigned_group_id)),
      );
      const who = byId.get(selectedReplacement);
      if (clash) {
        warning = `⚠️ ${who ? fullName(who) : 'Este corista'} ya está asignado/a para hacer coros en el servicio de ${clash.title} el mismo día.`;
      }
    }
    return { assignedMembers: assigned, availableReplacements: candidates, replacementWarning: warning };
  }, [seats, byId, assignedGroupId, selectedMember, selectedReplacement, service, services]);

  const selectService = (id: string) => {
    setSelectedService(id);
    setSelectedMember('');
    setSelectedReplacement('');
  };

  const handleSubmitRequest = async () => {
    if (!selectedService || !selectedMember || !selectedReplacement || !assignedGroup) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }

    try {
      setSubmitting(true);

      const selectedSeat = assignedMembers.find(m => m.member.id === selectedMember);
      
      const { error } = await supabase
        .from('voice_replacement_requests')
        .insert({
          service_id: selectedService,
          original_member_id: selectedMember,
          replacement_member_id: selectedReplacement,
          group_name: assignedGroup,
          voice_type: (selectedSeat && voiceOf(selectedSeat.member)) || null,
          mic_position: selectedSeat?.seat.mic_order ?? null,
          reason: reason || null,
          status: 'pending',
          expires_at: addDays(new Date(), 1).toISOString()
        });

      if (error) throw error;

      toast.success('Solicitud de reemplazo enviada');
      
      // Reset form
      setSelectedService('');
      setSelectedMember('');
      setSelectedReplacement('');
      setReason('');
      
      fetchData();
    } catch (error: any) {
      console.error('Error creating request:', error);
      toast.error(error.message || 'Error al crear solicitud');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespondToRequest = async (requestId: string, action: 'accepted' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('voice_replacement_requests')
        .update({
          status: action,
          responded_at: new Date().toISOString()
        })
        .eq('id', requestId);

      if (error) throw error;

      toast.success(`Solicitud ${action === 'accepted' ? 'aceptada' : 'rechazada'}`);
      fetchData();
    } catch (error) {
      console.error('Error responding to request:', error);
      toast.error('Error al responder solicitud');
    }
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { variant: 'secondary' as const, icon: Clock, label: 'Pendiente', color: 'text-yellow-600' },
      accepted: { variant: 'default' as const, icon: CheckCircle, label: 'Aceptada', color: 'text-green-600' },
      rejected: { variant: 'destructive' as const, icon: XCircle, label: 'Rechazada', color: 'text-red-600' },
      expired: { variant: 'outline' as const, icon: AlertCircle, label: 'Expirada', color: 'text-gray-500' }
    };
    const { variant, icon: Icon, label, color } = config[status as keyof typeof config] || config.pending;
    return (
      <Badge variant={variant} className={`flex items-center gap-1 ${color}`}>
        <Icon className="w-3 h-3" />
        {label}
      </Badge>
    );
  };

  const getMemberNameById = (memberId: string) => {
    const member = byId.get(memberId);
    return member ? fullName(member) : 'Desconocido';
  };

  const getServiceInfo = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    if (!service) return 'Servicio desconocido';
    return `${service.title} - ${format(new Date(service.service_date), "EEEE d 'de' MMMM", { locale: es })}`;
  };

  if (loading || directoryLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Service Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Seleccionar Servicio
          </CardTitle>
          <CardDescription>
            Selecciona el servicio para ver los coristas asignados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedService} onValueChange={selectService}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona el servicio" />
            </SelectTrigger>
            <SelectContent>
              {services.map(service => (
                <SelectItem key={service.id} value={service.id}>
                  <div className="flex items-center gap-2">
                    <span>{service.title}</span>
                    <span className="text-muted-foreground">
                      - {format(new Date(service.service_date), "EEE d MMM", { locale: es })}
                    </span>
                    {service.worship_groups?.name && (
                      <Badge variant="outline" className="ml-2 text-xs">
                        {service.worship_groups.name}
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Assigned Group Members */}
      {assignedGroup && assignedMembers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              {assignedGroup} - Asignados
            </CardTitle>
            <CardDescription>
              Selecciona el corista que necesita reemplazo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {assignedMembers.map(({ member, seat }) => (
                <MemberChoiceCard
                  key={member.id}
                  member={member}
                  selected={selectedMember === member.id}
                  selectedClassName="border-purple-500 bg-purple-50 dark:bg-purple-950"
                  onSelect={() => { setSelectedMember(member.id); setSelectedReplacement(''); }}
                >
                  <p className="text-xs text-muted-foreground">{voiceOf(member) || cargoLabel(member.cargo)}</p>
                  {seat.mic_order != null && (
                    <Badge variant="outline" className="text-[10px] mt-1">Micrófono #{seat.mic_order}</Badge>
                  )}
                  {seat.is_leader && <Badge className="text-[10px] mt-1">Líder de grupo</Badge>}
                </MemberChoiceCard>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Replacements */}
      {selectedMember && availableReplacements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-green-500" />
              Coristas Disponibles para Reemplazo
            </CardTitle>
            <CardDescription>
              Selecciona quién hará el reemplazo
            </CardDescription>
          </CardHeader>
          <CardContent>
            {replacementWarning && (
              <Alert className="mb-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                  {replacementWarning}
                </AlertDescription>
              </Alert>
            )}
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {availableReplacements.map(({ member, singsThatDay }) => (
                <MemberChoiceCard
                  key={member.id}
                  member={member}
                  disableOnLeave
                  selected={selectedReplacement === member.id}
                  selectedClassName="border-green-500 bg-green-50 dark:bg-green-950"
                  onSelect={() => setSelectedReplacement(member.id)}
                >
                  <p className="text-xs text-muted-foreground">{voiceOf(member) || cargoLabel(member.cargo)}</p>
                  {singsThatDay && !member.on_leave && (
                    <Badge variant="outline" className="text-[10px] mt-1 whitespace-normal">Ya canta ese día</Badge>
                  )}
                </MemberChoiceCard>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reason and Submit */}
      {selectedMember && selectedReplacement && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              Enviar Solicitud
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Razón (opcional)</Label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explica el motivo del reemplazo..."
                className="resize-none"
                rows={3}
              />
            </div>

            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm">
                <strong>Resumen:</strong> {getMemberNameById(selectedMember)} será reemplazado/a por{' '}
                <strong>{getMemberNameById(selectedReplacement)}</strong> en {assignedGroup}
              </p>
            </div>

            <Button 
              onClick={handleSubmitRequest} 
              disabled={submitting}
              className="w-full"
            >
              {submitting ? (
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Enviar Solicitud de Reemplazo
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              Solicitudes Pendientes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingRequests.map(request => (
              <div key={request.id} className="p-4 border rounded-lg space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{getServiceInfo(request.service_id)}</p>
                    <p className="text-sm text-muted-foreground">
                      {getMemberNameById(request.original_member_id)} solicita que le reemplaces
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Grupo: {request.group_name} {request.voice_type && `• Voz: ${request.voice_type}`}
                    </p>
                  </div>
                  {getStatusBadge(request.status)}
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleRespondToRequest(request.id, 'accepted')}
                    className="flex-1"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aceptar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRespondToRequest(request.id, 'rejected')}
                    className="flex-1"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Rechazar
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* My Requests */}
      {myRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Mis Solicitudes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {myRequests.map(request => (
              <div key={request.id} className="p-3 border rounded-lg flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium">{getServiceInfo(request.service_id)}</p>
                  <p className="text-xs text-muted-foreground">
                    Reemplazo: {getMemberNameById(request.replacement_member_id)} • {request.group_name}
                  </p>
                </div>
                {getStatusBadge(request.status)}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default VoiceReplacementRequest;
