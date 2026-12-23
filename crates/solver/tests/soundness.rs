use proptest::prelude::*;
use sudoku_core::{Cell, Grid, solve};
use sudoku_solver::{CandidateGrid, Technique, rate, walkthrough};

const PUZZLES: [&str; 9] = [
    "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79",
    "000000010400000000020000000000050407008000300001090000300400200050100000000806000",
    "4.....8.5.3..........7......2.....6.....8.4......1.......6.3.7.5..2.....1.4......",
    "..............3.85..1.2.......5.7.....4...1...9.......5......73..2.1........4...9",
    "85...24..72......9..4.........1.7..23.5...9...4...........8..7..17..........36.4.",
    "..53.....8......2..7..1.5..4....53...1..7...6..32...8..6.5....9..4....3......97..",
    "1....7.9..3..2...8..96..5....53..9...1..8...26....4...3......1..4......7..7...3..",
    "000704005020010070000080002090006250600070008053200010400090000030060090200407000",
    "4.7....2.6..1.8.......2..1....4.....791.8...2.......582..64..7....291.....4..5...",
];

fn dig(solution: &Grid, order: &[u8]) -> Grid {
    let mut puzzle = *solution;
    for cell in order.iter().filter_map(|&index| Cell::new(index)) {
        let digit = puzzle.get(cell);
        puzzle.set(cell, None);
        if solve(&puzzle).unique().is_none() {
            puzzle.set(cell, digit);
        }
    }
    puzzle
}

fn assert_every_technique_is_sound(puzzle: &Grid) {
    let solution = solve(puzzle).unique().unwrap();
    let mut board = CandidateGrid::new(puzzle);

    loop {
        let mut simplest = None;
        for technique in Technique::ALL {
            for step in technique.find(&board) {
                if let Some(placed) = step.placement() {
                    assert_eq!(
                        solution.get(placed.cell),
                        Some(placed.digit),
                        "{technique} misplaced {placed} in {puzzle}"
                    );
                }
                for removed in step.eliminations().iter() {
                    assert_ne!(
                        solution.get(removed.cell),
                        Some(removed.digit),
                        "{technique} removed the answer {removed} in {puzzle}"
                    );
                    assert!(board.all().contains(removed));
                }
                simplest.get_or_insert(step);
            }
        }
        match simplest {
            Some(step) => step.apply(&mut board),
            None => break,
        }
    }
}

#[test]
fn techniques_never_contradict_the_solution_of_famous_puzzles() {
    for puzzle in PUZZLES {
        assert_every_technique_is_sound(&puzzle.parse().unwrap());
    }
}

#[test]
fn walkthroughs_reach_the_solution_of_rated_puzzles() {
    for puzzle in PUZZLES {
        let puzzle: Grid = puzzle.parse().unwrap();
        let mut board = CandidateGrid::new(&puzzle);
        for step in walkthrough(&puzzle) {
            step.apply(&mut board);
        }
        assert_eq!(board.grid().is_solved(), rate(&puzzle).is_some());
    }
}

proptest! {
    #![proptest_config(ProptestConfig::with_cases(300))]

    #[test]
    fn techniques_are_sound_on_random_puzzles(
        source in 0..PUZZLES.len(),
        order in Just((0u8..81).collect::<Vec<_>>()).prop_shuffle(),
    ) {
        let solution = solve(&PUZZLES[source].parse().unwrap()).unique().unwrap();
        assert_every_technique_is_sound(&dig(&solution, &order));
    }
}
