mod deck;
mod dice;
mod golden;
mod hand;

pub use deck::{Boost, Deck, Hazard};
pub use golden::Golden;
pub use hand::Trouble;

pub(super) use dice::Dice;
pub(super) use hand::Hand;

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::{Mode, PlayerId, TeamId};
use crate::Millis;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct Powers {
    pub deck: Deck,
    pub dice: Dice,
    pub hands: BTreeMap<PlayerId, Hand>,
    pub golden: Golden,
}

impl Powers {
    pub fn deal(
        mode: Mode,
        players: &BTreeMap<PlayerId, TeamId>,
        seed: u64,
        starts_at: Millis,
    ) -> Self {
        let mut dice = Dice::new(seed);
        Self {
            deck: Deck::draw(mode, players.len(), &mut dice),
            golden: Golden::first(starts_at, &mut dice),
            hands: players
                .iter()
                .map(|(&player, &team)| (player, Hand::of(team)))
                .collect(),
            dice,
        }
    }
}
