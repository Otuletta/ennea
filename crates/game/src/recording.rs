use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet};
use sudoku_puzzles::{InvalidPuzzle, Puzzle, Symmetry};
use thiserror::Error;

use crate::Millis;
use crate::insight::Progress;
use crate::solo::{RestoreError, Rules, SavedSession, Session, Status};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
pub enum InvalidRecording {
    #[error(transparent)]
    Puzzle(#[from] InvalidPuzzle),
    #[error(transparent)]
    Moves(#[from] RestoreError),
    #[error("the game is not over")]
    Unfinished,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Milestone {
    pub at: Millis,
    pub cell: Cell,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Recording {
    pub puzzle: Puzzle,
    pub rules: Rules,
    pub elapsed: Millis,
    pub points: u32,
    pub mistakes: u32,
    pub hints: u32,
    pub is_won: bool,
    pub pace: Vec<Milestone>,
}

impl Recording {
    pub fn replay(saved: SavedSession) -> Result<Self, InvalidRecording> {
        let puzzle = Puzzle::from_givens(*saved.puzzle.givens())?;
        let session = Session::restore(SavedSession { puzzle, ..saved })?;
        Self::of(&session).ok_or(InvalidRecording::Unfinished)
    }

    pub fn of(session: &Session) -> Option<Self> {
        let is_won = match session.status() {
            Status::Won => true,
            Status::Lost => false,
            Status::Playing | Status::Paused => return None,
        };
        Some(Self {
            puzzle: session.puzzle().clone(),
            rules: *session.rules(),
            elapsed: session.elapsed(session.last_seen()),
            points: session.score().total(),
            mistakes: session.mistakes(),
            hints: session.hints(),
            is_won,
            pace: pace_of(session.progress()),
        })
    }

    pub fn disguised(&self, seed: u64) -> Result<Self, InvalidPuzzle> {
        let symmetry = Symmetry::from_seed(seed);
        let givens = symmetry.apply(self.puzzle.givens());
        let pace = self.pace.iter().filter_map(|step| {
            Some(Milestone {
                cell: symmetry.target(step.cell)?,
                ..*step
            })
        });
        Ok(Self {
            puzzle: Puzzle::new(givens, self.puzzle.level())?,
            pace: pace.collect(),
            ..self.clone()
        })
    }
}

pub(crate) fn pace_of(progress: &[Progress]) -> Vec<Milestone> {
    let mut seen = CellSet::EMPTY;
    let standing = progress.iter().filter(|solved| solved.lost_at.is_none());
    standing
        .filter(|solved| {
            let is_new = !seen.contains(solved.cell);
            seen |= CellSet::of(solved.cell);
            is_new
        })
        .map(|&Progress { at, cell, .. }| Milestone { at, cell })
        .collect()
}
