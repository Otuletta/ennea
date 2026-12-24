use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit, House};
use sudoku_solver::CandidateSet;
use thiserror::Error;

use super::Hint;
use crate::{Award, Millis};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Action {
    Place { cell: Cell, digit: Digit },
    Erase { cells: CellSet },
    ToggleNotes { cells: CellSet, digit: Digit },
    RuleOut { candidates: CandidateSet },
    FillNotes,
    Undo,
    Redo,
    RequestHint,
    FollowHint,
    Pause,
    Resume,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Event {
    Placed {
        cell: Cell,
        digit: Digit,
    },
    Scored {
        cell: Cell,
        award: Award,
        multiplier: u32,
    },
    MistakeMade {
        cell: Cell,
        digit: Digit,
    },
    HouseCompleted {
        house: House,
    },
    DigitCompleted {
        digit: Digit,
    },
    Erased {
        cells: CellSet,
    },
    NotesChanged {
        cells: CellSet,
    },
    Reverted {
        cells: CellSet,
    },
    Reapplied {
        cells: CellSet,
    },
    HintGiven {
        hint: Hint,
    },
    FilledWithMistakes,
    Paused,
    Resumed,
    Won {
        elapsed: Millis,
    },
    Lost {
        elapsed: Millis,
    },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Error)]
#[serde(rename_all = "camelCase", tag = "reason")]
pub enum Rejection {
    #[error("the game is over")]
    GameOver,
    #[error("the game is paused")]
    Paused,
    #[error("the game is already running")]
    AlreadyRunning,
    #[error("this cell can no longer change")]
    CellLocked,
    #[error("the action changes nothing")]
    NothingToChange,
    #[error("there are no hints left")]
    NoHintsLeft,
    #[error("there is no hint to follow")]
    NoPendingHint,
}
