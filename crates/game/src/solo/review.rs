use serde::Serialize;

use super::Session;
use crate::Millis;
use crate::insight::{Progress, Stall, stalls};

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Review {
    pub elapsed: Millis,
    pub mistakes: u32,
    pub hints: u32,
    pub progress: Vec<Progress>,
    pub stalls: Vec<Stall>,
}

impl Review {
    pub(super) fn of(session: &Session) -> Self {
        Self {
            elapsed: session.elapsed(session.last_seen()),
            mistakes: session.mistakes(),
            hints: session.hints(),
            progress: session.progress().to_vec(),
            stalls: stalls(session.puzzle().givens(), session.progress()),
        }
    }
}
