use serde::{Deserialize, Serialize};
use sudoku_solver::Level;

use crate::{Award, Millis};

const DOUBLE_AFTER: usize = 10;
const TRIPLE_AFTER: usize = 25;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct Climb {
    pub taken: usize,
    pub needed: usize,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct ScoreView {
    pub total: u32,
    pub digits: u32,
    pub time: u32,
    pub multiplier: u32,
    pub climb: Option<Climb>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Score {
    digits: u32,
    time: u32,
    streak: usize,
    is_helped: bool,
    double_after: usize,
    triple_after: usize,
}

impl Default for Score {
    fn default() -> Self {
        Self::on_a_board_for(1)
    }
}

impl Score {
    pub(crate) fn on_a_board_for(sides: usize) -> Self {
        Self {
            digits: 0,
            time: 0,
            streak: 0,
            is_helped: false,
            double_after: DOUBLE_AFTER.div_ceil(sides),
            triple_after: TRIPLE_AFTER.div_ceil(sides),
        }
    }

    pub fn total(&self) -> u32 {
        self.digits + self.time
    }

    pub fn digits(&self) -> u32 {
        self.digits
    }

    pub fn time(&self) -> u32 {
        self.time
    }

    pub fn streak(&self) -> usize {
        self.streak
    }

    pub fn multiplier(&self) -> u32 {
        1 + u32::from(self.streak >= self.double_after)
            + u32::from(self.streak >= self.triple_after)
    }

    pub fn climb(&self) -> Option<Climb> {
        let (from, to) = match self.multiplier() {
            1 => (0, self.double_after),
            2 => (self.double_after, self.triple_after),
            _ => return None,
        };
        Some(Climb {
            taken: self.streak - from,
            needed: to - from,
        })
    }

    pub(crate) fn earn(&mut self, award: Award) -> Option<Award> {
        if std::mem::take(&mut self.is_helped) {
            return None;
        }
        let award = Award {
            multiplier: award.multiplier * self.multiplier(),
            ..award
        };
        self.digits += award.total();
        self.streak += 1;
        Some(award)
    }

    pub(crate) fn break_streak(&mut self) {
        self.streak = 0;
    }

    pub(crate) fn accept_help(&mut self) {
        self.break_streak();
        self.is_helped = true;
    }

    pub(crate) fn reward_speed(&mut self, level: Level, elapsed: Millis) {
        let left = time_allowed(level).since(elapsed);
        self.time = u32::try_from(left.as_secs()).unwrap_or(u32::MAX);
    }
}

impl From<Score> for ScoreView {
    fn from(score: Score) -> Self {
        Self {
            total: score.total(),
            digits: score.digits(),
            time: score.time(),
            multiplier: score.multiplier(),
            climb: score.climb(),
        }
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
