use serde::Serialize;
use sudoku_core::Grid;

use crate::{CandidateGrid, Level, Step, Technique};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct Round {
    pub technique: Technique,
    pub openings: usize,
    pub effort: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Rating {
    pub level: Level,
    pub score: u32,
    pub hardest: Technique,
    pub rounds: Vec<Round>,
}

impl Rating {
    fn from_rounds(rounds: Vec<Round>) -> Option<Self> {
        let hardest = rounds
            .iter()
            .map(|round| round.technique)
            .max_by_key(|technique| technique.weight())?;

        Some(Self {
            level: hardest.level(),
            score: rounds.iter().map(|round| round.effort).sum(),
            hardest,
            rounds,
        })
    }
}

pub fn rate(puzzle: &Grid) -> Option<Rating> {
    rate_within(puzzle, Level::Master)
}

pub fn rate_within(puzzle: &Grid, ceiling: Level) -> Option<Rating> {
    let mut board = CandidateGrid::new(puzzle);
    let mut rounds = Vec::new();

    while !board.unsolved().is_empty() {
        let steps = simplest_steps(&board, ceiling)?;
        for step in &steps {
            step.apply(&mut board);
        }
        rounds.push(Round {
            technique: steps[0].technique,
            openings: steps.len(),
            effort: steps[0].effort(),
        });
    }

    board
        .grid()
        .is_solved()
        .then(|| Rating::from_rounds(rounds))
        .flatten()
}

fn simplest_steps(board: &CandidateGrid, ceiling: Level) -> Option<Vec<Step>> {
    Technique::ALL
        .into_iter()
        .take_while(|technique| technique.level() <= ceiling)
        .map(|technique| technique.find(board))
        .find(|steps| !steps.is_empty())
}
