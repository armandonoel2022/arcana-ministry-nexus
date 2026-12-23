import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useMemberDirectory } from '@/hooks/useMemberDirectory';
import { MemberChoiceCard } from '@/components/members/MemberChoiceCard';
import { fullName, canCover } from '@/lib/memberDirectory';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function FloorReplacementRequest() {
  const directory = useMemberDirectory();
  const client = useQueryClient();
  const [service, setService] = useState('');
  const [original, setOriginal] = useState('');
  const [replacement, setReplacement] = useState('');
  const [reason, setReason] = useState('');
  const data = useQuery({ queryKey: ['floor-replacements'], queryFn: async () => {
    const results = await Promise.all([
      supabase.from('floor_team_members').select('*'),
      supabase.from('services').select('id,title,service_date').gt('service_date', new Date().toISOString()).lt('service_date', '2027-01-01T04:00:00Z').order('service_date'),
      supabase.from('floor_replacement_requests').select('*').order('created_at', { ascending: false }),
      supabase.rpc('can_manage_floor'),
    ]);
    for (const r of results) if (r.error) throw r.error;
    return { team: results[0].data, services: results[1].data, requests: results[2].data, manage: results[3].data };
  }});
  const mutation = useMutation({ mutationFn: async (response?: { id: string; status: string }) => {
    if (!response && (!service || !original || !replacement || !directory.byId.get(replacement) || !canCover(directory.byId.get(replacement)!))) throw new Error('Selecciona un servicio y un suplente disponible');
    const result = response
      ? await supabase.from('floor_replacement_requests').update({ status: response.status }).eq('id', response.id)
      : await supabase.from('floor_replacement_requests').insert({ service_id: service, original_member_id: original, replacement_member_id: replacement, reason: reason.trim() || null });
    if (result.error) throw result.error;
  }, onSuccess: () => { toast.success('Solicitud guardada'); setOriginal(''); setReplacement(''); setReason(''); client.invalidateQueries({ queryKey: ['floor-replacements'] }); }, onError: (e: Error) => toast.error(e.message) });
  if (data.isLoading || directory.isLoading) return <p role="status">Cargando equipo de Piso…</p>;
  if (data.isError || directory.isError) return <div role="alert">No se pudo cargar el equipo. <Button onClick={() => { data.refetch(); client.invalidateQueries({ queryKey: ['member-directory'] }); }}>Reintentar</Button></div>;
  const staff = (data.data?.team ?? []).filter(t => t.team_role === 'staff').map(t => directory.byId.get(t.member_id)).filter((m): m is NonNullable<typeof m> => !!m);
  const director = directory.byId.get(data.data?.team?.find(t => t.team_role === 'director')?.member_id);
  return <div className="space-y-5">
    <Card><CardHeader><CardTitle>Dirección de Piso</CardTitle></CardHeader><CardContent className="space-y-4">
      <p>Directora: <strong>{director ? fullName(director) : 'Ruth Santana'}</strong></p>
      {director && <MemberChoiceCard member={director} />}
      <p className="text-sm text-muted-foreground">Selecciona el servicio, quién necesita reemplazo y quién lo cubrirá. Ruth o un administrador revisará la solicitud.</p>
      <Select value={service} onValueChange={v => { setService(v); setOriginal(''); setReplacement(''); }}><SelectTrigger aria-label="Servicio de Piso"><SelectValue placeholder="Selecciona el servicio" /></SelectTrigger><SelectContent>{data.data?.services?.map(s => <SelectItem key={s.id} value={s.id}>{s.title} · {new Intl.DateTimeFormat('es-DO', { timeZone: 'America/Santo_Domingo', dateStyle: 'short', timeStyle: 'short' }).format(new Date(s.service_date))}</SelectItem>)}</SelectContent></Select>
      {!data.data?.services?.length && <p>No hay servicios próximos de 2026.</p>}
      <h2 className="font-semibold">Equipo de Piso</h2><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{staff.map(m => <MemberChoiceCard key={m.id} member={m} selected={original === m.id} onSelect={() => { setOriginal(m.id); setReplacement(''); }}><span className="text-xs">Encargado de Piso</span></MemberChoiceCard>)}</div>
    </CardContent></Card>
    {original && <Card><CardHeader><CardTitle>¿Quién hará el reemplazo?</CardTitle></CardHeader><CardContent><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{staff.filter(m => m.id !== original && m.is_active).map(m => <MemberChoiceCard key={m.id} member={m} disableOnLeave selected={replacement === m.id} onSelect={() => setReplacement(m.id)} />)}</div></CardContent></Card>}
    {replacement && <Card><CardContent className="pt-6 space-y-4"><label htmlFor="floor-reason">Motivo (opcional)</label><Textarea id="floor-reason" value={reason} onChange={e => setReason(e.target.value)} /><Button disabled={!service || mutation.isPending} onClick={() => mutation.mutate(undefined)}>Enviar Solicitud de Piso</Button></CardContent></Card>}
    <Card><CardHeader><CardTitle>Solicitudes de Piso</CardTitle></CardHeader><CardContent className="space-y-3">{!data.data?.requests?.length && <p>No hay solicitudes registradas.</p>}{data.data?.requests?.map(r => <div key={r.id} className="border rounded-lg p-4 space-y-2"><p className="break-words">{directory.byId.get(r.original_member_id) ? fullName(directory.byId.get(r.original_member_id)!) : 'Integrante'} → {directory.byId.get(r.replacement_member_id) ? fullName(directory.byId.get(r.replacement_member_id)!) : 'Suplente'}</p><p>{data.data.services?.find(s => s.id === r.service_id)?.title ?? 'Servicio'} · {({pending:'Pendiente',accepted:'Aceptada',rejected:'Rechazada'})[r.status]}</p>{r.reason && <p className="break-words">{r.reason}</p>}{data.data.manage && r.status === 'pending' && <div className="flex gap-2"><Button disabled={mutation.isPending} onClick={() => mutation.mutate({ id:r.id,status:'accepted' })}>Aprobar</Button><Button variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate({ id:r.id,status:'rejected' })}>Rechazar</Button></div>}</div>)}</CardContent></Card>
  </div>;
}
