use serde::Serialize;
use sudoku_solver::Level;

use crate::Millis;

const DOUBLE_AFTER: u32 = 10;
const TRIPLE_AFTER: u32 = 25;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct Climb {
    pub taken: u32,
    pub needed: u32,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Score {
    digits: u32,
    time: u32,
    streak: u32,
    is_helped: bool,
}

impl Score {
    pub fn total(&self) -> u32 {
        self.digits + self.time
    }

    pub fn digits(&self) -> u32 {
        self.digits
    }

    pub fn time(&self) -> u32 {
        self.time
    }

    pub fn streak(&self) -> u32 {
        self.streak
    }

    pub fn multiplier(&self) -> u32 {
        match self.streak {
            TRIPLE_AFTER.. => 3,
            DOUBLE_AFTER.. => 2,
            _ => 1,
        }
    }

    pub fn climb(&self) -> Option<Climb> {
        let (from, to) = match self.streak {
            TRIPLE_AFTER.. => return None,
            DOUBLE_AFTER.. => (DOUBLE_AFTER, TRIPLE_AFTER),
            _ => (0, DOUBLE_AFTER),
        };
        Some(Climb {
            taken: self.streak - from,
            needed: to - from,
        })
    }

    pub(super) fn earn(&mut self, points: u32) -> Option<u32> {
        if std::mem::take(&mut self.is_helped) {
            return None;
        }
        let multiplier = self.multiplier();
        self.digits += points * multiplier;
        self.streak += 1;
        Some(multiplier)
    }

    pub(super) fn break_streak(&mut self) {
        self.streak = 0;
    }

    pub(super) fn accept_help(&mut self) {
        self.break_streak();
        self.is_helped = true;
    }

    pub(super) fn reward_speed(&mut self, level: Level, elapsed: Millis) {
        let left = time_allowed(level).since(elapsed);
        self.time = u32::try_from(left.as_secs()).unwrap_or(u32::MAX);
    }
}

const fn time_allowed(level: Level) -> Millis {
    Millis::from_secs(
        60 * match level {
            Level::Beginner => 10,
            Level::Easy => 15,
            Level::Medium => 20,
            Level::Hard => 30,
            Level::Expert => 45,
            Level::Master => 60,
        },
    )
}
