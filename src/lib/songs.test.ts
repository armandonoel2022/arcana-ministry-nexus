import { describe, expect, it } from 'vitest';
import { canManageSongs, formatTempo, transposeKey } from './songs';

describe('canManageSongs', () => {
  it('hides edit and delete from members', () => {
    expect(canManageSongs(false, false)).toBe(false);
    expect(canManageSongs(false, true)).toBe(false);
  });
  it('shows them to administrators unless member view is on', () => {
    expect(canManageSongs(true, false)).toBe(true);
    expect(canManageSongs(true, true)).toBe(false);
  });
});

describe('transposeKey', () => {
  it('moves keys by semitones and wraps around', () => {
    expect(transposeKey('G', 2)).toBe('A');
    expect(transposeKey('Bb', 2)).toBe('C');
    expect(transposeKey('C', -1)).toBe('B');
    expect(transposeKey('F#m', 3)).toBe('Am');
    expect(transposeKey('G', 0)).toBe('G');
  });
  it('leaves unknown keys untouched', () => {
    expect(transposeKey('Do mayor', 2)).toBe('Do mayor');
  });
});

describe('formatTempo', () => {
  it('prefers the numeric BPM', () => {
    expect(formatTempo(68, 'Lento')).toBe('68 BPM');
    expect(formatTempo(null, '72')).toBe('72 BPM');
    expect(formatTempo(null, 'Moderado')).toBe('Moderado');
    expect(formatTempo(null, '')).toBeNull();
  });
});
