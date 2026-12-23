use serde::Serialize;
use sudoku_core::CellSet;
use sudoku_puzzles::Puzzle;
use sudoku_solver::{Candidate, CandidateGrid, Conclusion, Step, next_step};

use super::Action;
use crate::Board;

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Hint {
    FixMistakes { cells: CellSet },
    Deduce { step: Box<Step> },
    Reveal { candidate: Candidate },
}

impl Hint {
    pub(super) fn find(puzzle: &Puzzle, board: &Board) -> Option<Self> {
        let mistakes = mistakes(puzzle, board);
        if !mistakes.is_empty() {
            return Some(Self::FixMistakes { cells: mistakes });
        }
        next_unnoticed_step(board)
            .map(|step| Self::Deduce {
                step: Box::new(step),
            })
            .or_else(|| reveal_easiest_cell(puzzle, board))
    }

    pub(super) fn action(&self) -> Action {
        let place = |Candidate { cell, digit }| Action::Place { cell, digit };
        match self {
            Self::FixMistakes { cells } => Action::Erase { cells: *cells },
            Self::Reveal { candidate } => place(*candidate),
            Self::Deduce { step } => match step.conclusion {
                Conclusion::Place(candidate) => place(candidate),
                Conclusion::Eliminate(candidates) => Action::RuleOut { candidates },
            },
        }
    }
}

pub(super) fn mistakes(puzzle: &Puzzle, board: &Board) -> CellSet {
    board
        .grid()
        .placed()
        .filter(|&(cell, digit)| !puzzle.is_correct(cell, digit))
        .map(|(cell, _)| cell)
        .collect()
}

fn next_unnoticed_step(board: &Board) -> Option<Step> {
    let mut candidates = CandidateGrid::new(&board.grid());
    loop {
        let step = next_step(&candidates)?;
        if !already_noticed(&step, board) {
            return Some(step);
        }
        step.apply(&mut candidates);
    }
}

fn already_noticed(step: &Step, board: &Board) -> bool {
    step.placement().is_none()
        && step.eliminations().iter().all(|removed| {
            let notes = board.notes(removed.cell);
            !notes.is_empty() && !notes.contains(removed.digit)
        })
}

fn reveal_easiest_cell(puzzle: &Puzzle, board: &Board) -> Option<Hint> {
    let grid = board.grid();
    let cell = grid
        .empty()
        .iter()
        .min_by_key(|&cell| grid.candidates(cell).len())?;
    let digit = puzzle.solution().get(cell)?;
    Some(Hint::Reveal {
        candidate: Candidate { cell, digit },
    })
}
