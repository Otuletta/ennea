use sudoku_core::{Cell, Grid};

use crate::{CandidateGrid, Step, Technique};

pub fn next_step(board: &CandidateGrid) -> Option<Step> {
    Technique::ALL
        .into_iter()
        .find_map(|technique| technique.find(board).into_iter().next())
}

pub fn walkthrough(puzzle: &Grid) -> Vec<Step> {
    steps_until(CandidateGrid::new(puzzle), |_| false)
}

pub fn path_to_placement(board: &CandidateGrid) -> Vec<Step> {
    steps_until(board.clone(), |step| step.placement().is_some())
}

pub fn bottleneck(grid: &Grid, cell: Cell) -> Option<Technique> {
    let places_cell = |step: &Step| step.placement().is_some_and(|placed| placed.cell == cell);
    let path = steps_until(CandidateGrid::new(grid), places_cell);

    path.last()
        .is_some_and(places_cell)
        .then(|| hardest(&path))
        .flatten()
}

fn hardest(path: &[Step]) -> Option<Technique> {
    path.iter()
        .map(|step| step.technique)
        .max_by_key(|technique| technique.weight())
}

fn steps_until(mut board: CandidateGrid, is_last: impl Fn(&Step) -> bool) -> Vec<Step> {
    let mut path = Vec::new();
    while let Some(step) = next_step(&board) {
        step.apply(&mut board);
        let done = is_last(&step);
        path.push(step);
        if done {
            break;
        }
    }
    path
}
