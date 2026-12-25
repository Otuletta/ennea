use std::collections::HashSet;

use sudoku_puzzles::{Puzzle, Recipe, catalog, daily};
use sudoku_solver::{Level, rate};

const PUZZLES_PER_LEVEL: usize = 500;

fn assert_catalog_is_sound(level: Level) {
    let recipe = Recipe::for_level(level);
    let grids: Vec<_> = catalog::grids(level).collect();
    let distinct: HashSet<_> = grids.iter().collect();

    assert_eq!(grids.len(), PUZZLES_PER_LEVEL);
    assert_eq!(distinct.len(), PUZZLES_PER_LEVEL);
    for grid in grids {
        assert!(Puzzle::new(grid, level).is_ok());
        assert!(recipe.accepts(&rate(&grid).unwrap()), "{grid} is off level");
    }
}

#[test]
fn beginner_catalog_is_sound() {
    assert_catalog_is_sound(Level::Beginner);
}

#[test]
fn easy_catalog_is_sound() {
    assert_catalog_is_sound(Level::Easy);
}

#[test]
fn medium_catalog_is_sound() {
    assert_catalog_is_sound(Level::Medium);
}

#[test]
fn hard_catalog_is_sound() {
    assert_catalog_is_sound(Level::Hard);
}

#[test]
fn expert_catalog_is_sound() {
    assert_catalog_is_sound(Level::Expert);
}

#[test]
fn master_catalog_is_sound() {
    assert_catalog_is_sound(Level::Master);
}

#[test]
fn every_day_has_its_own_puzzle_and_weeks_get_harder() {
    const MONDAY: u32 = 20_808;
    let week: Vec<_> = (MONDAY..MONDAY + 7).map(daily::pick).collect();
    assert!(week.is_sorted_by_key(Puzzle::level));
    assert_eq!(week[0].level(), Level::Easy);
    assert_eq!(week[6].level(), Level::Master);

    let distinct: HashSet<_> = (0..365)
        .map(|day| *daily::pick(MONDAY + day).givens())
        .collect();
    assert_eq!(distinct.len(), 365);
    assert_eq!(daily::pick(MONDAY), week[0]);
}

#[test]
fn picking_is_repeatable_and_keeps_the_level() {
    for (level, seed) in Level::ALL.into_iter().zip(0..) {
        let puzzle = catalog::pick(level, seed);
        assert_eq!(puzzle, catalog::pick(level, seed));
        assert_ne!(puzzle, catalog::pick(level, seed + 100));
        assert_eq!(rate(puzzle.givens()).unwrap().level, level);
    }
}
