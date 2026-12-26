use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit};

use crate::insight::Progress;
use crate::multiplayer::PlayerId;
use crate::{Award, Board, Millis, Score};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Solve {
    pub at: Millis,
    pub player: PlayerId,
    pub cell: Cell,
    pub digit: Digit,
    pub award: Option<Award>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub lost_at: Option<Millis>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(in crate::multiplayer) struct Side {
    pub board: Board,
    pub score: Score,
    pub solves: Vec<Solve>,
    pub mistakes: u32,
    pub forfeited: bool,
    pub eliminated_at: Option<Millis>,
}

impl Solve {
    pub fn stands(&self) -> bool {
        self.lost_at.is_none()
    }

    pub fn stood_before(&self, at: Millis) -> bool {
        self.at < at && self.lost_at.is_none_or(|lost_at| lost_at >= at)
    }
}

impl From<&Solve> for Progress {
    fn from(solve: &Solve) -> Self {
        Self {
            at: solve.at,
            cell: solve.cell,
            digit: solve.digit,
            award: solve.award,
            lost_at: solve.lost_at,
        }
    }
}

impl Side {
    pub fn is_playing(&self) -> bool {
        !self.forfeited && self.eliminated_at.is_none()
    }

    pub fn standing(&self) -> impl Iterator<Item = &Solve> {
        self.solves.iter().filter(|solve| solve.stands())
    }

    pub fn solved_cells(&self) -> CellSet {
        self.standing().map(|solve| solve.cell).collect()
    }

    pub fn progress(&self) -> Vec<Progress> {
        self.solves.iter().map(Progress::from).collect()
    }
}
