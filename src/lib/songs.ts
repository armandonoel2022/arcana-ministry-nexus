const SCALE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const ROOT_INDEX: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6,
  G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

/** Moves a key such as "G" or "F#m" by a number of semitones; unknown keys come back unchanged. */
export const transposeKey = (key: string | null | undefined, semitones: number): string => {
  const value = (key || '').trim();
  const match = value.match(/^([A-G](?:#|b)?)(m|m7|maj7|7|sus4)?$/);
  if (!match || !(match[1] in ROOT_INDEX)) return value;
  const index = (((ROOT_INDEX[match[1]] + semitones) % 12) + 12) % 12;
  return SCALE[index] + (match[2] || '');
};

/** Edit and delete actions are offered only to administrators who are not previewing the member view. */
export const canManageSongs = (isAdmin: boolean, memberView: boolean): boolean => isAdmin && !memberView;

/** Text shown for a song's speed, preferring the numeric BPM. */
export const formatTempo = (bpm?: number | null, tempo?: string | null): string | null => {
  if (bpm && bpm > 0) return `${bpm} BPM`;
  const text = (tempo || '').trim();
  if (!text) return null;
  return /^\d+$/.test(text) ? `${text} BPM` : text;
};
