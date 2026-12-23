use std::fmt;
use std::iter;
use std::ops::{BitAnd, BitAndAssign, BitOr, BitOrAssign, Sub, SubAssign};

use serde::{Deserialize, Serialize};

use crate::{Cell, Digit};

macro_rules! bit_set {
    ($name:ident, $item:ident, $bits:ty, $items:literal) => {
        #[derive(Clone, Copy, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
        #[serde(from = $items, into = $items)]
        pub struct $name($bits);

        impl $name {
            pub const EMPTY: Self = Self(0);
            pub const ALL: Self = Self((1 << $item::COUNT) - 1);

            pub const fn of(item: $item) -> Self {
                Self(1 << item.index())
            }

            pub const fn len(self) -> usize {
                self.0.count_ones() as usize
            }

            pub const fn is_empty(self) -> bool {
                self.0 == 0
            }

            pub const fn contains(self, item: $item) -> bool {
                self.0 & (1 << item.index()) != 0
            }

            pub const fn is_subset(self, other: Self) -> bool {
                self.0 & !other.0 == 0
            }

            pub const fn is_disjoint(self, other: Self) -> bool {
                self.0 & other.0 == 0
            }

            pub const fn insert(&mut self, item: $item) {
                self.0 |= 1 << item.index();
            }

            pub const fn remove(&mut self, item: $item) {
                self.0 &= !(1 << item.index());
            }

            pub const fn toggle(&mut self, item: $item) {
                self.0 ^= 1 << item.index();
            }

            pub const fn without(self, item: $item) -> Self {
                Self(self.0 & !(1 << item.index()))
            }

            pub fn first(self) -> Option<$item> {
                self.iter().next()
            }

            pub fn only(self) -> Option<$item> {
                self.0.is_power_of_two().then(|| self.first()).flatten()
            }

            pub fn iter(self) -> impl Iterator<Item = $item> + Clone {
                let mut remaining = self.0;
                iter::from_fn(move || {
                    let index = remaining.trailing_zeros();
                    remaining &= remaining.checked_sub(1)?;
                    Some($item::from_index(index as u8))
                })
            }
        }

        impl BitOr for $name {
            type Output = Self;

            fn bitor(self, other: Self) -> Self {
                Self(self.0 | other.0)
            }
        }

        impl BitAnd for $name {
            type Output = Self;

            fn bitand(self, other: Self) -> Self {
                Self(self.0 & other.0)
            }
        }

        impl Sub for $name {
            type Output = Self;

            fn sub(self, other: Self) -> Self {
                Self(self.0 & !other.0)
            }
        }

        impl BitOrAssign for $name {
            fn bitor_assign(&mut self, other: Self) {
                *self = *self | other;
            }
        }

        impl BitAndAssign for $name {
            fn bitand_assign(&mut self, other: Self) {
                *self = *self & other;
            }
        }

        impl SubAssign for $name {
            fn sub_assign(&mut self, other: Self) {
                *self = *self - other;
            }
        }

        impl FromIterator<$item> for $name {
            fn from_iter<I: IntoIterator<Item = $item>>(items: I) -> Self {
                let mut set = Self::EMPTY;
                set.extend(items);
                set
            }
        }

        impl Extend<$item> for $name {
            fn extend<I: IntoIterator<Item = $item>>(&mut self, items: I) {
                for item in items {
                    self.insert(item);
                }
            }
        }

        impl From<Vec<$item>> for $name {
            fn from(items: Vec<$item>) -> Self {
                items.into_iter().collect()
            }
        }

        impl From<$name> for Vec<$item> {
            fn from(set: $name) -> Self {
                set.iter().collect()
            }
        }

        impl fmt::Debug for $name {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                f.debug_set().entries(self.iter()).finish()
            }
        }
    };
}

bit_set!(DigitSet, Digit, u16, "Vec<Digit>");
bit_set!(CellSet, Cell, u128, "Vec<Cell>");

impl DigitSet {
    pub fn subsets(self, size: usize) -> impl Iterator<Item = Self> {
        (0..=Self::ALL.0)
            .map(Self)
            .filter(move |subset| subset.len() == size && subset.is_subset(self))
    }
}
