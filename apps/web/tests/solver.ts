const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function solve(board: readonly number[]): number[] {
  const solution = fill([...board]);
  if (!solution) throw new Error('The board has no solution');
  return solution;
}

function fill(board: number[]): number[] | null {
  const options = board
    .map((digit, cell) => ({ cell, digits: digit === 0 ? candidates(board, cell) : null }))
    .filter((option): option is { cell: number; digits: number[] } => option.digits !== null)
    .sort((a, b) => a.digits.length - b.digits.length);

  const [tightest] = options;
  if (!tightest) return board;

  for (const digit of tightest.digits) {
    const solution = fill(board.with(tightest.cell, digit));
    if (solution) return solution;
  }
  return null;
}

function candidates(board: readonly number[], cell: number): number[] {
  const seen = new Set(board.filter((_, other) => shareHouse(cell, other)));
  return DIGITS.filter((digit) => !seen.has(digit));
}

function shareHouse(a: number, b: number): boolean {
  const [rowA, rowB] = [Math.floor(a / 9), Math.floor(b / 9)];
  const [columnA, columnB] = [a % 9, b % 9];
  return (
    rowA === rowB ||
    columnA === columnB ||
    (Math.floor(rowA / 3) === Math.floor(rowB / 3) &&
      Math.floor(columnA / 3) === Math.floor(columnB / 3))
  );
}
