import { normalizeName } from '@/lib/memberPhotos';

/** A member as every signed-in user may see it: no contact details, no private leave reason. */
export interface DirectoryMember {
  id: string;
  nombres: string | null;
  apellidos: string | null;
  photo_url: string | null;
  cargo: string | null;
  cargos?: string[];
  grupo: string | null;
  voz_instrumento: string | null;
  is_active: boolean;
  on_leave: boolean;
  /** Only present when the viewer is allowed to know the reason. */
  leave_type: string | null;
}

export const fullName = (m: Pick<DirectoryMember, 'nombres' | 'apellidos'>) =>
  `${m.nombres ?? ''} ${m.apellidos ?? ''}`.replace(/\s+/g, ' ').trim();

export const initialsOf = (name: string) =>
  name.split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('').toUpperCase();

const LEAVE_BADGES: Record<string, string> = {
  enfermedad: 'Licencia por enfermedad',
  maternidad: 'Licencia por maternidad',
  estudios: 'Licencia por estudios',
  trabajo: 'Licencia por trabajo',
  vacaciones: 'De vacaciones',
  permiso: 'De permiso',
  disciplina: 'Proceso disciplinario',
  suspension: 'Suspensión',
  expulsion: 'Expulsión',
  baja_definitiva: 'Baja definitiva',
};

/** Label shown on a member who is on leave today; null when the member is available. */
export function leaveBadge(member: Pick<DirectoryMember, 'on_leave' | 'leave_type'> | undefined): string | null {
  if (!member?.on_leave) return null;
  return (member.leave_type && LEAVE_BADGES[member.leave_type]) || 'De licencia';
}

const CARGO_LABELS: Record<string, string> = {
  director_piso: 'Directora de Piso',
  directora_danza: 'Directora de Danza',
  encargado_piso: 'Encargado de Piso',
  encargada_piso: 'Encargada de Piso',
  pastor: 'Pastor',
  pastora: 'Pastora',
  director_alabanza: 'Director de Alabanza',
  directora_alabanza: 'Directora de Alabanza',
  corista: 'Corista',
  director_musical: 'Director Musical',
  musico: 'Músico',
  sonidista: 'Sonidista',
  director_multimedia: 'Director Multimedia',
  encargado_proyeccion: 'Proyección',
  encargado_streaming: 'Streaming',
  camarografo: 'Cámara',
  'camarógrafa': 'Cámara',
};

export const cargoLabel = (cargo: string | null | undefined) =>
  (cargo && CARGO_LABELS[cargo]) || '';

/** "Voz Tenor" -> "Tenor"; empty for records without a real voice. */
export function voiceOf(member: Pick<DirectoryMember, 'voz_instrumento'>): string {
  const raw = (member.voz_instrumento ?? '').replace(/^voz\s+/i, '').trim();
  return !raw || normalizeName(raw) === 'otro' ? '' : raw;
}

/** Instruments whose record is empty or who only cover as substitutes. */
const INSTRUMENT_OVERRIDES: Record<string, string[]> = {
  '147ba353-6c2e-45b2-8f70-b992400c5766': ['Piano'], // José Neftalí: record has no instrument
  '60b1f3d9-9826-4e5c-a348-cebbdbd2a7c9': ['Piano'], // Roosevelt: occasional piano substitute
  '1d5866c9-cdc1-439e-976a-2d2e6a5aef80': ['Piano'], // María del A.: occasional piano substitute
};

const INSTRUMENT_NAMES: Record<string, string> = {
  bateria: 'Batería',
  bajo: 'Bajo',
  piano: 'Piano',
  'guitarra electrica': 'Guitarra Eléctrica',
  'percusion menor': 'Percusión Menor',
};

export function instrumentsOf(member: Pick<DirectoryMember, 'id' | 'voz_instrumento'>): string[] {
  if (!member.voz_instrumento?.trim() && INSTRUMENT_OVERRIDES[member.id]) return INSTRUMENT_OVERRIDES[member.id];
  return (member.voz_instrumento ?? '')
    .split(/[;,/]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => INSTRUMENT_NAMES[normalizeName(part)] ?? part);
}

/** Active musicians: the music team plus the listed piano substitutes. */
export function musiciansOf(members: DirectoryMember[]): DirectoryMember[] {
  return members.filter(
    (m) =>
      m.is_active &&
      instrumentsOf(m).length > 0 &&
      (instrumentsOf(m).some(i => Object.values(INSTRUMENT_NAMES).includes(i)) || (m.cargos ?? []).some(r => ['musico', 'director_musical'].includes(r)) || m.grupo === 'musicos' || m.cargo === 'musico' || m.cargo === 'director_musical' || !!INSTRUMENT_OVERRIDES[m.id]),
  );
}

/** Who can cover for a musician: others who play the same instrument. People on leave stay listed but are not eligible. */
export function musicianSubstitutes(members: DirectoryMember[], musician: DirectoryMember, selectedInstrument?: string): DirectoryMember[] {
  const instrument = selectedInstrument || instrumentsOf(musician)[0];
  return musiciansOf(members).filter((m) => m.id !== musician.id && instrumentsOf(m).includes(instrument));
}

export const canCover = (member: DirectoryMember) => member.is_active && !member.on_leave;

const MULTIMEDIA_SECTIONS = [
  { key: 'director', title: 'Director Multimedia', cargos: ['director_multimedia'] },
  { key: 'proyeccion', title: 'Proyección', cargos: ['encargado_proyeccion'] },
  { key: 'streaming', title: 'Streaming', cargos: ['encargado_streaming'] },
  { key: 'camaras', title: 'Camarógrafos', cargos: ['camarografo', 'camarógrafa'] },
] as const;

export type MultimediaSectionKey = (typeof MULTIMEDIA_SECTIONS)[number]['key'];

export function multimediaSections(members: DirectoryMember[]) {
  const staff = members.filter((m) => m.is_active);
  return MULTIMEDIA_SECTIONS.map((section) => ({
    key: section.key,
    title: section.title,
    members: staff.filter((m) => [m.cargo, ...(m.cargos ?? [])].some(role => (section.cargos as readonly string[]).includes(role ?? ''))),
  }));
}
