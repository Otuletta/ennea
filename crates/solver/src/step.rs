use serde::Serialize;
use sudoku_core::{CellSet, Digit, DigitSet, House};

use crate::{Candidate, CandidateGrid, CandidateSet, Technique};

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize)]
#[serde(rename_all = "camelCase", tag = "type", content = "candidates")]
pub enum Conclusion {
    Place(Candidate),
    Eliminate(CandidateSet),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum LinkKind {
    Strong,
    Weak,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct Link {
    pub from: Candidate,
    pub to: Candidate,
    pub kind: LinkKind,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize)]
pub struct Evidence {
    pub houses: Vec<House>,
    pub candidates: CandidateSet,
    pub links: Vec<Link>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Step {
    pub technique: Technique,
    pub conclusion: Conclusion,
    pub evidence: Evidence,
}

const SHORTEST_CHAIN: usize = 3;
const EFFORT_PER_EXTRA_LINK: u32 = 3;

impl Step {
    pub fn effort(&self) -> u32 {
        let extra_links = self.evidence.links.len().saturating_sub(SHORTEST_CHAIN);
        self.technique.weight() + extra_links as u32 * EFFORT_PER_EXTRA_LINK
    }

    pub fn placement(&self) -> Option<Candidate> {
        match self.conclusion {
            Conclusion::Place(candidate) => Some(candidate),
            Conclusion::Eliminate(_) => None,
        }
    }

    pub fn eliminations(&self) -> CandidateSet {
        match self.conclusion {
            Conclusion::Place(_) => CandidateSet::EMPTY,
            Conclusion::Eliminate(candidates) => candidates,
        }
    }

    pub fn apply(&self, board: &mut CandidateGrid) {
        match self.conclusion {
            Conclusion::Place(candidate) => board.place(candidate),
            Conclusion::Eliminate(candidates) => {
                for candidate in candidates.iter() {
                    board.eliminate(candidate);
                }
            }
        }
    }

    pub(crate) fn place(technique: Technique, candidate: Candidate) -> Self {
        Self {
            technique,
            conclusion: Conclusion::Place(candidate),
            evidence: Evidence {
                candidates: CandidateSet::from_iter([candidate]),
                ..Evidence::default()
            },
        }
    }

    pub(crate) fn eliminate(technique: Technique, candidates: CandidateSet) -> Option<Self> {
        (!candidates.is_empty()).then(|| Self {
            technique,
            conclusion: Conclusion::Eliminate(candidates),
            evidence: Evidence::default(),
        })
    }

    pub(crate) fn within(mut self, houses: impl IntoIterator<Item = House>) -> Self {
        self.evidence.houses.extend(houses);
        self
    }

    pub(crate) fn because_of(mut self, digit: Digit, cells: CellSet) -> Self {
        self.evidence.candidates.insert_all(digit, cells);
        self
    }

    pub(crate) fn because_of_cells(
        mut self,
        board: &CandidateGrid,
        digits: DigitSet,
        cells: CellSet,
    ) -> Self {
        for digit in digits.iter() {
            self = self.because_of(digit, board.cells_with(digit) & cells);
        }
        self
    }

    pub(crate) fn linked_by(mut self, links: Vec<Link>) -> Self {
        for link in &links {
            self.evidence.candidates.insert(link.from);
            self.evidence.candidates.insert(link.to);
        }
        self.evidence.links = links;
        self
    }
}
