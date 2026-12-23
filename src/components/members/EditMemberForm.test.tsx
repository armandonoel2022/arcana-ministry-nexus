import { describe, it, vi, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import EditMemberForm from './EditMemberForm';
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
const mocks=vi.hoisted(()=>({rpc:vi.fn(async()=>({data:'m',error:null}))}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{rpc:mocks.rpc,from:(table:string)=>{const q:any={select:()=>q,eq:()=>q,order:()=>q,maybeSingle:async()=>({data:null,error:null}),then:(fn:any)=>Promise.resolve({data:table==='member_ministry_roles'?[{ministry_role:'pastor'}]:[],error:null}).then(fn)};return q;}}}));
vi.mock('@/hooks/use-toast',()=>({useToast:()=>({toast:vi.fn()})}));
describe('multiple member assignments',()=>{
 it('saves the primary role, an additional role and both instruments in one operation',async()=>{
 render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><EditMemberForm member={{id:'m',nombres:'Prueba',apellidos:'Integrante',cargo:'pastor'}} /></QueryClientProvider>);
 const save=screen.getByRole('button',{name:'Actualizar Integrante'});
 await waitFor(()=>expect(save).toBeEnabled());
 fireEvent.click(screen.getByRole('checkbox',{name:'Músico'}));
 fireEvent.change(screen.getByLabelText('Voz/Instrumentos'),{target:{value:'Piano; Bajo'}});
 fireEvent.click(save);
 await waitFor(()=>expect(mocks.rpc).toHaveBeenCalledWith('save_member_with_roles',expect.objectContaining({p_member_id:'m',p_roles:expect.arrayContaining(['pastor','musico']),p_details:expect.objectContaining({cargo:'pastor',voz_instrumento:'Piano; Bajo'})})));
 });
});
