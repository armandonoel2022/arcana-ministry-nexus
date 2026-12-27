import { vi } from 'vitest';
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
import { canQueryMusicBrainz, shouldRetry } from '../../supabase/functions/musicbrainz-search/search';
import { describe, expect, it } from 'vitest';
import { buildSearchUrl, cleanTitleForSearch, parseRecordings } from './musicbrainz';

describe('cleanTitleForSearch', () => {
  it('drops the alternate name in parentheses', () => {
    expect(cleanTitleForSearch('SERÁ LLENA LA TIERRA (ALZA TUS OJOS Y MIRA)')).toBe('SERÁ LLENA LA TIERRA');
  });
  it('removes quotes that would break the search', () => {
    expect(cleanTitleForSearch('"GET UP" (MDA)')).toBe('GET UP');
  });
});

describe('buildSearchUrl', () => {
  it('searches recordings by the cleaned title', () => {
    const url = new URL(buildSearchUrl('TUMBAS A JARDINES (2020)'));
    expect(url.searchParams.get('query')).toBe('recording:"TUMBAS A JARDINES"');
    expect(url.searchParams.get('fmt')).toBe('json');
  });
});

describe('parseRecordings', () => {
  const payload = {
    recordings: [
      {
        id: 'b', score: 80, title: 'Tumbas a jardines',
        'artist-credit': [{ name: 'Otro Grupo' }],
        releases: [{ title: 'En vivo', date: '2022-05-01' }],
      },
      {
        id: 'a', score: 100, title: 'Tumbas a jardines',
        'artist-credit': [{ name: 'Elevation Worship', joinphrase: ' feat. ' }, { name: 'Brandon Lake' }],
        'first-release-date': '2020-09-04',
        releases: [{ title: 'Reedición', date: '2021-01-01' }, { title: 'Graves Into Gardens', date: '2020-05-01' }],
      },
      {
        id: 'c', score: 100, title: 'Tumbas a jardines',
        'artist-credit': [{ name: 'Elevation Worship', joinphrase: ' feat. ' }, { name: 'Brandon Lake' }],
        releases: [{ title: 'Graves Into Gardens', date: '2020-05-01' }],
      },
      { id: 'd', score: 90, title: 'Sin artista', 'artist-credit': [] },
    ],
  };

  it('orders by best match, joins the artists and takes the earliest album and year', () => {
    const [first, second] = parseRecordings(payload);
    expect(first).toMatchObject({ artist: 'Elevation Worship feat. Brandon Lake', album: 'Graves Into Gardens', year: 2020 });
    expect(second).toMatchObject({ artist: 'Otro Grupo', album: 'En vivo', year: 2022 });
  });

  it('removes repeated artist and album pairs and entries without an artist', () => {
    expect(parseRecordings(payload)).toHaveLength(2);
  });

  it('leaves the year empty when MusicBrainz has no date instead of guessing one', () => {
    const [only] = parseRecordings({ recordings: [{ id: 'x', score: 70, title: 'Coro', 'artist-credit': [{ name: 'Grupo' }], releases: [{ title: 'Disco' }] }] });
    expect(only.year).toBeNull();
    expect(only.album).toBe('Disco');
  });

  it('returns nothing for an unexpected answer', () => {
    expect(parseRecordings({ error: 'busy' })).toEqual([]);
  });
});


describe('MusicBrainz access', () => {
  it('only permits administrators whose role was verified', () => {
    expect(canQueryMusicBrainz(true, false)).toBe(true);
    expect(canQueryMusicBrainz(false, false)).toBe(false);
    expect(canQueryMusicBrainz(null, false)).toBe(false);
    expect(canQueryMusicBrainz(true, true)).toBe(false);
  });
});

describe('shouldRetry', () => {
  it('retries only when MusicBrainz is busy', () => {
    expect(shouldRetry(503)).toBe(true);
    expect(shouldRetry(429)).toBe(true);
    expect(shouldRetry(400)).toBe(false);
  });
});
