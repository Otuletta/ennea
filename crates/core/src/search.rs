use crate::{Cell, CellSet, Digit, DigitSet, Grid, House};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Solutions {
    None,
    Unique(Grid),
    Multiple,
}

impl Solutions {
    pub fn unique(self) -> Option<Grid> {
        match self {
            Self::Unique(solution) => Some(solution),
            Self::None | Self::Multiple => None,
        }
    }
}

pub fn solve(grid: &Grid) -> Solutions {
    let mut found = Vec::with_capacity(2);
    if let Some(search) = Search::new(grid) {
        search.run(&mut found);
    }

    match found[..] {
        [] => Solutions::None,
        [solution] => Solutions::Unique(solution),
        _ => Solutions::Multiple,
    }
}

#[derive(Clone)]
struct Search {
    grid: Grid,
    candidates: [DigitSet; Cell::COUNT],
    empty: CellSet,
}

impl Search {
    fn new(grid: &Grid) -> Option<Self> {
        let mut search = Self {
            grid: Grid::EMPTY,
            candidates: [DigitSet::ALL; Cell::COUNT],
            empty: CellSet::ALL,
        };
        for (cell, digit) in grid.placed() {
            search.place(cell, digit)?;
        }
        Some(search)
    }

    fn run(mut self, found: &mut Vec<Grid>) {
        if self.fill_singles().is_none() {
            return;
        }
        let Some(cell) = self.most_constrained() else {
            found.push(self.grid);
            return;
        };
        for digit in self.candidates[cell.index()].iter() {
            let mut branch = self.clone();
            if branch.place(cell, digit).is_some() {
                branch.run(found);
            }
            if found.len() > 1 {
                return;
            }
        }
    }

    fn place(&mut self, cell: Cell, digit: Digit) -> Option<()> {
        if !self.candidates[cell.index()].contains(digit) {
            return None;
        }
        self.grid.set(cell, Some(digit));
        self.candidates[cell.index()] = DigitSet::EMPTY;
        self.empty.remove(cell);

        for peer in (cell.peers() & self.empty).iter() {
            let candidates = &mut self.candidates[peer.index()];
            candidates.remove(digit);
            if candidates.is_empty() {
                return None;
            }
        }
        Some(())
    }

    fn fill_singles(&mut self) -> Option<()> {
        loop {
            let before = self.empty;
            self.fill_naked_singles()?;
            self.fill_hidden_singles()?;
            if self.empty == before {
                return Some(());
            }
        }
    }

    fn fill_naked_singles(&mut self) -> Option<()> {
        for cell in self.empty.iter() {
            if let Some(digit) = self.candidates[cell.index()].only() {
                self.place(cell, digit)?;
            }
        }
        Some(())
    }

    fn fill_hidden_singles(&mut self) -> Option<()> {
        for house in House::all() {
            let mut once = DigitSet::EMPTY;
            let mut repeated = DigitSet::EMPTY;
            for cell in (house.cells() & self.empty).iter() {
                let candidates = self.candidates[cell.index()];
                repeated |= once & candidates;
                once |= candidates;
            }
            let missing = DigitSet::ALL - self.grid.digits_in(house.cells());
            if !missing.is_subset(once) {
                return None;
            }
            for digit in (once - repeated).iter() {
                let cell = (house.cells() & self.empty)
                    .iter()
                    .find(|cell| self.candidates[cell.index()].contains(digit))?;
                self.place(cell, digit)?;
            }
        }
        Some(())
    }

    fn most_constrained(&self) -> Option<Cell> {
        self.empty
            .iter()
            .min_by_key(|cell| self.candidates[cell.index()].len())
    }
}
