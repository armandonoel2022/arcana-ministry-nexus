import { supabase } from '@/integrations/supabase/client';

/** One programmed list per service: service_songs gives order and purpose, song_selections adds who chose it and the key. */

export type SongPurpose = 'worship' | 'offering' | 'communion';

export interface ServiceSongItem {
  service_id: string;
  song_id: string;
  song_title: string;
  artist?: string;
  key_signature?: string;
  preferred_key?: string;
  difficulty_level?: number;
  category?: string;
  selected_by_name: string;
  selection_reason?: string;
  selected_at: string;
  service_title?: string;
  service_date?: string;
  song_purpose: SongPurpose;
  /** False when the song only exists as a selection and has no programmed row yet. */
  in_program: boolean;
}

export const PURPOSE_LABELS: Record<SongPurpose, string> = {
  worship: 'Alabanza',
  offering: 'Ofrendas',
  communion: 'Santa Comunión',
};

const asPurpose = (value: unknown): SongPurpose =>
  value === 'offering' || value === 'communion' ? value : 'worship';

/** Programmed order first (first added first); songs that only exist as selections follow, oldest first. */
export const mergeServiceSongs = (serviceId: string, program: any[], selections: any[], selectionPurposes: any[] = []): ServiceSongItem[] => {
  const bySong = new Map<string, any>(selections.map((row) => [row.song_id, row]));
  const purposeBySong = new Map<string, unknown>(selectionPurposes.map((row) => [row.song_id, row.song_purpose]));
  const sortedProgram = [...program].sort((a, b) =>
    (a.song_order ?? Number.MAX_SAFE_INTEGER) - (b.song_order ?? Number.MAX_SAFE_INTEGER)
    || String(a.created_at || '').localeCompare(String(b.created_at || '')));
  const used = new Set<string>();
  const list: ServiceSongItem[] = [];
  for (const row of sortedProgram) {
    if (used.has(row.song_id)) continue;
    used.add(row.song_id);
    const selection = bySong.get(row.song_id);
    list.push({
      service_id: serviceId,
      song_id: row.song_id,
      song_title: row.songs?.title || selection?.song_title || 'Canción',
      artist: row.songs?.artist || selection?.artist || undefined,
      key_signature: row.songs?.key_signature || selection?.key_signature || undefined,
      preferred_key: selection?.preferred_key || undefined,
      difficulty_level: row.songs?.difficulty_level || undefined,
      category: row.songs?.category || selection?.category || undefined,
      selected_by_name: selection?.selected_by_name || '—',
      selection_reason: selection?.selection_reason || undefined,
      selected_at: selection?.selected_at || row.created_at || '',
      service_title: selection?.service_title,
      service_date: selection?.service_date,
      song_purpose: asPurpose(row.song_purpose),
      in_program: true,
    });
  }
  const rest = selections
    .filter((row) => !used.has(row.song_id))
    .sort((a, b) => String(a.selected_at || '').localeCompare(String(b.selected_at || '')));
  for (const row of rest) {
    if (used.has(row.song_id)) continue;
    used.add(row.song_id);
    list.push({
      service_id: serviceId,
      song_id: row.song_id,
      song_title: row.song_title || 'Canción',
      artist: row.artist || undefined,
      key_signature: row.key_signature || undefined,
      preferred_key: row.preferred_key || undefined,
      difficulty_level: row.difficulty_level || undefined,
      category: row.category || undefined,
      selected_by_name: row.selected_by_name || '—',
      selection_reason: row.selection_reason || undefined,
      selected_at: row.selected_at || '',
      service_title: row.service_title,
      service_date: row.service_date,
      song_purpose: asPurpose(purposeBySong.get(row.song_id)),
      in_program: false,
    });
  }
  return list;
};

/** Moves one song a step up (-1) or down (+1); out-of-range moves return the list unchanged. */
export const moveSong = <T,>(list: T[], index: number, direction: -1 | 1): T[] => {
  const target = index + direction;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

/** Only one offering song and one communion song per service: designating a new one releases the previous one. */
export const assignPurpose = <T extends { song_id: string; song_purpose: SongPurpose }>(list: T[], songId: string, purpose: SongPurpose): T[] =>
  list.map((item) => {
    if (item.song_id === songId) return { ...item, song_purpose: purpose };
    if (purpose !== 'worship' && item.song_purpose === purpose) return { ...item, song_purpose: 'worship' as SongPurpose };
    return item;
  });

export const loadServiceSongs = async (serviceId: string): Promise<ServiceSongItem[]> => {
  const [program, selections, purposes] = await Promise.all([
    supabase
      .from('service_songs')
      .select('song_id, song_order, song_purpose, created_at, songs ( title, artist, key_signature, difficulty_level, category )')
      .eq('service_id', serviceId),
    supabase.from('service_selected_songs').select('*').eq('service_id', serviceId),
    supabase.from('song_selections').select('song_id, song_purpose').eq('service_id', serviceId),
  ]);
  if (program.error) throw program.error;
  if (selections.error) throw selections.error;
  return mergeServiceSongs(serviceId, program.data || [], selections.data || [], purposes.data || []);
};

/** Saves the list's order and purposes as the service's programme. */
export const saveServiceSongs = async (serviceId: string, list: ServiceSongItem[]): Promise<void> => {
  for (const [index, item] of list.entries()) {
    const values = { song_order: index + 1, song_purpose: item.song_purpose };
    const { error } = item.in_program
      ? await supabase.from('service_songs').update(values).eq('service_id', serviceId).eq('song_id', item.song_id)
      : await supabase.from('service_songs').insert({ service_id: serviceId, song_id: item.song_id, ...values });
    if (error) throw error;
    // The selection copy belongs to whoever chose the song, so this may be refused; the programme row is what counts.
    await supabase.from('song_selections').update({ song_purpose: item.song_purpose }).eq('service_id', serviceId).eq('song_id', item.song_id);
  }
};
