/** Lookup of song details in MusicBrainz (free, no key). Results are only suggestions; nothing is saved by this module. */

export interface SongSuggestion {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  year: number | null;
  score: number;
}

const ENDPOINT = 'https://musicbrainz.org/ws/2/recording';

/** Title without the alternate name in parentheses and without characters that break the search syntax. */
export const cleanTitleForSearch = (title: string): string =>
  (title || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/["\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const buildSearchUrl = (title: string): string => {
  const query = `recording:"${cleanTitleForSearch(title)}"`;
  return `${ENDPOINT}?query=${encodeURIComponent(query)}&fmt=json&limit=15`;
};

const yearOf = (date?: string | null): number | null => {
  const match = /^(\d{4})/.exec(date || '');
  return match ? Number(match[1]) : null;
};

/** Turns the MusicBrainz answer into at most eight distinct suggestions, best match first. */
export const parseRecordings = (payload: any): SongSuggestion[] => {
  const recordings: any[] = Array.isArray(payload?.recordings) ? payload.recordings : [];
  const seen = new Set<string>();
  const suggestions: SongSuggestion[] = [];
  for (const recording of recordings) {
    const credits: any[] = Array.isArray(recording?.['artist-credit']) ? recording['artist-credit'] : [];
    const artist = credits
      .map((credit) => `${credit?.name || credit?.artist?.name || ''}${credit?.joinphrase || ''}`)
      .join('')
      .trim();
    if (!recording?.title || !artist) continue;
    const releases: any[] = Array.isArray(recording.releases) ? recording.releases : [];
    // Prefer the earliest dated release: it is usually the original album.
    const dated = releases
      .filter((release) => yearOf(release?.date))
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const release = dated[0] || releases[0];
    const year = yearOf(recording['first-release-date']) ?? yearOf(release?.date);
    const album = release?.title || null;
    const key = `${artist}|${album || ''}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    suggestions.push({
      id: String(recording.id || key),
      title: String(recording.title),
      artist,
      album,
      year,
      score: Number(recording.score) || 0,
    });
  }
  return suggestions.sort((a, b) => b.score - a.score).slice(0, 8);
};

export class SongLookupBusyError extends Error {}

export const searchSongDetails = async (title: string, signal?: AbortSignal): Promise<SongSuggestion[]> => {
  if (!cleanTitleForSearch(title)) return [];
  const response = await fetch(buildSearchUrl(title), { headers: { Accept: 'application/json' }, signal });
  if (response.status === 503 || response.status === 429) throw new SongLookupBusyError('busy');
  if (!response.ok) throw new Error(`MusicBrainz ${response.status}`);
  return parseRecordings(await response.json());
};
