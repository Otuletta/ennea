use serde::{Deserialize, Serialize};

use super::Dice;
use crate::multiplayer::Mode;

const CARDS_OF_A_KIND: usize = 3;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Hazard {
    Burn,
    Fog,
    Lock,
    Blackout,
    Bomb,
    Amnesia,
    ThinIce,
    Debt,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Boost {
    Fever,
    Reveal,
    Shield,
    Spotlight,
    Counterattack,
    Domino,
    Mirror,
    Theft,
    Wildcard,
    Blizzard,
    AutoNotes,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Deck {
    pub hazards: Vec<Hazard>,
    pub boosts: Vec<Boost>,
}

impl Hazard {
    pub const ALL: [Self; 8] = [
        Self::Burn,
        Self::Fog,
        Self::Lock,
        Self::Blackout,
        Self::Bomb,
        Self::Amnesia,
        Self::ThinIce,
        Self::Debt,
    ];
    pub(crate) const SENT_TO_RIVALS: [Self; 3] = [Self::Fog, Self::Lock, Self::Blackout];

    fn suits(self, mode: Mode) -> bool {
        self != Self::Debt || mode.is_decided_by_points()
    }
}

impl Boost {
    pub const ALL: [Self; 11] = [
        Self::Fever,
        Self::Reveal,
        Self::Shield,
        Self::Spotlight,
        Self::Counterattack,
        Self::Domino,
        Self::Mirror,
        Self::Theft,
        Self::Wildcard,
        Self::Blizzard,
        Self::AutoNotes,
    ];

    pub const fn is_rare(self) -> bool {
        matches!(self, Self::Wildcard | Self::Blizzard | Self::AutoNotes)
    }

    const fn is_attack(self) -> bool {
        matches!(self, Self::Counterattack | Self::Theft | Self::Blizzard)
    }

    fn suits(self, mode: Mode, players: usize) -> bool {
        match self {
            Self::Fever => mode.is_decided_by_points() || !mode.needs_rivals(),
            Self::Counterattack => players > 1,
            Self::Mirror | Self::Theft | Self::Blizzard => mode.needs_rivals(),
            Self::Reveal
            | Self::Shield
            | Self::Spotlight
            | Self::Domino
            | Self::Wildcard
            | Self::AutoNotes => true,
        }
    }
}

impl Deck {
    pub(crate) fn draw(mode: Mode, players: usize, dice: &mut Dice) -> Self {
        let mut hazards = Hazard::ALL.to_vec();
        hazards.retain(|hazard| hazard.suits(mode));
        dice.shuffle(&mut hazards);
        hazards.truncate(CARDS_OF_A_KIND);

        let mut candidates = Boost::ALL.to_vec();
        candidates.retain(|boost| boost.suits(mode, players));
        dice.shuffle(&mut candidates);
        let mut boosts: Vec<Boost> = Vec::with_capacity(CARDS_OF_A_KIND);
        for boost in candidates.iter().copied() {
            let is_second_rare = boost.is_rare() && boosts.iter().any(|other| other.is_rare());
            if boosts.len() < CARDS_OF_A_KIND && !is_second_rare {
                boosts.push(boost);
            }
        }
        let is_harmless = !boosts.iter().any(|boost| boost.is_attack());
        if let Some(mirror) = boosts.iter_mut().find(|boost| **boost == Boost::Mirror)
            && is_harmless
        {
            *mirror = Boost::Counterattack;
        }
        Self { hazards, boosts }
    }
}
