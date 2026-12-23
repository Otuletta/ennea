use std::fmt;
use std::num::NonZeroU8;

use serde::{Deserialize, Serialize};
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
#[error("{0} is not a digit between 1 and 9")]
pub struct InvalidDigit(pub u8);

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(try_from = "u8", into = "u8")]
pub struct Digit(NonZeroU8);

impl Digit {
    pub const COUNT: usize = 9;

    pub fn new(value: u8) -> Option<Self> {
        NonZeroU8::new(value)
            .filter(|value| usize::from(value.get()) <= Self::COUNT)
            .map(Self)
    }

    pub fn all() -> impl DoubleEndedIterator<Item = Self> + Clone {
        (0..9).map(Self::from_index)
    }

    pub(crate) const fn from_index(index: u8) -> Self {
        Self(NonZeroU8::MIN.saturating_add(index))
    }

    pub const fn get(self) -> u8 {
        self.0.get()
    }

    pub const fn index(self) -> usize {
        self.0.get() as usize - 1
    }
}

impl TryFrom<u8> for Digit {
    type Error = InvalidDigit;

    fn try_from(value: u8) -> Result<Self, Self::Error> {
        Self::new(value).ok_or(InvalidDigit(value))
    }
}

impl From<Digit> for u8 {
    fn from(digit: Digit) -> Self {
        digit.get()
    }
}

impl fmt::Display for Digit {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.get())
    }
}

impl fmt::Debug for Digit {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.get())
    }
}
