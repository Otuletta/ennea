use proptest::prelude::*;
use rand::SeedableRng;
use rand_pcg::Pcg64Mcg;
use std::collections::HashSet;
use sudoku_core::{Cell, CellSet, Grid};
use sudoku_puzzles::{Generator, InvalidPuzzle, Puzzle, Recipe, Symmetry};
use sudoku_solver::{CandidateGrid, Level, Technique, next_step, rate};

fn levels() -> impl Strategy<Value = Level> {
    prop::sample::select(Level::ALL.to_vec())
}

fn demanding_puzzle(seed: u64) -> Puzzle {
    let recipe = Recipe {
        level: Level::Master,
        fewest_clues: 17,
        signature_rounds: 1,
        score: 0..=u32::MAX,
    };
    let mut generator = Generator::from_seed(seed);
    std::iter::repeat_with(|| generator.attempt(&recipe))
        .flatten()
        .map(|(puzzle, _)| puzzle)
        .next()
        .unwrap()
}

#[test]
fn the_same_seed_gives_the_same_puzzle() {
    let first = Generator::from_seed(7).generate(Level::Medium);
    let second = Generator::from_seed(7).generate(Level::Medium);
    let other = Generator::from_seed(8).generate(Level::Medium);

    assert_eq!(first, second);
    assert_ne!(first, other);
}

#[test]
fn levels_never_overlap_in_effort() {
    let recipes = Level::ALL.map(Recipe::for_level);
    for pair in recipes.windows(2) {
        assert!(pair[0].score.end() < pair[1].score.start());
    }
}

#[test]
fn invalid_puzzles_are_rejected() {
    assert_eq!(
        Puzzle::from_givens(Grid::EMPTY),
        Err(InvalidPuzzle::Ambiguous)
    );

    let clash = format!("55{}", ".".repeat(79)).parse().unwrap();
    assert_eq!(Puzzle::from_givens(clash), Err(InvalidPuzzle::Unsolvable));
}

#[test]
fn every_technique_finds_something_to_do() {
    let mut idle: HashSet<Technique> = Technique::ALL.into_iter().collect();
    for puzzle in (0..60).map(demanding_puzzle) {
        let mut board = CandidateGrid::new(puzzle.givens());
        while let Some(step) = next_step(&board) {
            idle.retain(|technique| technique.find(&board).is_empty());
            step.apply(&mut board);
        }
    }
    assert!(idle.is_empty(), "never used: {idle:?}");
}

proptest! {
    #![proptest_config(ProptestConfig::with_cases(48))]

    #[test]
    fn generated_puzzles_follow_their_recipe(level in levels(), seed: u64) {
        let puzzle = Generator::from_seed(seed).generate(level);
        let rating = rate(puzzle.givens()).unwrap();
        let recipe = Recipe::for_level(level);
        let clues = puzzle.givens().filled();
        let mirrored: CellSet = clues.iter().map(Cell::opposite).collect();

        prop_assert!(puzzle.solution().is_solved());
        prop_assert!(recipe.accepts(&rating));
        prop_assert!(clues.len() >= recipe.fewest_clues);
        prop_assert_eq!(clues, mirrored);
    }
}

proptest! {
    #![proptest_config(ProptestConfig::with_cases(256))]

    #[test]
    fn symmetries_preserve_difficulty_exactly(seed: u64) {
        let puzzle = demanding_puzzle(seed);
        let symmetry = Symmetry::random(&mut Pcg64Mcg::seed_from_u64(seed));
        let image = symmetry.apply(puzzle.givens());

        prop_assert_eq!(rate(&image), rate(puzzle.givens()));
    }

    #[test]
    fn symmetries_keep_the_balanced_layout(seed: u64) {
        let puzzle = Generator::from_seed(seed).generate(Level::Beginner);
        let symmetry = Symmetry::random(&mut Pcg64Mcg::seed_from_u64(seed));
        let clues = symmetry.apply(puzzle.givens()).filled();
        let mirrored: CellSet = clues.iter().map(Cell::opposite).collect();

        prop_assert_eq!(clues, mirrored);
    }
}
