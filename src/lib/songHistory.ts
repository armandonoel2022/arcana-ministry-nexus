import { sameDirectorName } from './directorName';

export interface HistoryService { id: string; service_date: string; title: string; leader: string }
export interface HistoryEntry { service_id: string; song_id: string; selected_by?: string }
export interface SongUsage { count: number; lastDate?: string }
export const serviceDay = (date: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date));

// One performance per song/service, even when both entry points saved it.
export function songUsage(services: HistoryService[], entries: HistoryEntry[], now: string): Map<string, SongUsage> {
  const dates = new Map(services.filter(s => serviceDay(s.service_date).startsWith('2026-') && s.service_date < now).map(s => [s.id, s.service_date]));
  const seen = new Set<string>();
  const result = new Map<string, SongUsage>();
  for (const entry of entries) {
    const date = dates.get(entry.service_id), key = `${entry.service_id}:${entry.song_id}`;
    if (!date || seen.has(key)) continue;
    seen.add(key);
    const previous = result.get(entry.song_id);
    result.set(entry.song_id, { count: (previous?.count || 0) + 1, lastDate: previous?.lastDate && previous.lastDate > date ? previous.lastDate : date });
  }
  return result;
}

export function songPreview(songId: string, directorId: string, directorName: string, target: HistoryService, services: HistoryService[], selections: HistoryEntry[]) {
  const sameDay = selections.some(e => e.song_id === songId && e.service_id !== target.id && services.some(s => s.id === e.service_id && serviceDay(s.service_date) === serviceDay(target.service_date)));
  if (sameDay) return { color: 'yellow' as const, label: 'Seleccionada ese día' };
  const previous = services.filter(s => s.service_date < target.service_date && sameDirectorName(s.leader, directorName)).sort((a,b) => b.service_date.localeCompare(a.service_date)).slice(0,3);
  let streak = 0;
  for (const service of previous) {
    if (!selections.some(e => e.song_id === songId && e.service_id === service.id && e.selected_by === directorId)) break;
    streak++;
  }
  if (streak >= 2) return { color: 'red' as const, label: 'Repetición consecutiva' };
  if (streak === 1) return { color: 'yellow' as const, label: 'Usada recientemente' };
  return { color: 'green' as const, label: 'Sin repetición reciente' };
}
export type SongPreview = ReturnType<typeof songPreview>;
