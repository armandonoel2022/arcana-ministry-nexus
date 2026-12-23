import { describe, expect, it } from 'vitest';
import { DirectoryMember, canCover, leaveBadge, multimediaSections, musicianSubstitutes, musiciansOf, voiceOf } from './memberDirectory';

const member = (over: Partial<DirectoryMember>): DirectoryMember => ({
  id: 'x', nombres: 'N', apellidos: 'A', photo_url: null, cargo: 'musico', grupo: 'musicos',
  voz_instrumento: null, is_active: true, on_leave: false, leave_type: null, ...over,
});

describe('leave label', () => {
  it('shows the medical leave label when the reason is visible', () => {
    expect(leaveBadge(member({ on_leave: true, leave_type: 'enfermedad' }))).toBe('Licencia por enfermedad');
  });
  it('shows a generic label when the reason is hidden', () => {
    expect(leaveBadge(member({ on_leave: true, leave_type: null }))).toBe('De licencia');
  });
  it('shows nothing for available members', () => {
    expect(leaveBadge(member({}))).toBeNull();
  });
});

describe('who can cover', () => {
  const drummerA = member({ id: 'a', voz_instrumento: 'Bateria' });
  const drummerB = member({ id: 'b', voz_instrumento: 'Batería', on_leave: true });
  const inactive = member({ id: 'c', voz_instrumento: 'Bateria', is_active: false });
  const bass = member({ id: 'd', voz_instrumento: 'Bajo' });
  const all = [drummerA, drummerB, inactive, bass];

  it('lists same-instrument musicians, keeping those on leave but not deactivated records', () => {
    expect(musicianSubstitutes(all, drummerA).map((m) => m.id)).toEqual(['b']);
    expect(musiciansOf(all).map((m) => m.id)).toEqual(['a', 'b', 'd']);
  });
  it('does not let a member on leave cover', () => {
    expect(canCover(drummerB)).toBe(false);
    expect(canCover(drummerA)).toBe(true);
  });
});

describe('multimedia and voices', () => {
  it('groups active multimedia staff by role', () => {
    const sections = multimediaSections([
      member({ id: '1', grupo: 'multimedia', cargo: 'camarografo' }),
      member({ id: '2', grupo: 'multimedia', cargo: 'camarografo', is_active: false }),
      member({ id: '3', grupo: 'multimedia', cargo: 'director_multimedia' }),
    ]);
    expect(sections.find((s) => s.key === 'camaras')?.members.map((m) => m.id)).toEqual(['1']);
    expect(sections.find((s) => s.key === 'director')?.members.map((m) => m.id)).toEqual(['3']);
  });
  it('cleans the voice text', () => {
    expect(voiceOf(member({ voz_instrumento: 'Voz Tenor' }))).toBe('Tenor');
    expect(voiceOf(member({ voz_instrumento: 'Otro' }))).toBe('');
  });
});

describe('multiple assignments', () => {
  it('keeps multimedia roles even when the primary role belongs to another team', () => {
    const m=member({id:'multi',grupo:'danza',cargo:'directora_danza',cargos:['encargado_streaming']});
    expect(multimediaSections([m]).find(s=>s.key==='streaming')?.members).toEqual([m]);
  });
  it('allows a pastor to cover an instrument without belonging to the music team', () => {
    expect(musiciansOf([member({id:'pastor',cargo:'pastor',grupo:'directiva',voz_instrumento:'Piano'})]).map(m=>m.id)).toEqual(['pastor']);
  });
  it('finds substitutes for the selected second instrument', () => {
    const a=member({id:'a',voz_instrumento:'Piano; Bajo'}); const b=member({id:'b',voz_instrumento:'Bajo'});
    expect(musicianSubstitutes([a,b],a,'Bajo').map(m=>m.id)).toEqual(['b']);
  });
});
