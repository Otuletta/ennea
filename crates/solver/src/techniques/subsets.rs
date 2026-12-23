use sudoku_core::{CellSet, House};

use crate::{CandidateGrid, CandidateSet, Step, Technique};

pub fn naked(board: &CandidateGrid, technique: Technique, size: usize) -> Vec<Step> {
    let in_house = |house: House| {
        board
            .missing(house)
            .subsets(size)
            .filter_map(move |digits| {
                let open = house.cells() & board.unsolved();
                let cells: CellSet = open
                    .iter()
                    .filter(|&cell| board.candidates(cell).is_subset(digits))
                    .collect();
                if cells.len() != size {
                    return None;
                }

                let mut eliminations = CandidateSet::EMPTY;
                for digit in digits.iter() {
                    eliminations.insert_all(digit, board.spots(digit, house) - cells);
                }
                Step::eliminate(technique, eliminations)
                    .map(|step| step.within([house]).because_of_cells(board, digits, cells))
            })
    };

    House::all().flat_map(in_house).collect()
}

pub fn hidden(board: &CandidateGrid, technique: Technique, size: usize) -> Vec<Step> {
    let in_house = |house: House| {
        let missing = board.missing(house);
        missing.subsets(size).filter_map(move |digits| {
            let cells = digits.iter().fold(CellSet::EMPTY, |cells, digit| {
                cells | board.spots(digit, house)
            });
            if cells.len() != size {
                return None;
            }

            let mut eliminations = CandidateSet::EMPTY;
            for digit in (missing - digits).iter() {
                eliminations.insert_all(digit, board.cells_with(digit) & cells);
            }
            Step::eliminate(technique, eliminations)
                .map(|step| step.within([house]).because_of_cells(board, digits, cells))
        })
    };

    House::all().flat_map(in_house).collect()
}
