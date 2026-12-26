mod commands;

use std::path::PathBuf;
use std::process::ExitCode;

use clap::{Parser, Subcommand};
use sudoku_core::Grid;
use sudoku_solver::Level;

#[derive(Parser)]
#[command(name = "sudoku", version, about)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// Measure how hard a puzzle is for a person
    Rate { puzzle: Grid },
    /// Print every deduction needed to solve a puzzle
    Explain { puzzle: Grid },
    /// Generate new puzzles of a given level
    Generate {
        level: Level,
        #[arg(long, default_value_t = 1)]
        count: usize,
        #[arg(long, default_value_t = 0)]
        seed: u64,
    },
    /// Rebuild the curated catalog, one file per level
    Catalog {
        directory: PathBuf,
        #[arg(long, default_value_t = 500)]
        count: usize,
        #[arg(long, default_value_t = 0)]
        seed: u64,
    },
    /// Rebuild the exercises of every lesson, one file per technique
    Lessons {
        directory: PathBuf,
        #[arg(long, default_value_t = 12)]
        count: usize,
        #[arg(long, default_value_t = 0)]
        seed: u64,
    },
}

fn main() -> ExitCode {
    let outcome = match Cli::parse().command {
        Command::Rate { puzzle } => commands::rate(puzzle),
        Command::Explain { puzzle } => commands::explain(puzzle),
        Command::Generate { level, count, seed } => {
            commands::generate(level, count, seed);
            Ok(())
        }
        Command::Catalog {
            directory,
            count,
            seed,
        } => commands::catalog(&directory, count, seed),
        Command::Lessons {
            directory,
            count,
            seed,
        } => commands::lessons(&directory, count, seed),
    };

    match outcome {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("error: {error}");
            ExitCode::FAILURE
        }
    }
}
