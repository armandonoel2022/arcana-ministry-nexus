export interface MemberPhotoRow {
  id: string;
  nombres: string | null;
  apellidos: string | null;
  photo_url: string | null;
}

/** Lowercase, without accents or extra spaces, so "Sánchez  Ramírez" matches "Sanchez Ramirez". */
export const normalizeName = (name: string) =>
  name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Finds the photo saved on a member's record, by id first and by full name second,
 * so every screen shows the same photo. Falls back to the given one when the record has none.
 */
export function resolveMemberPhoto(
  rows: MemberPhotoRow[],
  id: string | null | undefined,
  name: string | null | undefined,
  fallback?: string | null,
): string | undefined {
  const byId = id ? rows.find((row) => row.id === id && row.photo_url) : undefined;
  if (byId?.photo_url) return byId.photo_url;
  if (name) {
    const wanted = normalizeName(name);
    const byName = rows.find(
      (row) => row.photo_url && normalizeName(`${row.nombres ?? ''} ${row.apellidos ?? ''}`) === wanted,
    );
    if (byName?.photo_url) return byName.photo_url;
  }
  return fallback || undefined;
}
