use itertools::iproduct;
use sudoku_core::{Digit, House};

use crate::{CandidateGrid, CandidateSet, Step, Technique};

pub fn pointing(board: &CandidateGrid) -> Vec<Step> {
    locked(
        board,
        Technique::Pointing,
        House::blocks(),
        House::rows().chain(House::columns()),
    )
}

pub fn claiming(board: &CandidateGrid) -> Vec<Step> {
    locked(
        board,
        Technique::Claiming,
        House::rows().chain(House::columns()),
        House::blocks(),
    )
}

fn locked(
    board: &CandidateGrid,
    technique: Technique,
    sources: impl Iterator<Item = House> + Clone,
    targets: impl Iterator<Item = House> + Clone,
) -> Vec<Step> {
    iproduct!(Digit::all(), sources, targets)
        .filter_map(|(digit, source, target)| {
            let spots = board.spots(digit, source);
            if spots.is_empty() || !spots.is_subset(target.cells()) {
                return None;
            }
            let mut eliminations = CandidateSet::EMPTY;
            eliminations.insert_all(digit, board.spots(digit, target) - spots);

            Step::eliminate(technique, eliminations)
                .map(|step| step.within([source, target]).because_of(digit, spots))
        })
        .collect()
}
