import { describe, expect, it } from 'vitest';
import { resolveMemberPhoto } from './memberPhotos';

const rows = [
  { id: 'a', nombres: 'Camila Marie', apellidos: 'Marte Martínez', photo_url: null },
  { id: 'b', nombres: 'Camila Marie', apellidos: 'Marte Martínez', photo_url: 'camila.jpg' },
  { id: 'c', nombres: 'Delvin Josue', apellidos: 'Sanchez Ramirez', photo_url: 'delvin.jpg' },
  { id: 'd', nombres: 'Luis Alberto', apellidos: 'Marte Batista', photo_url: 'luis.jpg' },
];

describe('resolveMemberPhoto', () => {
  it('uses the photo on the member record over an empty fixed one', () => {
    expect(resolveMemberPhoto(rows, 'luis-marte', 'Luis Alberto Marte Batista', '')).toBe('luis.jpg');
  });
  it('matches by id first', () => {
    expect(resolveMemberPhoto(rows, 'c', 'Otro nombre', 'old.jpg')).toBe('delvin.jpg');
  });
  it('ignores accents and prefers the record that has a photo', () => {
    expect(resolveMemberPhoto(rows, null, 'Delvin Josue Sánchez Ramírez')).toBe('delvin.jpg');
    expect(resolveMemberPhoto(rows, null, 'Camila Marie Marte Martínez')).toBe('camila.jpg');
  });
  it('keeps the given photo when the record is not found', () => {
    expect(resolveMemberPhoto(rows, 'x', 'Persona Nueva', 'fixed.jpg')).toBe('fixed.jpg');
    expect(resolveMemberPhoto(rows, 'x', 'Persona Nueva', '')).toBeUndefined();
  });
});
