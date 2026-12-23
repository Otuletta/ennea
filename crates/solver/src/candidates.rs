use std::fmt;
use std::ops::{BitAnd, BitOrAssign, Sub};

use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit, DigitSet, Grid, House};

#[derive(Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct Candidate {
    pub cell: Cell,
    pub digit: Digit,
}

impl fmt::Display for Candidate {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}={}", self.cell, self.digit)
    }
}

impl fmt::Debug for Candidate {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(self, f)
    }
}

#[derive(Clone, Copy, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(from = "Vec<Candidate>", into = "Vec<Candidate>")]
pub struct CandidateSet([CellSet; Digit::COUNT]);

impl CandidateSet {
    pub const EMPTY: Self = Self([CellSet::EMPTY; Digit::COUNT]);

    pub fn cells_with(&self, digit: Digit) -> CellSet {
        self.0[digit.index()]
    }

    pub fn cells(&self) -> CellSet {
        self.0
            .iter()
            .fold(CellSet::EMPTY, |all, &cells| all | cells)
    }

    pub fn digits_at(&self, cell: Cell) -> DigitSet {
        Digit::all()
            .filter(|&digit| self.cells_with(digit).contains(cell))
            .collect()
    }

    pub fn contains(&self, candidate: Candidate) -> bool {
        self.cells_with(candidate.digit).contains(candidate.cell)
    }

    pub fn insert(&mut self, candidate: Candidate) {
        self.0[candidate.digit.index()].insert(candidate.cell);
    }

    pub fn insert_all(&mut self, digit: Digit, cells: CellSet) {
        self.0[digit.index()] |= cells;
    }

    pub fn remove(&mut self, candidate: Candidate) {
        self.0[candidate.digit.index()].remove(candidate.cell);
    }

    pub fn is_empty(&self) -> bool {
        self.0.iter().all(|cells| cells.is_empty())
    }

    pub fn len(&self) -> usize {
        self.0.iter().map(|cells| cells.len()).sum()
    }

    pub fn iter(&self) -> impl Iterator<Item = Candidate> + use<> {
        let set = *self;
        Digit::all().flat_map(move |digit| {
            set.cells_with(digit)
                .iter()
                .map(move |cell| Candidate { cell, digit })
        })
    }

    fn zip_with(self, other: Self, combine: impl Fn(CellSet, CellSet) -> CellSet) -> Self {
        Self(std::array::from_fn(|index| {
            combine(self.0[index], other.0[index])
        }))
    }
}

impl BitAnd for CandidateSet {
    type Output = Self;

    fn bitand(self, other: Self) -> Self {
        self.zip_with(other, |left, right| left & right)
    }
}

impl Sub for CandidateSet {
    type Output = Self;

    fn sub(self, other: Self) -> Self {
        self.zip_with(other, |left, right| left - right)
    }
}

impl BitOrAssign for CandidateSet {
    fn bitor_assign(&mut self, other: Self) {
        *self = self.zip_with(other, |left, right| left | right);
    }
}

impl FromIterator<Candidate> for CandidateSet {
    fn from_iter<I: IntoIterator<Item = Candidate>>(candidates: I) -> Self {
        let mut set = Self::EMPTY;
        for candidate in candidates {
            set.insert(candidate);
        }
        set
    }
}

impl From<Vec<Candidate>> for CandidateSet {
    fn from(candidates: Vec<Candidate>) -> Self {
        candidates.into_iter().collect()
    }
}

impl From<CandidateSet> for Vec<Candidate> {
    fn from(set: CandidateSet) -> Self {
        set.iter().collect()
    }
}

impl fmt::Debug for CandidateSet {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_set().entries(self.iter()).finish()
    }
}

#[derive(Debug, Clone)]
pub struct CandidateGrid {
    grid: Grid,
    by_cell: [DigitSet; Cell::COUNT],
    by_digit: CandidateSet,
}

impl CandidateGrid {
    pub fn new(grid: &Grid) -> Self {
        let mut board = Self {
            grid: *grid,
            by_cell: [DigitSet::EMPTY; Cell::COUNT],
            by_digit: CandidateSet::EMPTY,
        };
        for cell in grid.empty().iter() {
            board.by_cell[cell.index()] = grid.candidates(cell);
            for digit in grid.candidates(cell).iter() {
                board.by_digit.insert(Candidate { cell, digit });
            }
        }
        board
    }

    pub fn grid(&self) -> &Grid {
        &self.grid
    }

    pub fn unsolved(&self) -> CellSet {
        self.grid.empty()
    }

    pub fn all(&self) -> CandidateSet {
        self.by_digit
    }

    pub fn candidates(&self, cell: Cell) -> DigitSet {
        self.by_cell[cell.index()]
    }

    pub fn cells_with(&self, digit: Digit) -> CellSet {
        self.by_digit.cells_with(digit)
    }

    pub fn spots(&self, digit: Digit, house: House) -> CellSet {
        self.cells_with(digit) & house.cells()
    }

    pub fn missing(&self, house: House) -> DigitSet {
        DigitSet::ALL - self.grid.digits_in(house.cells())
    }

    pub fn cells_with_count(&self, count: usize) -> CellSet {
        self.unsolved()
            .iter()
            .filter(|&cell| self.candidates(cell).len() == count)
            .collect()
    }

    pub fn place(&mut self, Candidate { cell, digit }: Candidate) {
        for other in self.candidates(cell).iter() {
            self.eliminate(Candidate { cell, digit: other });
        }
        for peer in (cell.peers() & self.cells_with(digit)).iter() {
            self.eliminate(Candidate { cell: peer, digit });
        }
        self.grid.set(cell, Some(digit));
    }

    pub fn eliminate(&mut self, candidate: Candidate) {
        self.by_cell[candidate.cell.index()].remove(candidate.digit);
        self.by_digit.remove(candidate);
    }
}
