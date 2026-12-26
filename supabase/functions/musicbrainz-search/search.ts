export const canQueryMusicBrainz = (isAdmin: boolean | null, roleCheckFailed: boolean): boolean =>
  isAdmin === true && !roleCheckFailed;

export const musicBrainzUrl = (title: string): string => {
  const clean = title.replace(/\([^)]*\)/g, ' ').replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim();
  return `https://musicbrainz.org/ws/2/recording?query=${encodeURIComponent(`recording:"${clean}"`)}&fmt=json&limit=15`;
};
