use std::collections::BTreeSet;

use serde::{Deserialize, Serialize};
use sudoku_core::Cell;

use super::Boost;
use crate::Millis;
use crate::multiplayer::TeamId;

const RUSH: Millis = Millis::from_secs(10);
const RUN_FOR_A_RARE_ONE: u32 = 16;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Trouble {
    Burn { next: Millis, left: u8 },
    Fog { block: u8, until: Millis },
    Lock { block: u8, until: Millis },
    Blackout { until: Millis },
    Bomb { cell: Cell, until: Millis },
    ThinIce { until: Millis },
    Debt { left: u8 },
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Hand {
    pub team: TeamId,
    pub charge: u32,
    pub held: Option<Boost>,
    pub armed: BTreeSet<Boost>,
    pub trouble: Option<Trouble>,
    pub fever_until: Option<Millis>,
    pub spotlight: Option<Cell>,
    run: u32,
    last_mistake: Option<Millis>,
}

impl Trouble {
    pub(crate) fn is_over(self, now: Millis) -> bool {
        match self {
            Self::Fog { until, .. }
            | Self::Lock { until, .. }
            | Self::Blackout { until }
            | Self::ThinIce { until } => until <= now,
            Self::Burn { .. } | Self::Bomb { .. } | Self::Debt { .. } => false,
        }
    }

    pub(crate) fn due(self) -> Option<Millis> {
        match self {
            Self::Burn { next, .. } => Some(next),
            Self::Bomb { until, .. } => Some(until),
            Self::Fog { .. }
            | Self::Lock { .. }
            | Self::Blackout { .. }
            | Self::ThinIce { .. }
            | Self::Debt { .. } => None,
        }
    }
}

impl Hand {
    pub fn of(team: TeamId) -> Self {
        Self {
            team,
            charge: 0,
            held: None,
            armed: BTreeSet::new(),
            trouble: None,
            fever_until: None,
            spotlight: None,
            run: 0,
            last_mistake: None,
        }
    }

    pub fn trouble_at(&self, now: Millis) -> Option<Trouble> {
        self.trouble.filter(|trouble| !trouble.is_over(now))
    }

    pub fn has_fever(&self, now: Millis) -> bool {
        self.fever_until.is_some_and(|until| now < until)
    }

    pub fn is_run_rare(&self) -> bool {
        self.run >= RUN_FOR_A_RARE_ONE
    }

    pub fn advance_run(&mut self, needed: u32) {
        self.run += 1;
        self.charge = (self.charge + 1).min(needed);
    }

    pub fn restart_run(&mut self) {
        self.run = 0;
    }

    pub fn slip(&mut self, now: Millis) -> bool {
        self.run = 0;
        self.charge = 0;
        let last = self.last_mistake.replace(now);
        last.is_some_and(|last| now.since(last) >= RUSH)
    }
}
