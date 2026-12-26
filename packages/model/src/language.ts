export const LANGUAGES = ['es', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

export function preferredLanguage(tags: readonly string[]): Language {
  const spoken = tags.map((tag) => tag.trim().slice(0, 2).toLowerCase());
  return spoken.flatMap((code) => LANGUAGES.filter((known) => known === code))[0] ?? 'en';
}
