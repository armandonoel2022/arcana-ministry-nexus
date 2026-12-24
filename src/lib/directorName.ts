const tokens = (name: string) =>
  new Set(
    (name ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter(Boolean),
  );

/**
 * True when two written forms name the same director, ignoring accents, case
 * and missing middle or last names ("Roosevelt Martínez" / "Roosevelt Martinez",
 * "Armando Noel" / "Armando Noel Charle"). Needs at least two shared words.
 */
export const sameDirectorName = (a: string, b: string): boolean => {
  const A = tokens(a);
  const B = tokens(b);
  const [small, large] = A.size <= B.size ? [A, B] : [B, A];
  if (small.size < 2) return false;
  for (const t of small) if (!large.has(t)) return false;
  return true;
};
