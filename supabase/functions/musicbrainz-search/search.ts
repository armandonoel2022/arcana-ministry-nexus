export const canQueryMusicBrainz = (isAdmin: boolean | null, roleCheckFailed: boolean): boolean =>
  isAdmin === true && !roleCheckFailed;

export const musicBrainzUrl = (title: string): string => {
  const clean = title.replace(/\([^)]*\)/g, ' ').replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim();
  return `https://musicbrainz.org/ws/2/recording?query=${encodeURIComponent(`recording:"${clean}"`)}&fmt=json&limit=15`;
};

/** MusicBrainz answers 503 or 429 when it is momentarily busy; those are worth a short retry. */
export const shouldRetry = (status: number): boolean => status === 503 || status === 429;
