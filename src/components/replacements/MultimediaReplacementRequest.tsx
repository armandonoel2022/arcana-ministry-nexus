import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useMemberDirectory } from "@/hooks/useMemberDirectory";
import { MultimediaSectionKey, cargoLabel, fullName, multimediaSections } from "@/lib/memberDirectory";
import { MemberChoiceCard } from "@/components/members/MemberChoiceCard";
import { Monitor, RefreshCw, Send, Clock, CheckCircle, XCircle, AlertCircle, Calendar, Camera, Video, Projector } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format, addDays } from "date-fns";
import { es } from "date-fns/locale";

interface Service {
  id: string;
  title: string;
  service_date: string;
}

const SECTION_STYLE: Record<MultimediaSectionKey, { icon: typeof Monitor; iconClass: string; selected: string; badge: string }> = {
  director: { icon: Monitor, iconClass: 'text-purple-500', selected: 'border-purple-500 bg-purple-50 dark:bg-purple-950', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' },
  proyeccion: { icon: Projector, iconClass: 'text-blue-500', selected: 'border-blue-500 bg-blue-50 dark:bg-blue-950', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  streaming: { icon: Video, iconClass: 'text-green-500', selected: 'border-green-500 bg-green-50 dark:bg-green-950', badge: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
  camaras: { icon: Camera, iconClass: 'text-orange-500', selected: 'border-orange-500 bg-orange-50 dark:bg-orange-950', badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' },
};

const MultimediaReplacementRequest = () => {
  const { members: directory, byId, isLoading: directoryLoading } = useMemberDirectory();
  const sections = multimediaSections(directory);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [selectedReplacement, setSelectedReplacement] = useState<string>('');
  const [reason, setReason] = useState('');
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const today = new Date().toISOString();
      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .gte('service_date', today)
        .order('service_date', { ascending: true })
        .limit(20);
      
      setServices(servicesData || []);

      const { data: requestsData } = await supabase
        .from('multimedia_replacement_requests')
        .select('*')
        .order('created_at', { ascending: false });

      const pending = (requestsData || []).filter(r => r.status === 'pending');
      setPendingRequests(pending);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRequest = async () => {
    if (!selectedService || !selectedMember || !selectedReplacement) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }

    const section = sections.find(sec => sec.members.some(m => m.id === selectedMember));

    try {
      setSubmitting(true);

      const { error } = await supabase
        .from('multimedia_replacement_requests')
        .insert({
          service_id: selectedService,
          original_member_id: selectedMember,
          replacement_member_id: selectedReplacement,
          role: section?.title || 'Multimedia',
          reason: reason || null,
          status: 'pending',
          expires_at: addDays(new Date(), 1).toISOString()
        });

      if (error) throw error;

      toast.success('Solicitud de reemplazo enviada');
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
        .from('multimedia_replacement_requests')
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

  const getMemberName = (id: string) => {
    const member = byId.get(id);
    return member ? fullName(member) : 'Desconocido';
  };

  const selectedSection = sections.find(sec => sec.members.some(m => m.id === selectedMember));

  // Same role, excluding the person who needs the replacement
  const availableReplacements = selectedSection
    ? selectedSection.members.filter(m => m.id !== selectedMember)
    : [];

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
        </CardHeader>
        <CardContent>
          <Select value={selectedService} onValueChange={setSelectedService}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona el servicio" />
            </SelectTrigger>
            <SelectContent>
              {services.map(service => (
                <SelectItem key={service.id} value={service.id}>
                  {service.title} - {format(new Date(service.service_date), "EEE d MMM, h:mm a", { locale: es })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Staff by Category */}
      {selectedService && (
        <div className="space-y-4">
          {sections.filter(sec => sec.members.length > 0).map(section => {
            const style = SECTION_STYLE[section.key];
            const SectionIcon = style.icon;
            return (
              <Card key={section.key}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <SectionIcon className={`w-4 h-4 ${style.iconClass}`} />
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {section.members.map(member => (
                      <MemberChoiceCard
                        key={member.id}
                        member={member}
                        selected={selectedMember === member.id}
                        selectedClassName={style.selected}
                        onSelect={() => {
                          setSelectedMember(member.id);
                          setSelectedReplacement('');
                        }}
                      >
                        <Badge className={`text-[10px] mt-1 ${style.badge}`}>
                          <SectionIcon className="w-3 h-3 mr-1" />
                          {cargoLabel(member.cargo)}
                        </Badge>
                      </MemberChoiceCard>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Available Replacements */}
      {selectedMember && availableReplacements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-green-500" />
              Personal Disponible para Reemplazo
            </CardTitle>
            <CardDescription>
              Selecciona quién hará el reemplazo de {getMemberName(selectedMember)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {availableReplacements.map(member => (
                <MemberChoiceCard
                  key={member.id}
                  member={member}
                  disableOnLeave
                  selected={selectedReplacement === member.id}
                  selectedClassName="border-green-500 bg-green-50 dark:bg-green-950"
                  onSelect={() => setSelectedReplacement(member.id)}
                />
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
                <strong>Resumen:</strong> {getMemberName(selectedMember)} ({selectedSection?.title}) será reemplazado/a por{' '}
                <strong>{getMemberName(selectedReplacement)}</strong>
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
                    <p className="font-medium">{request.role}</p>
                    <p className="text-sm text-muted-foreground">
                      {getMemberName(request.original_member_id)} → {getMemberName(request.replacement_member_id)}
                    </p>
                  </div>
                  {getStatusBadge(request.status)}
                </div>
                
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleRespondToRequest(request.id, 'accepted')} className="flex-1">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aceptar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleRespondToRequest(request.id, 'rejected')} className="flex-1">
                    <XCircle className="w-4 h-4 mr-2" />
                    Rechazar
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MultimediaReplacementRequest;
