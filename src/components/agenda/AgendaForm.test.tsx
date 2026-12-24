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
vi.mock('@/integrations/supabase/client', () => ({supabase:{auth:{getUser:async()=>({data:{user:{id:'test'}}})},from:()=>({select:()=>({eq:async()=>({data:[],error:null})}),insert:fixtures.insert})}}));
vi.mock('@/components/notifications/ServiceNotificationOverlay', () => ({default:(props:any)=>{fixtures.preview(props); return <div>Vista del borrador</div>;}}));
describe('Agenda service draft', () => {
 it('stores Todos explicitly without sending a non-UUID group id or changing the director',async()=>{
  fixtures.insert.mockResolvedValue({error:null});
  render(<AgendaForm onSuccess={()=>{}}/>);
  fireEvent.change(screen.getByLabelText('Dirige'),{target:{value:'Keyla Yanira Medrano Medrano'}});
  fireEvent.change(screen.getByLabelText('Servicio'),{target:{value:'Fin de año'}});
  fireEvent.click(screen.getByRole('button',{name:'Fecha'}));
  fireEvent.click(await screen.findByRole('gridcell',{name:'31'}));
  fireEvent.keyDown(screen.getByRole('combobox',{name:'Grupo Asignado'}),{key:'ArrowDown'});
  fireEvent.click(await screen.findByRole('option',{name:'Todos'}));
  fireEvent.click(screen.getByRole('button',{name:'Guardar Servicio'}));
  await waitFor(()=>expect(fixtures.insert).toHaveBeenCalledWith([expect.objectContaining({all_groups:true,assigned_group_id:null,leader:'Keyla Yanira Medrano Medrano'})]));
  fixtures.insert.mockClear();
 });
 it.each(['9:00 AM', '9:00 PM'])('allows selecting the special-service preset %s', async (label) => {
  render(<AgendaForm onSuccess={()=>{}}/>);
  fireEvent.keyDown(screen.getByRole('combobox', {name:'Horario predeterminado'}), {key:'ArrowDown'});
  fireEvent.click(await screen.findByRole('option', {name:label}));
  expect(screen.getByRole('combobox', {name:'Horario predeterminado'})).toHaveTextContent(label);
 });
 it('allows minute-exact custom time and switching back to a preset', async () => {
  render(<AgendaForm onSuccess={()=>{}}/>);
  const selector = screen.getByRole('combobox', {name:'Horario predeterminado'});
  fireEvent.keyDown(selector, {key:'ArrowDown'});
  fireEvent.click(await screen.findByRole('option', {name:'Otro horario'}));
  const input = screen.getByLabelText('Hora exacta del servicio');
  fireEvent.change(input, {target:{value:'21:35'}});
  expect(input).toHaveValue('21:35');
  fireEvent.click(screen.getByRole('button', {name:'Abrir reloj'}));
  expect(input).toHaveFocus();
  fireEvent.keyDown(selector, {key:'ArrowDown'});
  fireEvent.click(await screen.findByRole('option', {name:'9:00 AM'}));
  expect(selector).toHaveTextContent('9:00 AM');
  expect(screen.queryByLabelText('Hora exacta del servicio')).toBeNull();
 });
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
