use std::fmt;

use itertools::Itertools;
use serde::{Deserialize, Serialize};

use crate::techniques::{chains, fish, intersections, singles, subsets, turbot, uniqueness, wings};
use crate::{CandidateGrid, Level, Step};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Technique {
    FullHouse,
    HiddenSingleInBlock,
    HiddenSingleInLine,
    NakedSingle,
    Pointing,
    Claiming,
    NakedPair,
    HiddenPair,
    NakedTriple,
    HiddenTriple,
    NakedQuad,
    HiddenQuad,
    XWing,
    Skyscraper,
    TwoStringKite,
    XyWing,
    UniqueRectangle,
    WWing,
    XyzWing,
    BugPlusOne,
    Swordfish,
    XChain,
    XyChain,
    Jellyfish,
    AlternatingChain,
}

impl Technique {
    pub const ALL: [Self; 25] = [
        Self::FullHouse,
        Self::HiddenSingleInBlock,
        Self::HiddenSingleInLine,
        Self::NakedSingle,
        Self::Pointing,
        Self::Claiming,
        Self::NakedPair,
        Self::HiddenPair,
        Self::NakedTriple,
        Self::HiddenTriple,
        Self::NakedQuad,
        Self::HiddenQuad,
        Self::XWing,
        Self::Skyscraper,
        Self::TwoStringKite,
        Self::XyWing,
        Self::UniqueRectangle,
        Self::WWing,
        Self::XyzWing,
        Self::BugPlusOne,
        Self::Swordfish,
        Self::XChain,
        Self::XyChain,
        Self::Jellyfish,
        Self::AlternatingChain,
    ];

    pub const fn weight(self) -> u32 {
        match self {
            Self::FullHouse => 1,
            Self::HiddenSingleInBlock => 2,
            Self::HiddenSingleInLine => 3,
            Self::NakedSingle => 4,
            Self::Pointing => 8,
            Self::Claiming => 9,
            Self::NakedPair => 10,
            Self::HiddenPair => 14,
            Self::NakedTriple => 16,
            Self::HiddenTriple => 22,
            Self::NakedQuad => 26,
            Self::HiddenQuad | Self::XWing => 28,
            Self::Skyscraper => 30,
            Self::TwoStringKite => 32,
            Self::XyWing => 34,
            Self::UniqueRectangle => 40,
            Self::WWing => 42,
            Self::XyzWing => 44,
            Self::BugPlusOne => 46,
            Self::Swordfish => 48,
            Self::XChain => 54,
            Self::XyChain => 58,
            Self::Jellyfish => 60,
            Self::AlternatingChain => 80,
        }
    }

    pub const fn level(self) -> Level {
        match self {
            Self::FullHouse | Self::HiddenSingleInBlock => Level::Beginner,
            Self::HiddenSingleInLine | Self::NakedSingle => Level::Easy,
            Self::Pointing
            | Self::Claiming
            | Self::NakedPair
            | Self::HiddenPair
            | Self::NakedTriple => Level::Medium,
            Self::HiddenTriple
            | Self::NakedQuad
            | Self::HiddenQuad
            | Self::XWing
            | Self::Skyscraper
            | Self::TwoStringKite
            | Self::XyWing => Level::Hard,
            Self::UniqueRectangle
            | Self::WWing
            | Self::XyzWing
            | Self::BugPlusOne
            | Self::Swordfish
            | Self::XChain
            | Self::XyChain
            | Self::Jellyfish => Level::Expert,
            Self::AlternatingChain => Level::Master,
        }
    }

    pub const fn name(self) -> &'static str {
        match self {
            Self::FullHouse => "full house",
            Self::HiddenSingleInBlock => "hidden single in block",
            Self::HiddenSingleInLine => "hidden single in line",
            Self::NakedSingle => "naked single",
            Self::Pointing => "pointing",
            Self::Claiming => "claiming",
            Self::NakedPair => "naked pair",
            Self::HiddenPair => "hidden pair",
            Self::NakedTriple => "naked triple",
            Self::HiddenTriple => "hidden triple",
            Self::NakedQuad => "naked quad",
            Self::HiddenQuad => "hidden quad",
            Self::XWing => "x-wing",
            Self::Skyscraper => "skyscraper",
            Self::TwoStringKite => "two-string kite",
            Self::XyWing => "xy-wing",
            Self::UniqueRectangle => "unique rectangle",
            Self::WWing => "w-wing",
            Self::XyzWing => "xyz-wing",
            Self::BugPlusOne => "bug+1",
            Self::Swordfish => "swordfish",
            Self::XChain => "x-chain",
            Self::XyChain => "xy-chain",
            Self::Jellyfish => "jellyfish",
            Self::AlternatingChain => "alternating chain",
        }
    }

    pub fn find(self, board: &CandidateGrid) -> Vec<Step> {
        let steps = match self {
            Self::FullHouse => singles::full_houses(board),
            Self::HiddenSingleInBlock => singles::hidden_in_blocks(board),
            Self::HiddenSingleInLine => singles::hidden_in_lines(board),
            Self::NakedSingle => singles::naked(board),
            Self::Pointing => intersections::pointing(board),
            Self::Claiming => intersections::claiming(board),
            Self::NakedPair => subsets::naked(board, self, 2),
            Self::HiddenPair => subsets::hidden(board, self, 2),
            Self::NakedTriple => subsets::naked(board, self, 3),
            Self::HiddenTriple => subsets::hidden(board, self, 3),
            Self::NakedQuad => subsets::naked(board, self, 4),
            Self::HiddenQuad => subsets::hidden(board, self, 4),
            Self::XWing => fish::basic(board, self, 2),
            Self::Skyscraper => turbot::skyscrapers(board),
            Self::TwoStringKite => turbot::two_string_kites(board),
            Self::XyWing => wings::xy(board),
            Self::UniqueRectangle => uniqueness::rectangles(board),
            Self::WWing => wings::w(board),
            Self::XyzWing => wings::xyz(board),
            Self::BugPlusOne => uniqueness::bug_plus_one(board),
            Self::Swordfish => fish::basic(board, self, 3),
            Self::XChain => chains::shortest(board, self, chains::Links::SameDigit),
            Self::XyChain => chains::shortest(board, self, chains::Links::BivalueCells),
            Self::Jellyfish => fish::basic(board, self, 4),
            Self::AlternatingChain => chains::shortest(board, self, chains::Links::Any),
        };

        steps
            .into_iter()
            .unique_by(|step| step.conclusion.clone())
            .collect()
    }
}

impl fmt::Display for Technique {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.name())
    }
}
