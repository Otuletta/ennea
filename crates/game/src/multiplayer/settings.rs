use serde::{Deserialize, Serialize};
use sudoku_solver::Level;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Mode {
    Race,
    Sprint,
    Duel,
    Conquest,
    Lines,
    Survival,
    Coop,
}

impl Mode {
    pub const fn shares_one_board(self) -> bool {
        matches!(self, Self::Conquest | Self::Lines)
    }

    pub const fn is_decided_by_points(self) -> bool {
        matches!(self, Self::Conquest | Self::Duel)
    }

    pub const fn needs_rivals(self) -> bool {
        !matches!(self, Self::Coop)
    }

    pub const fn most_teams(self) -> u8 {
        match self {
            Self::Coop => 1,
            Self::Duel => 2,
            Self::Race | Self::Sprint | Self::Conquest | Self::Lines | Self::Survival => u8::MAX,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Settings {
    pub mode: Mode,
    pub level: Level,
    #[serde(default)]
    pub powers: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Access {
    Invited,
    World,
}
