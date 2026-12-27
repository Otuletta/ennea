use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit, DigitSet, Grid};
use sudoku_solver::CandidateSet;
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", tag = "kind", content = "value")]
pub enum Square {
    Given(Digit),
    Filled(Digit),
    Notes(DigitSet),
}

impl Square {
    pub const BLANK: Self = Self::Notes(DigitSet::EMPTY);

    pub fn digit(self) -> Option<Digit> {
        match self {
            Self::Given(digit) | Self::Filled(digit) => Some(digit),
            Self::Notes(_) => None,
        }
    }

    pub fn notes(self) -> DigitSet {
        match self {
            Self::Notes(notes) => notes,
            Self::Given(_) | Self::Filled(_) => DigitSet::EMPTY,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
#[error("a board has 81 squares, found {0}")]
pub struct WrongBoardSize(pub usize);

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(try_from = "Vec<Square>", into = "Vec<Square>")]
pub struct Board([Square; Cell::COUNT]);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct Edit {
    pub cell: Cell,
    pub before: Square,
    pub after: Square,
}

impl Board {
    pub fn new(givens: &Grid) -> Self {
        let mut squares = [Square::BLANK; Cell::COUNT];
        for (cell, digit) in givens.placed() {
            squares[cell.index()] = Square::Given(digit);
        }
        Self(squares)
    }

    pub fn with_notes(givens: &Grid, notes: &CandidateSet) -> Self {
        let mut board = Self::new(givens);
        for cell in givens.empty().iter() {
            board.0[cell.index()] = Square::Notes(notes.digits_at(cell));
        }
        board
    }

    pub fn square(&self, cell: Cell) -> Square {
        self.0[cell.index()]
    }

    pub fn digit(&self, cell: Cell) -> Option<Digit> {
        self.square(cell).digit()
    }

    pub fn notes(&self, cell: Cell) -> DigitSet {
        self.square(cell).notes()
    }

    pub fn grid(&self) -> Grid {
        let mut grid = Grid::EMPTY;
        for cell in Cell::all() {
            grid.set(cell, self.digit(cell));
        }
        grid
    }

    pub fn open(&self) -> CellSet {
        self.grid().empty()
    }

    pub fn is_given(&self, cell: Cell) -> bool {
        matches!(self.square(cell), Square::Given(_))
    }

    pub fn is_filled(&self) -> bool {
        self.open().is_empty()
    }

    pub(crate) fn set(&mut self, cell: Cell, after: Square) -> Edit {
        let before = std::mem::replace(&mut self.0[cell.index()], after);
        Edit {
            cell,
            before,
            after,
        }
    }

    pub(crate) fn set_all(&mut self, changes: Vec<(Cell, Square)>) -> Vec<Edit> {
        changes
            .into_iter()
            .map(|(cell, square)| self.set(cell, square))
            .filter(|edit| edit.before != edit.after)
            .collect()
    }

    pub(crate) fn tidy_notes(&mut self, cell: Cell, digit: Digit) -> Vec<Edit> {
        let changes = (cell.peers() & self.open())
            .iter()
            .map(|peer| (peer, Square::Notes(self.notes(peer).without(digit))))
            .collect();
        self.set_all(changes)
    }

    pub(crate) fn fill_notes(&mut self, known: &Grid) -> Vec<Edit> {
        let changes = self
            .open()
            .iter()
            .map(|cell| (cell, Square::Notes(self.notes_or_candidates(cell, known))))
            .collect();
        self.set_all(changes)
    }

    pub(crate) fn lacks_notes(&self) -> bool {
        self.open()
            .iter()
            .any(|cell| self.notes(cell) == DigitSet::EMPTY)
    }

    pub(crate) fn notes_or_candidates(&self, cell: Cell, known: &Grid) -> DigitSet {
        match self.notes(cell) {
            DigitSet::EMPTY => known.candidates(cell),
            notes => notes,
        }
    }

    pub(crate) fn toggle_notes(&mut self, cells: CellSet, digit: Digit) -> Vec<Edit> {
        let open = cells & self.open();
        let everywhere = open.iter().all(|cell| self.notes(cell).contains(digit));
        let changes = open
            .iter()
            .map(|cell| {
                let notes = self.notes(cell).without(digit);
                if everywhere {
                    (cell, Square::Notes(notes))
                } else {
                    (cell, Square::Notes(notes | DigitSet::of(digit)))
                }
            })
            .collect();
        self.set_all(changes)
    }
}

impl TryFrom<Vec<Square>> for Board {
    type Error = WrongBoardSize;

    fn try_from(squares: Vec<Square>) -> Result<Self, Self::Error> {
        squares
            .try_into()
            .map(Self)
            .map_err(|squares: Vec<_>| WrongBoardSize(squares.len()))
    }
}

impl From<Board> for Vec<Square> {
    fn from(board: Board) -> Self {
        board.0.to_vec()
    }
}
