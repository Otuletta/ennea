use itertools::Itertools;
use sudoku_core::{Cell, CellSet, Digit, DigitSet, House};

use crate::{CandidateGrid, CandidateSet, Step, Technique};

pub fn xy(board: &CandidateGrid) -> Vec<Step> {
    let bivalue = board.cells_with_count(2);

    bivalue
        .iter()
        .flat_map(|pivot| {
            pairs(bivalue & pivot.peers()).filter_map(move |[left, right]| {
                let [hinge, a, b] = [pivot, left, right].map(|cell| board.candidates(cell));
                let shared = (a & b) - hinge;
                let covers_hinge = (a | b) - shared == hinge;
                if !covers_hinge {
                    return None;
                }
                let digit = shared.only()?;
                let seen = left.peers() & right.peers();
                eliminate(board, Technique::XyWing, digit, seen, &[pivot, left, right])
            })
        })
        .collect()
}

pub fn xyz(board: &CandidateGrid) -> Vec<Step> {
    let bivalue = board.cells_with_count(2);

    board
        .cells_with_count(3)
        .iter()
        .flat_map(|pivot| {
            pairs(bivalue & pivot.peers()).filter_map(move |[left, right]| {
                let [hinge, a, b] = [pivot, left, right].map(|cell| board.candidates(cell));
                if a | b != hinge {
                    return None;
                }
                let digit = (a & b).only()?;
                let seen = pivot.peers() & left.peers() & right.peers();
                eliminate(
                    board,
                    Technique::XyzWing,
                    digit,
                    seen,
                    &[pivot, left, right],
                )
            })
        })
        .collect()
}

pub fn w(board: &CandidateGrid) -> Vec<Step> {
    let mut steps = Vec::new();
    for [left, right] in pairs(board.cells_with_count(2)) {
        let digits = board.candidates(left);
        if board.candidates(right) != digits || left.sees(right) {
            continue;
        }
        for bridge in digits.iter() {
            let Some((house, link)) = find_bridge(board, bridge, left, right) else {
                continue;
            };
            for digit in digits.without(bridge).iter() {
                let seen = left.peers() & right.peers();
                let step = eliminate(board, Technique::WWing, digit, seen, &[left, right]);
                steps.extend(step.map(|step| step.within([house]).because_of(bridge, link)));
            }
        }
    }
    steps
}

fn find_bridge(
    board: &CandidateGrid,
    digit: Digit,
    left: Cell,
    right: Cell,
) -> Option<(House, CellSet)> {
    House::all().find_map(|house| {
        let link = board.spots(digit, house);
        let [a, b] = link.iter().collect_array()?;
        let connects = (a.sees(left) && b.sees(right)) || (a.sees(right) && b.sees(left));
        connects.then_some((house, link))
    })
}

fn pairs(cells: CellSet) -> impl Iterator<Item = [Cell; 2]> {
    cells.iter().array_combinations()
}

fn eliminate(
    board: &CandidateGrid,
    technique: Technique,
    digit: Digit,
    seen: CellSet,
    body: &[Cell],
) -> Option<Step> {
    let mut eliminations = CandidateSet::EMPTY;
    eliminations.insert_all(digit, board.cells_with(digit) & seen);

    let body = body.iter().copied().collect();
    Step::eliminate(technique, eliminations)
        .map(|step| step.because_of_cells(board, DigitSet::ALL, body))
}
