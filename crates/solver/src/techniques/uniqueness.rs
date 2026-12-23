use itertools::{Itertools, iproduct};
use sudoku_core::{Cell, CellSet, DigitSet, House};

use crate::{Candidate, CandidateGrid, CandidateSet, Step, Technique};

pub fn rectangles(board: &CandidateGrid) -> Vec<Step> {
    let mut steps = Vec::new();
    for corners in unsolved_rectangles(board) {
        let shared = corners.iter().fold(DigitSet::ALL, |digits, corner| {
            digits & board.candidates(corner)
        });
        for digits in shared.subsets(2) {
            let floor: CellSet = corners
                .iter()
                .filter(|&corner| board.candidates(corner) == digits)
                .collect();
            let roof = corners - floor;
            let eliminations = match roof.len() {
                1 => reject_deadly_corner(board, digits, roof),
                2 => {
                    let mut eliminations = reject_shared_extra(board, digits, roof);
                    eliminations |= reject_unlocked_digit(board, digits, roof);
                    eliminations
                }
                _ => CandidateSet::EMPTY,
            };
            steps.extend(
                Step::eliminate(Technique::UniqueRectangle, eliminations)
                    .map(|step| step.because_of_cells(board, digits, corners)),
            );
        }
    }
    steps
}

pub fn bug_plus_one(board: &CandidateGrid) -> Vec<Step> {
    find_bug_plus_one(board)
        .map(|candidate| {
            Step::place(Technique::BugPlusOne, candidate).within(candidate.cell.houses())
        })
        .into_iter()
        .collect()
}

fn unsolved_rectangles(board: &CandidateGrid) -> impl Iterator<Item = CellSet> {
    let rows = House::rows().array_combinations();
    let columns = House::columns().array_combinations();
    let unsolved = board.unsolved();

    iproduct!(rows, columns.collect_vec())
        .map(|([top, bottom], [left, right])| {
            (top.cells() | bottom.cells()) & (left.cells() | right.cells())
        })
        .filter(move |corners| corners.is_subset(unsolved) && spans_two_blocks(*corners))
}

fn spans_two_blocks(corners: CellSet) -> bool {
    corners.iter().map(Cell::block).unique().count() == 2
}

fn reject_deadly_corner(board: &CandidateGrid, digits: DigitSet, roof: CellSet) -> CandidateSet {
    let mut eliminations = CandidateSet::EMPTY;
    for digit in digits.iter() {
        eliminations.insert_all(digit, board.cells_with(digit) & roof);
    }
    eliminations
}

fn reject_shared_extra(board: &CandidateGrid, digits: DigitSet, roof: CellSet) -> CandidateSet {
    let mut eliminations = CandidateSet::EMPTY;
    let extras = roof.iter().fold(DigitSet::EMPTY, |all, corner| {
        all | board.candidates(corner)
    }) - digits;
    if let Some(extra) = extras.only() {
        let seen = roof
            .iter()
            .fold(CellSet::ALL, |seen, corner| seen & corner.peers());
        eliminations.insert_all(extra, board.cells_with(extra) & seen);
    }
    eliminations
}

fn reject_unlocked_digit(board: &CandidateGrid, digits: DigitSet, roof: CellSet) -> CandidateSet {
    let mut eliminations = CandidateSet::EMPTY;
    let shared_houses = House::all().filter(|house| roof.is_subset(house.cells()));

    for (house, locked) in iproduct!(shared_houses, digits.iter()) {
        if board.spots(locked, house) == roof {
            for digit in digits.without(locked).iter() {
                eliminations.insert_all(digit, roof);
            }
        }
    }
    eliminations
}

fn find_bug_plus_one(board: &CandidateGrid) -> Option<Candidate> {
    let cell = board.cells_with_count(3).only()?;
    if board.unsolved().without(cell) != board.cells_with_count(2) {
        return None;
    }

    board
        .candidates(cell)
        .iter()
        .map(|digit| Candidate { cell, digit })
        .find(|&extra| is_deadly_without(board, extra))
}

fn is_deadly_without(board: &CandidateGrid, extra: Candidate) -> bool {
    House::all().all(|house| {
        board.missing(house).iter().all(|digit| {
            let spots = board.spots(digit, house);
            if digit == extra.digit {
                spots.without(extra.cell).len() == 2
            } else {
                spots.len() == 2
            }
        })
    })
}
