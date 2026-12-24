use serde::Serialize;
use sudoku_core::{Cell, Digit, Grid};
use sudoku_solver::{CandidateGrid, Step, path_to_placement};

use crate::{Award, Millis};

const MOST_STALLS: usize = 3;
const STALL_FACTOR: u64 = 2;
const SHORTEST_STALL: u64 = 8_000;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct Progress {
    pub at: Millis,
    pub cell: Cell,
    pub digit: Digit,
    pub award: Option<Award>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Stall {
    pub at: Millis,
    pub lasted: Millis,
    pub missed: Step,
}

struct Gap {
    at: Millis,
    lasted: Millis,
    grid: Grid,
}

pub(crate) fn stalls(givens: &Grid, progress: &[Progress]) -> Vec<Stall> {
    let mut gaps = gaps(givens, progress);
    gaps.sort_by_key(|gap| std::cmp::Reverse(gap.lasted));

    let typical = gaps.get(gaps.len() / 2).map_or(0, |gap| gap.lasted.0);
    let threshold = SHORTEST_STALL.max(typical * STALL_FACTOR);
    gaps.into_iter()
        .take_while(|gap| gap.lasted.0 > threshold)
        .take(MOST_STALLS)
        .filter_map(|gap| {
            Some(Stall {
                at: gap.at,
                lasted: gap.lasted,
                missed: hardest_step_needed(&gap.grid)?,
            })
        })
        .collect()
}

pub(crate) fn hardest_step_needed(grid: &Grid) -> Option<Step> {
    path_to_placement(&CandidateGrid::new(grid))
        .into_iter()
        .max_by_key(Step::effort)
}

fn gaps(givens: &Grid, progress: &[Progress]) -> Vec<Gap> {
    let mut grid = *givens;
    let mut last = Millis::ZERO;
    let mut gaps = Vec::with_capacity(progress.len());

    for solved in progress {
        gaps.push(Gap {
            at: last,
            lasted: solved.at.since(last),
            grid,
        });
        grid.set(solved.cell, Some(solved.digit));
        last = solved.at;
    }
    gaps
}
