use std::cmp::Reverse;
use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit};
use sudoku_puzzles::Puzzle;
use sudoku_solver::{Level, Technique, bottleneck};

use super::{Mode, PlayerId, Rejection, TeamId};
use crate::board::{Board, Edit, Square};
use crate::{Millis, insight::Progress};

const FREEZE_PER_MISTAKE: Millis = Millis::from_secs(5);
const LONGEST_FREEZE: Millis = Millis::from_secs(30);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Award {
    pub points: u32,
    pub technique: Technique,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Solve {
    pub at: Millis,
    pub player: PlayerId,
    pub cell: Cell,
    pub digit: Digit,
    pub award: Option<Award>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct Standing {
    pub place: usize,
    pub team: TeamId,
    pub solved: usize,
    pub points: u32,
    pub mistakes: u32,
    pub forfeited: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct Side {
    pub board: Board,
    pub solves: Vec<Solve>,
    pub mistakes: u32,
    pub forfeited: bool,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
struct Penalty {
    mistakes: u32,
    frozen_until: Millis,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Contest {
    mode: Mode,
    puzzle: Puzzle,
    starts_at: Millis,
    sides: BTreeMap<TeamId, Side>,
    penalties: BTreeMap<PlayerId, Penalty>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Attempt {
    Solved(Solve),
    Mistaken { frozen_until: Millis },
}

impl Side {
    pub fn points(&self) -> u32 {
        self.solves
            .iter()
            .filter_map(|solve| solve.award)
            .map(|award| award.points)
            .sum()
    }

    pub fn solved_cells(&self) -> CellSet {
        self.solves.iter().map(|solve| solve.cell).collect()
    }

    pub fn progress(&self) -> Vec<Progress> {
        self.solves.iter().map(Progress::from).collect()
    }
}

impl From<&Solve> for Progress {
    fn from(solve: &Solve) -> Self {
        Self {
            at: solve.at,
            cell: solve.cell,
            digit: solve.digit,
        }
    }
}

impl Contest {
    pub(super) fn new(
        mode: Mode,
        puzzle: Puzzle,
        teams: impl IntoIterator<Item = TeamId>,
        starts_at: Millis,
    ) -> Self {
        let side = Side {
            board: Board::new(puzzle.givens()),
            solves: Vec::new(),
            mistakes: 0,
            forfeited: false,
        };
        Self {
            mode,
            puzzle,
            starts_at,
            sides: teams.into_iter().map(|team| (team, side.clone())).collect(),
            penalties: BTreeMap::new(),
        }
    }

    pub fn mode(&self) -> Mode {
        self.mode
    }

    pub fn puzzle(&self) -> &Puzzle {
        &self.puzzle
    }

    pub fn starts_at(&self) -> Millis {
        self.starts_at
    }

    pub fn board(&self, team: TeamId) -> Option<&Board> {
        self.sides.get(&team).map(|side| &side.board)
    }

    pub fn solves(&self, team: TeamId) -> &[Solve] {
        self.sides
            .get(&team)
            .map_or(&[], |side| side.solves.as_slice())
    }

    pub fn frozen_until(&self, player: PlayerId) -> Option<Millis> {
        self.penalties
            .get(&player)
            .map(|penalty| penalty.frozen_until)
    }

    pub(super) fn sides(&self) -> impl Iterator<Item = (TeamId, &Side)> {
        self.sides.iter().map(|(&team, side)| (team, side))
    }

    pub(super) fn attempt(
        &mut self,
        team: TeamId,
        player: PlayerId,
        cell: Cell,
        digit: Digit,
        now: Millis,
    ) -> Result<Attempt, Rejection> {
        let side = self.sides.get(&team).ok_or(Rejection::UnknownTeam)?;
        if now < self.starts_at {
            return Err(Rejection::TooEarly);
        }
        if let Some(until) = self.frozen_until(player).filter(|&until| now < until) {
            return Err(Rejection::Frozen { until });
        }
        if side.board.digit(cell).is_some() {
            return Err(Rejection::CellTaken);
        }

        if self.puzzle.is_correct(cell, digit) {
            let solve = Solve {
                at: now.since(self.starts_at),
                player,
                cell,
                digit,
                award: self.award_for(team, cell),
            };
            self.settle(team, solve);
            Ok(Attempt::Solved(solve))
        } else {
            let frozen_until = self.penalize(team, player, now);
            Ok(Attempt::Mistaken { frozen_until })
        }
    }

    pub(super) fn toggle_notes(
        &mut self,
        team: TeamId,
        cells: CellSet,
        digit: Digit,
    ) -> Result<Vec<Edit>, Rejection> {
        let side = self.sides.get_mut(&team).ok_or(Rejection::UnknownTeam)?;
        let edits = side.board.toggle_notes(cells, digit);
        if edits.is_empty() {
            Err(Rejection::NothingToChange)
        } else {
            Ok(edits)
        }
    }

    pub(super) fn forfeit(&mut self, team: TeamId) {
        if let Some(side) = self.sides.get_mut(&team) {
            side.forfeited = true;
        }
    }

    pub fn is_over(&self) -> bool {
        let standing = self.sides.values().filter(|side| !side.forfeited).count();
        let survivors_needed = if self.mode.needs_rivals() { 2 } else { 1 };
        standing < survivors_needed || self.sides.values().any(|side| side.board.is_filled())
    }

    pub fn standings(&self) -> Vec<Standing> {
        let merit = |standing: &Standing| {
            (
                standing.forfeited,
                Reverse(standing.points),
                Reverse(standing.solved),
                standing.mistakes,
            )
        };
        let mut standings: Vec<_> = self
            .sides()
            .map(|(team, side)| Standing {
                place: 1,
                team,
                solved: side.solves.len(),
                points: side.points(),
                mistakes: side.mistakes,
                forfeited: side.forfeited,
            })
            .collect();
        standings.sort_by_key(merit);

        for index in 1..standings.len() {
            let is_tied = merit(&standings[index]) == merit(&standings[index - 1]);
            standings[index].place = if is_tied {
                standings[index - 1].place
            } else {
                index + 1
            };
        }
        standings
    }

    fn award_for(&self, team: TeamId, cell: Cell) -> Option<Award> {
        if self.mode != Mode::Conquest {
            return None;
        }
        let technique = bottleneck(&self.board(team)?.grid(), cell)?;
        Some(Award {
            points: points_for(technique.level()),
            technique,
        })
    }

    fn settle(&mut self, team: TeamId, solve: Solve) {
        let shares_one_board = self.mode.shares_one_board();
        for (&owner, side) in &mut self.sides {
            if owner == team {
                side.solves.push(solve);
            }
            if owner == team || shares_one_board {
                side.board.set(solve.cell, Square::Filled(solve.digit));
                side.board.tidy_notes(solve.cell, solve.digit);
            }
        }
    }

    fn penalize(&mut self, team: TeamId, player: PlayerId, now: Millis) -> Millis {
        if let Some(side) = self.sides.get_mut(&team) {
            side.mistakes += 1;
        }
        let penalty = self.penalties.entry(player).or_default();
        penalty.mistakes += 1;
        let freeze = Millis(FREEZE_PER_MISTAKE.0 * u64::from(penalty.mistakes));
        penalty.frozen_until = now + freeze.min(LONGEST_FREEZE);
        penalty.frozen_until
    }
}

const fn points_for(level: Level) -> u32 {
    match level {
        Level::Beginner => 10,
        Level::Easy => 15,
        Level::Medium => 30,
        Level::Hard => 60,
        Level::Expert => 100,
        Level::Master => 150,
    }
}
