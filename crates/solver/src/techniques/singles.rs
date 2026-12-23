use itertools::iproduct;
use sudoku_core::{Digit, House};

use crate::{Candidate, CandidateGrid, Step, Technique};

pub fn full_houses(board: &CandidateGrid) -> Vec<Step> {
    House::all()
        .filter_map(|house| {
            let cell = (house.cells() & board.unsolved()).only()?;
            let digit = board.candidates(cell).only()?;
            Some(Step::place(Technique::FullHouse, Candidate { cell, digit }).within([house]))
        })
        .collect()
}

pub fn hidden_in_blocks(board: &CandidateGrid) -> Vec<Step> {
    hidden(board, Technique::HiddenSingleInBlock, House::blocks())
}

pub fn hidden_in_lines(board: &CandidateGrid) -> Vec<Step> {
    let lines = House::rows().chain(House::columns());
    hidden(board, Technique::HiddenSingleInLine, lines)
}

pub fn naked(board: &CandidateGrid) -> Vec<Step> {
    board
        .unsolved()
        .iter()
        .filter_map(|cell| {
            let digit = board.candidates(cell).only()?;
            Some(Step::place(
                Technique::NakedSingle,
                Candidate { cell, digit },
            ))
        })
        .collect()
}

fn hidden(
    board: &CandidateGrid,
    technique: Technique,
    houses: impl Iterator<Item = House> + Clone,
) -> Vec<Step> {
    iproduct!(Digit::all(), houses)
        .filter_map(|(digit, house)| {
            let cell = board.spots(digit, house).only()?;
            Some(Step::place(technique, Candidate { cell, digit }).within([house]))
        })
        .collect()
}
