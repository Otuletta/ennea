use serde::Serialize;
use sudoku_solver::Technique;

use super::{Contest, Mode, Solve, TeamId};
use crate::Millis;
use crate::insight::{Stall, hardest_step_needed, stalls};

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct TeamRecap {
    pub team: TeamId,
    pub solves: Vec<Solve>,
    pub stalls: Vec<Stall>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TurningPoint {
    pub at: Millis,
    pub winner: TeamId,
    pub runner_up: TeamId,
    pub decisive: Solve,
    pub runner_up_needed: Option<Technique>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Recap {
    pub teams: Vec<TeamRecap>,
    pub turning_point: Option<TurningPoint>,
}

impl Recap {
    pub fn of(contest: &Contest) -> Self {
        let teams = contest
            .sides()
            .map(|(team, side)| TeamRecap {
                team,
                solves: side.solves.clone(),
                stalls: if contest.mode().shares_one_board() {
                    Vec::new()
                } else {
                    stalls(contest.puzzle().givens(), &side.progress())
                },
            })
            .collect();

        Self {
            teams,
            turning_point: turning_point(contest),
        }
    }
}

fn turning_point(contest: &Contest) -> Option<TurningPoint> {
    if contest.mode() == Mode::Lines {
        return None;
    }
    let standings = contest.standings();
    let [first, second, ..] = standings[..] else {
        return None;
    };
    let (winner, runner_up) = (contest.solves(first.team), contest.solves(second.team));
    let is_ahead = |at| tally_before(contest, winner, at) > tally_before(contest, runner_up, at);
    if !is_ahead(Millis(u64::MAX)) {
        return None;
    }
    let decisive = *winner.iter().rev().find(|solve| !is_ahead(solve.at))?;

    Some(TurningPoint {
        at: decisive.at,
        winner: first.team,
        runner_up: second.team,
        decisive,
        runner_up_needed: technique_needed(contest, runner_up, decisive.at),
    })
}

fn tally_before(contest: &Contest, solves: &[Solve], at: Millis) -> u32 {
    if contest.mode().is_decided_by_points() {
        let earlier = solves.iter().filter(|solve| solve.at < at);
        return earlier
            .filter_map(|solve| solve.award)
            .map(|award| award.total())
            .sum();
    }
    solves.iter().filter(|solve| solve.stood_before(at)).count() as u32
}

fn technique_needed(contest: &Contest, solves: &[Solve], at: Millis) -> Option<Technique> {
    if contest.mode().shares_one_board() {
        return None;
    }
    let mut grid = *contest.puzzle().givens();
    for solve in solves.iter().filter(|solve| solve.stood_before(at)) {
        grid.set(solve.cell, Some(solve.digit));
    }
    hardest_step_needed(&grid).map(|step| step.technique)
}
