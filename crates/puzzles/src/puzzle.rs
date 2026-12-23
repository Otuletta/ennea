use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, Digit, Grid, Solutions, solve};
use sudoku_solver::{Level, rate};
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
pub enum InvalidPuzzle {
    #[error("the puzzle has no solution")]
    Unsolvable,
    #[error("the puzzle has more than one solution")]
    Ambiguous,
    #[error("the puzzle cannot be solved without guessing")]
    NeedsGuessing,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(try_from = "Clues", into = "Clues")]
pub struct Puzzle {
    givens: Grid,
    solution: Grid,
    level: Level,
}

#[derive(Serialize, Deserialize)]
struct Clues {
    givens: Grid,
    level: Level,
}

impl Puzzle {
    pub fn new(givens: Grid, level: Level) -> Result<Self, InvalidPuzzle> {
        match solve(&givens) {
            Solutions::None => Err(InvalidPuzzle::Unsolvable),
            Solutions::Multiple => Err(InvalidPuzzle::Ambiguous),
            Solutions::Unique(solution) => Ok(Self {
                givens,
                solution,
                level,
            }),
        }
    }

    pub fn from_givens(givens: Grid) -> Result<Self, InvalidPuzzle> {
        let puzzle = Self::new(givens, Level::Master)?;
        let rating = rate(&givens).ok_or(InvalidPuzzle::NeedsGuessing)?;
        Ok(Self {
            level: rating.level,
            ..puzzle
        })
    }

    pub fn givens(&self) -> &Grid {
        &self.givens
    }

    pub fn solution(&self) -> &Grid {
        &self.solution
    }

    pub fn level(&self) -> Level {
        self.level
    }

    pub fn is_correct(&self, cell: Cell, digit: Digit) -> bool {
        self.solution.get(cell) == Some(digit)
    }
}

impl TryFrom<Clues> for Puzzle {
    type Error = InvalidPuzzle;

    fn try_from(clues: Clues) -> Result<Self, Self::Error> {
        Self::new(clues.givens, clues.level)
    }
}

impl From<Puzzle> for Clues {
    fn from(puzzle: Puzzle) -> Self {
        Self {
            givens: puzzle.givens,
            level: puzzle.level,
        }
    }
}
