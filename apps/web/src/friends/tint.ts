const TINTS = 8;

export function tintOf(id: string): string {
  const sum = [...id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return `var(--tint-${sum % TINTS})`;
}
