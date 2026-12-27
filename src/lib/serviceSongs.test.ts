import { vi, describe, expect, it } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
import { assignPurpose, mergeServiceSongs, moveSong } from './serviceSongs';

describe('mergeServiceSongs', () => {
  it('lists the first added song first, whatever order the selections arrive in', () => {
    const program = [
      { song_id: 'b', song_order: 2, song_purpose: 'offering', created_at: '2026-12-26T10:05:00Z', songs: { title: 'SEGUNDA' } },
      { song_id: 'a', song_order: 1, song_purpose: 'worship', created_at: '2026-12-26T10:00:00Z', songs: { title: 'PRIMERA' } },
    ];
    const selections = [
      { song_id: 'b', selected_at: '2026-12-26T10:05:00Z', selected_by_name: 'Keyla', preferred_key: 'A' },
      { song_id: 'c', selected_at: '2026-12-26T10:09:00Z', song_title: 'TERCERA' },
    ];
    const list = mergeServiceSongs('s1', program, selections, [{ song_id: 'c', song_purpose: 'communion' }]);
    expect(list.map((song) => song.song_title)).toEqual(['PRIMERA', 'SEGUNDA', 'TERCERA']);
    expect(list[1]).toMatchObject({ song_purpose: 'offering', preferred_key: 'A', selected_by_name: 'Keyla' });
    expect(list[2]).toMatchObject({ song_purpose: 'communion', in_program: false });
  });
  it('falls back to the time added when songs share an order number', () => {
    const program = [
      { song_id: 'b', song_order: 1, created_at: '2026-12-26T10:05:00Z', songs: { title: 'DESPUÉS' } },
      { song_id: 'a', song_order: 1, created_at: '2026-12-26T10:00:00Z', songs: { title: 'ANTES' } },
    ];
    expect(mergeServiceSongs('s1', program, []).map((song) => song.song_title)).toEqual(['ANTES', 'DESPUÉS']);
  });
});

describe('moveSong', () => {
  it('moves a song one step and ignores moves past the ends', () => {
    expect(moveSong(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveSong(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c']);
    expect(moveSong(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c']);
  });
});

describe('assignPurpose', () => {
  it('keeps a single offering song per service', () => {
    const list = [
      { song_id: 'a', song_purpose: 'offering' as const },
      { song_id: 'b', song_purpose: 'worship' as const },
      { song_id: 'c', song_purpose: 'communion' as const },
    ];
    expect(assignPurpose(list, 'b', 'offering').map((song) => song.song_purpose)).toEqual(['worship', 'offering', 'communion']);
  });
});
