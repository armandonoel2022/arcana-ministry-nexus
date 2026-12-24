import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import ServiceNotificationOverlay from './ServiceNotificationOverlay';
const calls = vi.hoisted(()=>({emptyDirectory:false,from:vi.fn(()=>({select:()=>({eq:()=>({eq:()=>({order:async()=>({data:[{user_id:'k',mic_order:1},{user_id:'v',mic_order:2}],error:null})})})})})), notification:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:calls.from}}));
vi.mock('@/services/memberStatusService',()=>({clearInactiveMembersCache:()=>{},getInactiveMemberIds:async()=>new Set()}));
vi.mock('@/services/notificationService',()=>({createBroadcastNotification:calls.notification}));
vi.mock('@/hooks/useMemberDirectory',()=>({useMemberDirectory:()=>({isLoading:false,members:calls.emptyDirectory ? [] : roster,byId:new Map(roster.map(m=>[m.id,m]))})}));
const roster = [
 {id:'k',nombres:'Keyla Yanira',apellidos:'Medrano Medrano',grupo:'grupo_keyla',is_active:true,on_leave:false,voz_instrumento:'Soprano'},
 {id:'v',nombres:'Voz del grupo',apellidos:'Keyla',grupo:'grupo_keyla',is_active:true,on_leave:false,voz_instrumento:'Alto'},
 {id:'a',nombres:'Voz de otro',apellidos:'grupo',grupo:'grupo_aleida',is_active:true,on_leave:false,voz_instrumento:'Alto'},
];
describe('Draft overlay',()=>{
 it('does not refetch repeatedly when a failed directory returns a fresh empty array',async()=>{
  calls.emptyDirectory=true;
  calls.from.mockClear();
  const draft={id:'empty',service_date:'2026-12-31',title:'Fin de año',leader:'Keyla',service_type:'especial',location:'Templo',special_activity:null,worship_groups:{id:'g',name:'Grupo de Keyla'}};
  const view=render(<MemoryRouter><ServiceNotificationOverlay forceShow skipSaveNotification previewService={draft}/></MemoryRouter>);
  try {
   await waitFor(()=>expect(screen.getByText('Director/a de Alabanza')).toBeVisible());
   view.rerender(<MemoryRouter><ServiceNotificationOverlay forceShow skipSaveNotification previewService={draft}/></MemoryRouter>);
   await waitFor(()=>expect(calls.from).toHaveBeenCalledTimes(1));
  } finally { calls.emptyDirectory=false; }
 });
 it('special services show the assigned group and selected director, not every group',async()=>{
  render(<MemoryRouter><ServiceNotificationOverlay forceShow skipSaveNotification previewService={{id:'special',service_date:'2026-12-31',title:'Fin de año',leader:'Keyla Yanira Medrano Medrano',service_type:'especial',location:'Templo',special_activity:null,worship_groups:{id:'g',name:'Grupo de Keyla'}}}/></MemoryRouter>);
  expect(await screen.findByText('Director/a de Alabanza')).toBeVisible();
  expect(screen.getByText('Keyla Yanira Medrano Medrano')).toBeVisible();
  expect(screen.getByText('Grupo de Keyla')).toBeVisible();
  expect(screen.getByText('Voz del grupo')).toBeVisible();
  expect(screen.queryByText('Voz de otro')).toBeNull();
  expect(screen.queryByText('Participan todos los integrantes')).toBeNull();
 });
 it('Todos is explicit, keeps the selected director, and omits individual voices',async()=>{
  render(<MemoryRouter><ServiceNotificationOverlay forceShow skipSaveNotification previewService={{id:'all',service_date:'2026-12-31',title:'Fin de año',leader:'Keyla Yanira Medrano Medrano',service_type:'especial',all_groups:true,location:'Templo',special_activity:null}}/></MemoryRouter>);
  expect(await screen.findByText('Participan todos los integrantes')).toBeVisible();
  expect(screen.getByText('Todos')).toBeVisible();
  expect(screen.getByText('Keyla Yanira Medrano Medrano')).toBeVisible();
  expect(screen.queryByText('Responsables de Voces')).toBeNull();
  expect(screen.queryByText('Voz del grupo')).toBeNull();
 });
 it('renders only the draft of December 31 at its selected time without reading weekly services or writing notifications',async()=>{
  calls.from.mockClear();
  render(<MemoryRouter><ServiceNotificationOverlay forceShow skipSaveNotification previewService={{id:'draft',service_date:'2026-12-31',service_time:'19:00',title:'Culto de Fin de Año',leader:'Keyla Yanira Medrano Medrano',service_type:'regular',location:'Templo Principal',special_activity:null,worship_groups:{id:'g',name:'Grupo de Keyla'},director_profile:{id:'k',full_name:'Keyla Yanira Medrano Medrano'}}}/></MemoryRouter>);
  expect(await screen.findByText('Vista previa del servicio · No se ha guardado')).toBeVisible();
  expect(screen.getByText('jueves, 31 de diciembre')).toBeVisible();
  expect(screen.getByText('Culto de Fin de Año')).toBeVisible();
  expect(screen.getByText('7:00 PM')).toBeVisible();
  expect(screen.queryByRole('button',{name:'Guardar en Notificaciones'})).toBeNull();
  expect(calls.from).not.toHaveBeenCalled();
  expect(calls.notification).not.toHaveBeenCalled();
 });
});
