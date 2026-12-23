use serde::Serialize;

use super::Session;
use crate::Millis;
use crate::insight::{Stall, stalls};

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Review {
    pub elapsed: Millis,
    pub mistakes: u32,
    pub hints: u32,
    pub stalls: Vec<Stall>,
}

impl Review {
    pub(super) fn of(session: &Session) -> Self {
        Self {
            elapsed: session.elapsed(session.last_seen()),
            mistakes: session.mistakes(),
            hints: session.hints(),
            stalls: stalls(session.puzzle().givens(), session.progress()),
        }
    }
}
