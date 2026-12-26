use rand::prelude::*;
use rand_pcg::Pcg64Mcg;
use sudoku_core::{Cell, Digit, Grid};

#[derive(Debug, Clone)]
pub struct Symmetry {
    transposed: bool,
    rows: [u8; 9],
    columns: [u8; 9],
    digits: Vec<Digit>,
}

impl Symmetry {
    pub fn from_seed(seed: u64) -> Self {
        Self::random(&mut Pcg64Mcg::seed_from_u64(seed))
    }

    pub fn random(rng: &mut impl Rng) -> Self {
        let mut digits = Digit::all().collect::<Vec<_>>();
        digits.shuffle(rng);

        Self {
            transposed: rng.random(),
            rows: balanced_lines(rng),
            columns: balanced_lines(rng),
            digits,
        }
    }

    pub fn apply(&self, grid: &Grid) -> Grid {
        let mut image = Grid::EMPTY;
        for (cell, digit) in grid.placed() {
            if let Some(target) = self.target(cell) {
                image.set(target, Some(self.digits[digit.index()]));
            }
        }
        image
    }

    pub fn target(&self, cell: Cell) -> Option<Cell> {
        let row = self.rows[usize::from(cell.row())];
        let column = self.columns[usize::from(cell.column())];
        if self.transposed {
            Cell::at(column, row)
        } else {
            Cell::at(row, column)
        }
    }
}

fn balanced_lines(rng: &mut impl Rng) -> [u8; 9] {
    let mut band = if rng.random() { [0, 1, 2] } else { [6, 7, 8] };
    band.shuffle(rng);
    let inner = if rng.random() { 3 } else { 5 };

    let half = [band[0], band[1], band[2], inner];
    std::array::from_fn(|line| match line {
        0..=3 => half[line],
        4 => 4,
        _ => 8 - half[8 - line],
    })
}
