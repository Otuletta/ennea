use std::fmt;
use std::str::FromStr;

use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::{Cell, CellSet, Digit, DigitSet, House};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
pub enum ParseGridError {
    #[error("unexpected character {0:?} in grid")]
    UnexpectedCharacter(char),
    #[error("a grid has 81 cells, found {0}")]
    WrongLength(usize),
}

#[derive(Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(try_from = "String", into = "String")]
pub struct Grid([Option<Digit>; Cell::COUNT]);

impl Grid {
    pub const EMPTY: Self = Self([None; Cell::COUNT]);

    pub fn get(&self, cell: Cell) -> Option<Digit> {
        self.0[cell.index()]
    }

    pub fn set(&mut self, cell: Cell, digit: Option<Digit>) {
        self.0[cell.index()] = digit;
    }

    pub fn iter(&self) -> impl Iterator<Item = (Cell, Option<Digit>)> {
        Cell::all().map(|cell| (cell, self.get(cell)))
    }

    pub fn placed(&self) -> impl Iterator<Item = (Cell, Digit)> {
        self.iter()
            .filter_map(|(cell, digit)| digit.map(|digit| (cell, digit)))
    }

    pub fn filled(&self) -> CellSet {
        self.placed().map(|(cell, _)| cell).collect()
    }

    pub fn empty(&self) -> CellSet {
        CellSet::ALL - self.filled()
    }

    pub fn cells_with(&self, digit: Digit) -> CellSet {
        self.placed()
            .filter(|&(_, placed)| placed == digit)
            .map(|(cell, _)| cell)
            .collect()
    }

    pub fn digits_in(&self, cells: CellSet) -> DigitSet {
        cells.iter().filter_map(|cell| self.get(cell)).collect()
    }

    pub fn candidates(&self, cell: Cell) -> DigitSet {
        match self.get(cell) {
            Some(_) => DigitSet::EMPTY,
            None => DigitSet::ALL - self.digits_in(cell.peers()),
        }
    }

    pub fn conflicts(&self) -> CellSet {
        self.placed()
            .filter(|&(cell, digit)| self.digits_in(cell.peers()).contains(digit))
            .map(|(cell, _)| cell)
            .collect()
    }

    pub fn is_filled(&self) -> bool {
        self.0.iter().all(Option::is_some)
    }

    pub fn is_solved(&self) -> bool {
        House::all().all(|house| self.digits_in(house.cells()) == DigitSet::ALL)
    }
}

impl FromStr for Grid {
    type Err = ParseGridError;

    fn from_str(text: &str) -> Result<Self, Self::Err> {
        let digits = text
            .chars()
            .filter(|character| !character.is_whitespace())
            .map(parse_cell)
            .collect::<Result<Vec<_>, _>>()?;

        digits
            .try_into()
            .map(Self)
            .map_err(|digits: Vec<_>| ParseGridError::WrongLength(digits.len()))
    }
}

fn parse_cell(character: char) -> Result<Option<Digit>, ParseGridError> {
    match character {
        '.' | '0' => Ok(None),
        '1'..='9' => Ok(u8::try_from(character)
            .ok()
            .and_then(|byte| Digit::new(byte - b'0'))),
        _ => Err(ParseGridError::UnexpectedCharacter(character)),
    }
}

impl TryFrom<String> for Grid {
    type Error = ParseGridError;

    fn try_from(text: String) -> Result<Self, Self::Error> {
        text.parse()
    }
}

impl From<Grid> for String {
    fn from(grid: Grid) -> Self {
        grid.to_string()
    }
}

impl fmt::Display for Grid {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        for digit in self.0 {
            match digit {
                Some(digit) => write!(f, "{digit}")?,
                None => write!(f, ".")?,
            }
        }
        Ok(())
    }
}

impl fmt::Debug for Grid {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(self, f)
    }
}
