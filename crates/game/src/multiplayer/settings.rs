use serde::{Deserialize, Serialize};
use sudoku_solver::Level;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Mode {
    Race,
    Conquest,
    Coop,
}

impl Mode {
    pub const fn shares_one_board(self) -> bool {
        matches!(self, Self::Conquest)
    }

    pub const fn needs_rivals(self) -> bool {
        matches!(self, Self::Race | Self::Conquest)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Settings {
    pub mode: Mode,
    pub level: Level,
}
