use serde::{Deserialize, Serialize};
use sudoku_core::Cell;

use super::Dice;
use crate::Millis;

const FIRST_WAIT: Millis = Millis::from_secs(20);
const SHORTEST_WAIT: Millis = Millis::from_secs(35);
const EXTRA_WAIT: u64 = 20_000;
const SHINES_FOR: Millis = Millis::from_secs(25);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Golden {
    Hidden { until: Millis },
    Shining { cell: Cell, until: Millis },
}

impl Golden {
    pub(crate) fn first(starts_at: Millis, dice: &mut Dice) -> Self {
        Self::Hidden {
            until: starts_at + FIRST_WAIT + Millis(dice.below(EXTRA_WAIT)),
        }
    }

    pub(crate) fn hide(now: Millis, dice: &mut Dice) -> Self {
        Self::Hidden {
            until: now + SHORTEST_WAIT + Millis(dice.below(EXTRA_WAIT)),
        }
    }

    pub(crate) fn shine(cell: Cell, now: Millis) -> Self {
        Self::Shining {
            cell,
            until: now + SHINES_FOR,
        }
    }

    pub(crate) fn until(self) -> Millis {
        match self {
            Self::Hidden { until } | Self::Shining { until, .. } => until,
        }
    }

    pub(crate) fn cell(self) -> Option<Cell> {
        match self {
            Self::Hidden { .. } => None,
            Self::Shining { cell, .. } => Some(cell),
        }
    }
}
