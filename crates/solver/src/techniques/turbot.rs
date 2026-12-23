use itertools::{Itertools, iproduct};
use sudoku_core::{Cell, CellSet, Digit, House};

use crate::{CandidateGrid, CandidateSet, Step, Technique};

struct Pair {
    house: House,
    ends: [Cell; 2],
}

pub fn skyscrapers(board: &CandidateGrid) -> Vec<Step> {
    let mut steps = Vec::new();
    for digit in Digit::all() {
        for pairs in [
            pairs(board, digit, House::rows()),
            pairs(board, digit, House::columns()),
        ] {
            for [left, right] in pairs.iter().array_combinations() {
                let share_base = |a: Cell, b: Cell| a.row() == b.row() || a.column() == b.column();
                steps.extend(connect(
                    board,
                    Technique::Skyscraper,
                    digit,
                    left,
                    right,
                    share_base,
                ));
            }
        }
    }
    steps
}

pub fn two_string_kites(board: &CandidateGrid) -> Vec<Step> {
    let mut steps = Vec::new();
    for digit in Digit::all() {
        let rows = pairs(board, digit, House::rows());
        let columns = pairs(board, digit, House::columns());
        for (row, column) in iproduct!(&rows, &columns) {
            let share_block = |a: Cell, b: Cell| a.block() == b.block();
            steps.extend(connect(
                board,
                Technique::TwoStringKite,
                digit,
                row,
                column,
                share_block,
            ));
        }
    }
    steps
}

fn pairs(board: &CandidateGrid, digit: Digit, houses: impl Iterator<Item = House>) -> Vec<Pair> {
    houses
        .filter_map(|house| {
            let ends = board.spots(digit, house).iter().collect_array()?;
            Some(Pair { house, ends })
        })
        .collect()
}

fn connect(
    board: &CandidateGrid,
    technique: Technique,
    digit: Digit,
    left: &Pair,
    right: &Pair,
    joined: impl Fn(Cell, Cell) -> bool,
) -> Vec<Step> {
    let body: CellSet = left.ends.into_iter().chain(right.ends).collect();
    if body.len() != 4 {
        return Vec::new();
    }

    iproduct!(0..2, 0..2)
        .filter(|&(i, j)| joined(left.ends[i], right.ends[j]))
        .filter_map(|(i, j)| {
            let (left_tip, right_tip) = (left.ends[1 - i], right.ends[1 - j]);
            let seen = left_tip.peers() & right_tip.peers();
            let mut eliminations = CandidateSet::EMPTY;
            eliminations.insert_all(digit, (board.cells_with(digit) & seen) - body);

            Step::eliminate(technique, eliminations).map(|step| {
                step.within([left.house, right.house])
                    .because_of(digit, body)
            })
        })
        .collect()
}
