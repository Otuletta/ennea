use sudoku_solver::Level;

use super::TeamId;
use crate::Millis;

pub const BLOCKS: usize = 9;

const SHORTEST_ROPE: u32 = 100;
const ROPE_PER_POINT: u32 = 3;
const LINES: [[usize; 3]; 8] = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

pub const fn points_for(level: Level) -> u32 {
    match level {
        Level::Beginner => 10,
        Level::Easy => 15,
        Level::Medium => 30,
        Level::Hard => 60,
        Level::Expert => 100,
        Level::Master => 150,
    }
}

pub const fn rope_for(level: Level) -> u32 {
    SHORTEST_ROPE + ROPE_PER_POINT * points_for(level)
}

pub const fn time_between_cuts(level: Level) -> Millis {
    Millis::from_secs(match level {
        Level::Beginner => 30,
        Level::Easy => 40,
        Level::Medium => 50,
        Level::Hard => 60,
        Level::Expert => 75,
        Level::Master => 90,
    })
}

pub fn has_line(owners: &[Option<TeamId>; BLOCKS], team: TeamId) -> bool {
    LINES
        .iter()
        .any(|line| line.iter().all(|&block| owners[block] == Some(team)))
}
