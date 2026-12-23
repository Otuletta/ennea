use sudoku_core::{Cell, Digit, Grid, Solutions, solve};

const CLASSIC: &str =
    "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const CLASSIC_SOLUTION: &str =
    "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
const SEVENTEEN_CLUES: &str =
    "000000010400000000020000000000050407008000300001090000300400200050100000000806000";

fn grid(text: &str) -> Grid {
    text.parse().unwrap()
}

#[test]
fn finds_the_only_solution() {
    assert_eq!(
        solve(&grid(CLASSIC)),
        Solutions::Unique(grid(CLASSIC_SOLUTION))
    );
}

#[test]
fn solves_puzzles_with_the_fewest_clues() {
    let puzzle = grid(SEVENTEEN_CLUES);
    let solution = solve(&puzzle).unique().unwrap();

    assert!(solution.is_solved());
    assert!(
        puzzle
            .placed()
            .all(|(cell, digit)| solution.get(cell) == Some(digit))
    );
}

#[test]
fn an_empty_grid_has_many_solutions() {
    assert_eq!(solve(&Grid::EMPTY), Solutions::Multiple);
}

#[test]
fn contradictory_clues_have_no_solution() {
    let mut puzzle = grid(CLASSIC);
    puzzle.set(Cell::at(0, 2).unwrap(), Digit::new(5));
    assert_eq!(solve(&puzzle), Solutions::None);
}

#[test]
fn a_wrong_guess_has_no_solution() {
    let mut puzzle = grid(CLASSIC);
    puzzle.set(Cell::at(0, 2).unwrap(), Digit::new(1));
    assert_eq!(solve(&puzzle), Solutions::None);
}

#[test]
fn a_filled_grid_is_its_own_solution() {
    let solved = grid(CLASSIC_SOLUTION);
    assert_eq!(solve(&solved), Solutions::Unique(solved));
}

#[test]
fn removing_a_deadly_rectangle_makes_the_puzzle_ambiguous() {
    let mut puzzle = grid(CLASSIC_SOLUTION);
    for (row, column) in [(3, 5), (3, 8), (4, 5), (4, 8)] {
        puzzle.set(Cell::at(row, column).unwrap(), None);
    }
    assert_eq!(solve(&puzzle), Solutions::Multiple);
}
