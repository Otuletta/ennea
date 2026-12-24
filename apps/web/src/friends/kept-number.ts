const KEY = 'sudoku.friend';

export function keepNumber(number: string): void {
  sessionStorage.setItem(KEY, number);
}

export function takeNumber(): string | null {
  const number = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return number;
}
