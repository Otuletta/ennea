use rand::prelude::*;
use rand_pcg::Pcg64Mcg;
use sudoku_core::Grid;
use sudoku_solver::Level;

use crate::{Generator, Puzzle, Symmetry};

pub fn grids(level: Level) -> impl Iterator<Item = Grid> {
    source(level).lines().filter_map(|line| line.parse().ok())
}

pub fn pick(level: Level, seed: u64) -> Puzzle {
    let mut rng = Pcg64Mcg::seed_from_u64(seed);
    let grid = grids(level).choose_stable(&mut rng);
    let symmetry = Symmetry::random(&mut rng);

    grid.and_then(|grid| Puzzle::new(symmetry.apply(&grid), level).ok())
        .unwrap_or_else(|| Generator::from_seed(seed).generate(level))
}

fn source(level: Level) -> &'static str {
    match level {
        Level::Beginner => include_str!("../catalog/beginner.txt"),
        Level::Easy => include_str!("../catalog/easy.txt"),
        Level::Medium => include_str!("../catalog/medium.txt"),
        Level::Hard => include_str!("../catalog/hard.txt"),
        Level::Expert => include_str!("../catalog/expert.txt"),
        Level::Master => include_str!("../catalog/master.txt"),
    }
}
