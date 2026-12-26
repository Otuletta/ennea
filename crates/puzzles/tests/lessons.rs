use std::collections::HashSet;

use sudoku_puzzles::Puzzle;
use sudoku_puzzles::lessons::{Exercise, TAUGHT, grids, pick};
use sudoku_solver::{Level, Technique};

const EXERCISES_PER_LESSON: usize = 12;
const SEEDS: u64 = 48;

#[test]
fn every_exercise_needs_its_technique() {
    for technique in TAUGHT {
        let grids: Vec<_> = grids(technique).collect();
        assert_eq!(grids.len(), EXERCISES_PER_LESSON, "{technique}");
        assert_eq!(grids.iter().collect::<HashSet<_>>().len(), grids.len());
        for grid in grids {
            assert!(Puzzle::from_givens(grid).is_ok());
            assert_eq!(Exercise::find(&grid).unwrap().technique, technique);
        }
    }
}

#[test]
fn picking_varies_the_board_and_keeps_the_technique() {
    for technique in TAUGHT {
        let boards: HashSet<_> = (0..SEEDS)
            .map(|seed| {
                let (puzzle, exercise) = pick(technique, seed).unwrap();
                assert_eq!(exercise.technique, technique);
                *puzzle.givens()
            })
            .collect();
        assert_eq!(boards.len(), SEEDS as usize, "{technique}");
    }
}

#[test]
fn notes_are_given_only_when_something_has_to_be_discarded() {
    for technique in TAUGHT {
        let (puzzle, exercise) = pick(technique, 0).unwrap();
        let is_single = technique.level() <= Level::Easy;
        assert_eq!(exercise.notes.is_empty(), is_single, "{technique}");
        for (cell, digit) in puzzle.solution().placed() {
            let notes = exercise.notes.digits_at(cell);
            assert!(notes.is_empty() || notes.contains(digit));
        }
    }
}

#[test]
fn rare_techniques_have_no_lesson() {
    assert!(pick(Technique::Jellyfish, 0).is_none());
}
