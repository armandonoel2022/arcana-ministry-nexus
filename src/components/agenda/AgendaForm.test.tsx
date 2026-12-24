import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AgendaForm } from './AgendaForm';
Object.defineProperty(HTMLElement.prototype, 'hasPointerCapture', {value:()=>false, configurable:true});
Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {value:()=>{}, configurable:true});
const fixtures = vi.hoisted(() => ({preview: vi.fn(), insert: vi.fn()}));
vi.mock('@/hooks/useMemberDirectory', () => ({useMemberDirectory: () => ({members: [
  {id:'k', nombres:'Keyla Yanira', apellidos:'Medrano Medrano', cargo:'corista', cargos:['directora_alabanza'], is_active:true, on_leave:false},
  {id:'i', nombres:'Inactivo', cargo:'director_alabanza', is_active:false},
], isLoading:false, isError:false})}));
vi.mock('@/integrations/supabase/client', () => ({supabase:{from:()=>({select:()=>({eq:async()=>({data:[],error:null})}),insert:fixtures.insert})}}));
vi.mock('@/components/notifications/ServiceNotificationOverlay', () => ({default:(props:any)=>{fixtures.preview(props); return <div>Vista del borrador</div>;}}));
describe('Agenda service draft', () => {
 it('offers Keyla from an additional ministry role, but not inactive directors',async()=>{
  render(<AgendaForm onSuccess={()=>{}}/>);
  fireEvent.keyDown(screen.getByRole('combobox',{name:'Directores activos'}), {key:'ArrowDown'});
  expect(await screen.findByRole('option',{name:'Keyla Yanira Medrano Medrano'})).toBeVisible();
  expect(screen.queryByRole('option',{name:'Inactivo'})).toBeNull();
 });
 it('requires a date, title and director before opening a preview and never saves it',async()=>{
  render(<AgendaForm onSuccess={()=>{}}/>);
  fixtures.preview.mockClear();
  fireEvent.click(screen.getByRole('button',{name:'Vista Previa Overlay'}));
  expect(await screen.findByText('El líder es requerido')).toBeVisible();
  expect(fixtures.preview).not.toHaveBeenCalled();
  expect(fixtures.insert).not.toHaveBeenCalled();
 });
});
