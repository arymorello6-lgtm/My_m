export function normalizeUsername(value: string) {
  const username = value.trim().toLowerCase();
  if (!/^[a-z0-9_-]{3,40}$/.test(username)) {
    throw new Error(
      "Choisissez un nom de 3 à 40 caractères : lettres sans accent, chiffres, tirets ou traits de soulignement.",
    );
  }
  return username;
}
