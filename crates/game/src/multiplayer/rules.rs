use sudoku_solver::Level;

use super::TeamId;
use crate::Millis;
use crate::award::points_for;

pub const BLOCKS: usize = 9;
pub const SPRINT: Millis = Millis::from_secs(180);

const SHORTEST_ROPE: u32 = 200;
const ROPE_PER_POINT: u32 = 6;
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

pub fn blocks_of(owners: &[Option<TeamId>; BLOCKS], team: TeamId) -> u32 {
    owners
        .iter()
        .map(|&owner| u32::from(owner == Some(team)))
        .sum()
}

pub fn has_line(owners: &[Option<TeamId>; BLOCKS], team: TeamId) -> bool {
    LINES
        .iter()
        .any(|line| line.iter().all(|&block| owners[block] == Some(team)))
}
