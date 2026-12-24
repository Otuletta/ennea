use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, Grid};
use sudoku_solver::{Level, Technique, bottleneck};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Award {
    pub points: u32,
    pub technique: Technique,
}

impl Award {
    pub(crate) fn for_solving(grid: &Grid, cell: Cell) -> Option<Self> {
        let technique = bottleneck(grid, cell)?;
        Some(Self {
            points: points_for(technique.level()),
            technique,
        })
    }
}

pub(crate) const fn points_for(level: Level) -> u32 {
    match level {
        Level::Beginner => 10,
        Level::Easy => 15,
        Level::Medium => 30,
        Level::Hard => 60,
        Level::Expert => 100,
        Level::Master => 150,
    }
}
