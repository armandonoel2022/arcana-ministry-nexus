import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import ServiceNotificationOverlay from './ServiceNotificationOverlay';
const calls = vi.hoisted(()=>({from:vi.fn(), notification:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:calls.from}}));
vi.mock('@/services/memberStatusService',()=>({clearInactiveMembersCache:()=>{},getInactiveMemberIds:async()=>new Set()}));
vi.mock('@/services/notificationService',()=>({createBroadcastNotification:calls.notification}));
describe('Draft overlay',()=>{
 it('renders only the draft of December 31 at its selected time without reading weekly services or writing notifications',async()=>{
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
