use std::fmt;

use serde::Serialize;

use crate::{Cell, CellSet};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum HouseKind {
    Row,
    Column,
    Block,
}

#[derive(Clone, Copy, PartialEq, Eq, Hash, Serialize)]
pub struct House {
    kind: HouseKind,
    index: u8,
}

impl House {
    pub const COUNT: usize = 27;

    pub fn all() -> impl Iterator<Item = Self> + Clone {
        Self::rows().chain(Self::columns()).chain(Self::blocks())
    }

    pub fn rows() -> impl Iterator<Item = Self> + Clone {
        (0..9).map(Self::row)
    }

    pub fn columns() -> impl Iterator<Item = Self> + Clone {
        (0..9).map(Self::column)
    }

    pub fn blocks() -> impl Iterator<Item = Self> + Clone {
        (0..9).map(Self::block)
    }

    pub const fn kind(self) -> HouseKind {
        self.kind
    }

    pub const fn index(self) -> u8 {
        self.index
    }

    pub fn cells(self) -> CellSet {
        CELLS[self.kind as usize][usize::from(self.index)]
    }

    pub(crate) const fn row(index: u8) -> Self {
        Self {
            kind: HouseKind::Row,
            index,
        }
    }

    pub(crate) const fn column(index: u8) -> Self {
        Self {
            kind: HouseKind::Column,
            index,
        }
    }

    pub(crate) const fn block(index: u8) -> Self {
        Self {
            kind: HouseKind::Block,
            index,
        }
    }
}

static CELLS: [[CellSet; 9]; 3] = cells_table();

const fn cells_table() -> [[CellSet; 9]; 3] {
    let mut table = [[CellSet::EMPTY; 9]; 3];
    let mut index = 0;
    while index < Cell::COUNT {
        let cell = Cell::from_index(index as u8);
        table[HouseKind::Row as usize][cell.row() as usize].insert(cell);
        table[HouseKind::Column as usize][cell.column() as usize].insert(cell);
        table[HouseKind::Block as usize][cell.block() as usize].insert(cell);
        index += 1;
    }
    table
}

impl fmt::Display for House {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let name = match self.kind {
            HouseKind::Row => "row",
            HouseKind::Column => "column",
            HouseKind::Block => "block",
        };
        write!(f, "{name} {}", self.index + 1)
    }
}

impl fmt::Debug for House {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(self, f)
    }
}
