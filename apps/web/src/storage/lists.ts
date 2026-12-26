export function keptList<Item>(key: string): Item[] | null {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return Array.isArray(items) ? items : null;
  } catch {
    return null;
  }
}

export function keepList<Item>(key: string, items: Iterable<Item>): void {
  try {
    localStorage.setItem(key, JSON.stringify([...items]));
  } catch {
    return;
  }
}
