use sudoku_solver::Level;

use crate::{Puzzle, catalog};

const LEVELS_SINCE_THURSDAY: [Level; 7] = [
    Level::Hard,
    Level::Hard,
    Level::Expert,
    Level::Master,
    Level::Easy,
    Level::Medium,
    Level::Medium,
];

pub fn pick(days_since_1970: u32) -> Puzzle {
    let weekday = days_since_1970 as usize % LEVELS_SINCE_THURSDAY.len();
    catalog::pick(LEVELS_SINCE_THURSDAY[weekday], u64::from(days_since_1970))
}
