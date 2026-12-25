export function tidy(text: string): string {
  return text.replace(/\p{Cc}+/gu, ' ').trim();
}
