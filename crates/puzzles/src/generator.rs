use std::ops::RangeInclusive;

use rand::prelude::*;
use rand_pcg::Pcg64Mcg;
use sudoku_core::{Cell, Digit, Grid, solve};
use sudoku_solver::{Level, Rating, rate, rate_within};

use crate::Puzzle;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Recipe {
    pub level: Level,
    pub fewest_clues: usize,
    pub signature_rounds: usize,
    pub score: RangeInclusive<u32>,
}

impl Recipe {
    pub fn for_level(level: Level) -> Self {
        let (fewest_clues, signature_rounds, score) = match level {
            Level::Beginner => (36, 1, 10..=28),
            Level::Easy => (30, 1, 32..=54),
            Level::Medium => (24, 2, 60..=100),
            Level::Hard => (22, 2, 105..=190),
            Level::Expert => (20, 2, 200..=380),
            Level::Master => (20, 2, 400..=900),
        };
        Self {
            level,
            fewest_clues,
            signature_rounds,
            score,
        }
    }

    pub fn accepts(&self, rating: &Rating) -> bool {
        let signature_rounds = rating
            .rounds
            .iter()
            .filter(|round| round.technique.level() == self.level)
            .count();

        rating.level == self.level
            && signature_rounds >= self.signature_rounds
            && self.score.contains(&rating.score)
    }
}

#[derive(Debug, Clone)]
pub struct Generator {
    rng: Pcg64Mcg,
}

impl Generator {
    pub fn from_seed(seed: u64) -> Self {
        Self {
            rng: Pcg64Mcg::seed_from_u64(seed),
        }
    }

    pub fn generate(&mut self, level: Level) -> Puzzle {
        let recipe = Recipe::for_level(level);
        loop {
            if let Some((puzzle, _)) = self.attempt(&recipe) {
                return puzzle;
            }
        }
    }

    pub fn attempt(&mut self, recipe: &Recipe) -> Option<(Puzzle, Rating)> {
        let solution = self.solved_grid();
        let givens = self.dig(solution, recipe);
        let rating = rate(&givens).filter(|rating| recipe.accepts(rating))?;
        let puzzle = Puzzle::new(givens, rating.level).ok()?;
        Some((puzzle, rating))
    }

    fn solved_grid(&mut self) -> Grid {
        let mut grid = Grid::EMPTY;
        self.fill(&mut grid);
        grid
    }

    fn fill(&mut self, grid: &mut Grid) -> bool {
        let Some(cell) = grid
            .empty()
            .iter()
            .min_by_key(|&cell| grid.candidates(cell).len())
        else {
            return true;
        };

        let mut digits: Vec<Digit> = grid.candidates(cell).iter().collect();
        digits.shuffle(&mut self.rng);
        for digit in digits {
            grid.set(cell, Some(digit));
            if self.fill(grid) {
                return true;
            }
        }
        grid.set(cell, None);
        false
    }

    fn dig(&mut self, solution: Grid, recipe: &Recipe) -> Grid {
        let mut order: Vec<Cell> = Cell::all()
            .filter(|&cell| cell <= cell.opposite())
            .collect();
        order.shuffle(&mut self.rng);

        let mut grid = solution;
        for cell in order {
            let mut dug = grid;
            dug.set(cell, None);
            dug.set(cell.opposite(), None);
            if dug.filled().len() >= recipe.fewest_clues && stays_playable(&dug, recipe.level) {
                grid = dug;
            }
        }
        grid
    }
}

fn stays_playable(grid: &Grid, level: Level) -> bool {
    match level {
        Level::Beginner | Level::Easy | Level::Medium | Level::Hard => {
            rate_within(grid, level).is_some()
        }
        Level::Expert | Level::Master => solve(grid).unique().is_some(),
    }
}
