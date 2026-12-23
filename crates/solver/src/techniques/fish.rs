use itertools::Itertools;
use sudoku_core::{CellSet, Digit, House};

use crate::{CandidateGrid, CandidateSet, Step, Technique};

pub fn basic(board: &CandidateGrid, technique: Technique, size: usize) -> Vec<Step> {
    let rows = House::rows().collect_vec();
    let columns = House::columns().collect_vec();

    Digit::all()
        .flat_map(|digit| {
            let along_rows = fish_between(board, technique, size, digit, &rows, &columns);
            let along_columns = fish_between(board, technique, size, digit, &columns, &rows);
            along_rows.into_iter().chain(along_columns)
        })
        .collect()
}

fn fish_between(
    board: &CandidateGrid,
    technique: Technique,
    size: usize,
    digit: Digit,
    bases: &[House],
    covers: &[House],
) -> Vec<Step> {
    bases
        .iter()
        .copied()
        .filter(|&base| (2..=size).contains(&board.spots(digit, base).len()))
        .combinations(size)
        .filter_map(|bases| {
            let body = union(bases.iter().map(|&base| board.spots(digit, base)));
            let covers = covers
                .iter()
                .copied()
                .filter(|cover| !cover.cells().is_disjoint(body))
                .collect_vec();
            if covers.len() != size {
                return None;
            }

            let covered = union(covers.iter().map(|cover| cover.cells()));
            let mut eliminations = CandidateSet::EMPTY;
            eliminations.insert_all(digit, (board.cells_with(digit) & covered) - body);

            Step::eliminate(technique, eliminations)
                .map(|step| step.within(bases).within(covers).because_of(digit, body))
        })
        .collect()
}

fn union(sets: impl Iterator<Item = CellSet>) -> CellSet {
    sets.fold(CellSet::EMPTY, |all, cells| all | cells)
}
