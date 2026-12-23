use std::fmt;

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::{CellSet, House};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
#[error("{0} is not a cell index between 0 and 80")]
pub struct InvalidCell(pub u8);

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(try_from = "u8", into = "u8")]
pub struct Cell(u8);

impl Cell {
    pub const COUNT: usize = 81;

    pub fn new(index: u8) -> Option<Self> {
        (usize::from(index) < Self::COUNT).then_some(Self(index))
    }

    pub fn at(row: u8, column: u8) -> Option<Self> {
        (row < 9 && column < 9).then(|| Self(row * 9 + column))
    }

    pub fn all() -> impl DoubleEndedIterator<Item = Self> + Clone {
        (0..81).map(Self)
    }

    pub(crate) const fn from_index(index: u8) -> Self {
        Self(index)
    }

    pub const fn index(self) -> usize {
        self.0 as usize
    }

    pub const fn row(self) -> u8 {
        self.0 / 9
    }

    pub const fn column(self) -> u8 {
        self.0 % 9
    }

    pub const fn block(self) -> u8 {
        self.row() / 3 * 3 + self.column() / 3
    }

    pub fn houses(self) -> [House; 3] {
        [
            House::row(self.row()),
            House::column(self.column()),
            House::block(self.block()),
        ]
    }

    pub fn peers(self) -> CellSet {
        PEERS[self.index()]
    }

    pub fn sees(self, other: Self) -> bool {
        self.peers().contains(other)
    }

    pub const fn opposite(self) -> Self {
        Self(80 - self.0)
    }
}

static PEERS: [CellSet; Cell::COUNT] = peers_table();

const fn peers_table() -> [CellSet; Cell::COUNT] {
    let mut table = [CellSet::EMPTY; Cell::COUNT];
    let mut index = 0;
    while index < Cell::COUNT {
        table[index] = peers_of(Cell::from_index(index as u8));
        index += 1;
    }
    table
}

const fn peers_of(cell: Cell) -> CellSet {
    let mut peers = CellSet::EMPTY;
    let mut index = 0;
    while index < Cell::COUNT {
        let other = Cell::from_index(index as u8);
        if other.row() == cell.row()
            || other.column() == cell.column()
            || other.block() == cell.block()
        {
            peers.insert(other);
        }
        index += 1;
    }
    peers.without(cell)
}

impl TryFrom<u8> for Cell {
    type Error = InvalidCell;

    fn try_from(index: u8) -> Result<Self, Self::Error> {
        Self::new(index).ok_or(InvalidCell(index))
    }
}

impl From<Cell> for u8 {
    fn from(cell: Cell) -> Self {
        cell.0
    }
}

impl fmt::Display for Cell {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "r{}c{}", self.row() + 1, self.column() + 1)
    }
}

impl fmt::Debug for Cell {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(self, f)
    }
}
