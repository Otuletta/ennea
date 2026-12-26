use std::error::Error;
use std::fs;
use std::path::Path;

use rayon::prelude::*;
use sudoku_core::Grid;
use sudoku_puzzles::lessons::{Exercise, TAUGHT};
use sudoku_puzzles::{Generator, InvalidPuzzle, Puzzle, Recipe};
use sudoku_solver::{Candidate, Conclusion, Level, Rating, Step, Technique, walkthrough};

type Outcome = Result<(), Box<dyn Error>>;

const SEEDS_PER_BATCH: u64 = 1024;
const HALF_SOLVED: usize = 45;
const CHOICE: usize = 20;

pub fn rate(givens: Grid) -> Outcome {
    Puzzle::from_givens(givens)?;
    let rating = sudoku_solver::rate(&givens).ok_or(InvalidPuzzle::NeedsGuessing)?;

    println!("level    {}", rating.level);
    println!("score    {}", rating.score);
    println!("hardest  {}", rating.hardest);
    println!("rounds   {}", rating.rounds.len());
    for technique in Technique::ALL {
        let rounds = rating
            .rounds
            .iter()
            .filter(|round| round.technique == technique)
            .count();
        if rounds > 0 {
            println!("  {rounds:>3} x {technique}");
        }
    }
    Ok(())
}

pub fn explain(givens: Grid) -> Outcome {
    Puzzle::from_givens(givens)?;
    for (index, step) in walkthrough(&givens).iter().enumerate() {
        println!("{:>3}. {}", index + 1, describe(step));
    }
    Ok(())
}

pub fn generate(level: Level, count: usize, seed: u64) {
    for (puzzle, rating) in curate(level, count, seed) {
        println!("{}  {}", puzzle.givens(), rating.score);
    }
}

pub fn catalog(directory: &Path, count: usize, seed: u64) -> Outcome {
    fs::create_dir_all(directory)?;
    for level in Level::ALL {
        let mut entries = curate(level, count, seed);
        entries.sort_by_key(|(_, rating)| rating.score);

        let lines: Vec<_> = entries
            .iter()
            .map(|(puzzle, _)| puzzle.givens().to_string())
            .collect();
        let path = directory.join(format!("{level}.txt"));
        fs::write(path, lines.join("\n") + "\n")?;
        println!("{level}: {} puzzles", entries.len());
    }
    Ok(())
}

pub fn lessons(directory: &Path, count: usize, seed: u64) -> Outcome {
    fs::create_dir_all(directory)?;
    for (technique, mut examples) in collect_examples(count, seed) {
        examples.sort_by_key(|(exercise, position)| {
            (
                exercise.effort,
                position.filled().len().abs_diff(HALF_SOLVED),
            )
        });

        let lines: Vec<_> = examples
            .iter()
            .take(count)
            .map(|(_, position)| position.to_string())
            .collect();
        let path = directory.join(format!("{}.txt", technique.name().replace(' ', "-")));
        fs::write(path, lines.join("\n") + "\n")?;
        println!("{technique}: {} of {}", lines.len(), examples.len());
    }
    Ok(())
}

fn collect_examples(count: usize, seed: u64) -> Vec<(Technique, Vec<(Exercise, Grid)>)> {
    let mut found = TAUGHT.map(|technique| (technique, Vec::new()));
    let mut first = seed;

    while found.iter().any(|(_, examples)| examples.len() < count) {
        let batch: Vec<_> = (first..first + SEEDS_PER_BATCH)
            .into_par_iter()
            .flat_map_iter(examples_from)
            .collect();
        for (technique, examples) in &mut found {
            let fresh = batch
                .iter()
                .filter(|(exercise, _)| exercise.technique == *technique)
                .take(count * CHOICE - examples.len())
                .cloned();
            examples.extend(fresh);
        }
        first += SEEDS_PER_BATCH;
    }
    found.into()
}

fn examples_from(seed: u64) -> Vec<(Exercise, Grid)> {
    let level = Level::ALL[seed as usize % Level::ALL.len()];
    let puzzle = Generator::from_seed(seed).attempt(&Recipe::for_level(level));
    let Some((puzzle, _)) = puzzle else {
        return Vec::new();
    };

    let mut position = *puzzle.givens();
    let mut examples: Vec<(Exercise, Grid)> = Vec::new();
    for Candidate { cell, digit } in walkthrough(&position).iter().filter_map(Step::placement) {
        if let Some(exercise) = Exercise::find(&position)
            && examples
                .iter()
                .all(|(known, _)| known.technique != exercise.technique)
        {
            examples.push((exercise, position));
        }
        position.set(cell, Some(digit));
    }
    examples
}

fn curate(level: Level, count: usize, seed: u64) -> Vec<(Puzzle, Rating)> {
    let recipe = Recipe::for_level(level);
    let mut accepted = Vec::with_capacity(count);
    let mut first = seed;

    while accepted.len() < count {
        let batch: Vec<_> = (first..first + SEEDS_PER_BATCH)
            .into_par_iter()
            .filter_map(|seed| Generator::from_seed(seed).attempt(&recipe))
            .collect();
        accepted.extend(batch);
        first += SEEDS_PER_BATCH;
    }
    accepted.truncate(count);
    accepted
}

fn describe(step: &Step) -> String {
    match &step.conclusion {
        Conclusion::Place(candidate) => format!("{}: {candidate}", step.technique),
        Conclusion::Eliminate(candidates) => {
            let removed: Vec<_> = candidates
                .iter()
                .map(|candidate| format!("{}≠{}", candidate.cell, candidate.digit))
                .collect();
            format!("{}: {}", step.technique, removed.join(" "))
        }
    }
}
