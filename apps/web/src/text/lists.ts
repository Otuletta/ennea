export function list(items: (number | string)[]): string {
  return new Intl.ListFormat('es').format(items.map(String));
}

export function count(amount: number, one: string, many: string): string {
  return `${amount} ${amount === 1 ? one : many}`;
}
