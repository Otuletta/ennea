use std::cmp::Reverse;
use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit};
use sudoku_puzzles::Puzzle;

use super::rules::{BLOCKS, blocks_of, has_line, rope_for, time_between_cuts};
use super::{Mode, PlayerId, Rejection, TeamId};
use crate::board::{Board, Edit, Square};
use crate::{Award, Millis, Score, insight::Progress};

const FREEZE_PER_MISTAKE: Millis = Millis::from_secs(5);
const LONGEST_FREEZE: Millis = Millis::from_secs(30);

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
    pub bonus: u32,
    pub mistakes: u32,
    pub forfeited: bool,
    pub eliminated: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(super) struct Side {
    pub board: Board,
    pub score: Score,
    pub solves: Vec<Solve>,
    pub mistakes: u32,
    pub forfeited: bool,
    pub eliminated_at: Option<Millis>,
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
    blocks: Option<[Option<TeamId>; BLOCKS]>,
    next_cut: Option<Millis>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct BlockTaken {
    pub team: TeamId,
    pub block: u8,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Attempt {
    Solved {
        solve: Solve,
        taken: Option<BlockTaken>,
    },
    Mistaken {
        frozen_until: Millis,
    },
}

impl Side {
    pub fn is_playing(&self) -> bool {
        !self.forfeited && self.eliminated_at.is_none()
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
            award: solve.award,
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
        let teams: Vec<_> = teams.into_iter().collect();
        let sides_on_board = if mode.shares_one_board() {
            teams.len().max(1)
        } else {
            1
        };
        let side = Side {
            board: Board::new(puzzle.givens()),
            score: Score::on_a_board_for(sides_on_board),
            solves: Vec::new(),
            mistakes: 0,
            forfeited: false,
            eliminated_at: None,
        };
        let first_cut = || {
            let interval = time_between_cuts(puzzle.level());
            starts_at + interval + interval
        };
        Self {
            mode,
            blocks: (mode == Mode::Lines).then_some([None; BLOCKS]),
            next_cut: (mode == Mode::Survival).then(first_cut),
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

    pub fn rope(&self) -> Option<u32> {
        (self.mode == Mode::Duel).then(|| rope_for(self.puzzle.level()))
    }

    pub fn blocks(&self) -> Option<&[Option<TeamId>; BLOCKS]> {
        self.blocks.as_ref()
    }

    pub fn next_cut(&self) -> Option<Millis> {
        self.next_cut
    }

    pub fn score(&self, team: TeamId) -> Option<Score> {
        self.sides.get(&team).map(|side| side.score)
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
        if !side.is_playing() {
            return Err(Rejection::Eliminated);
        }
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
                award: self.reward(team, cell),
            };
            self.settle(team, solve);
            let taken = self.take_block(team, cell);
            Ok(Attempt::Solved { solve, taken })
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
        self.change_notes(team, |board| board.toggle_notes(cells, digit))
    }

    pub(super) fn fill_notes(&mut self, team: TeamId) -> Result<Vec<Edit>, Rejection> {
        self.change_notes(team, |board| board.fill_notes(&board.grid()))
    }

    fn change_notes(
        &mut self,
        team: TeamId,
        change: impl FnOnce(&mut Board) -> Vec<Edit>,
    ) -> Result<Vec<Edit>, Rejection> {
        let side = self.sides.get_mut(&team).ok_or(Rejection::UnknownTeam)?;
        if !side.is_playing() {
            return Err(Rejection::Eliminated);
        }
        let edits = change(&mut side.board);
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

    pub(super) fn cut(&mut self, now: Millis) -> Vec<TeamId> {
        let mut fallen = Vec::new();
        while let Some(cut) = self.next_cut.filter(|&cut| cut <= now && !self.is_over()) {
            for team in self.last_teams() {
                if let Some(side) = self.sides.get_mut(&team) {
                    side.eliminated_at = Some(cut);
                    fallen.push(team);
                }
            }
            self.next_cut = Some(cut + time_between_cuts(self.puzzle.level()));
        }
        fallen
    }

    pub fn is_over(&self) -> bool {
        let playing = self.sides.values().filter(|side| side.is_playing()).count();
        let survivors_needed = if self.mode.needs_rivals() { 2 } else { 1 };
        playing < survivors_needed || self.is_decided()
    }

    pub(super) fn conclude(&mut self, now: Millis) -> Vec<Standing> {
        let standings = self.standings();
        let is_tied = standings.get(1).is_some_and(|second| second.place == 1);
        let was_fought =
            self.is_decided() || self.sides.values().any(|side| side.eliminated_at.is_some());
        if is_tied || !was_fought {
            return standings;
        }
        if let Some(side) = self.sides.get_mut(&standings[0].team) {
            let elapsed = now.since(self.starts_at);
            side.score.reward_speed(self.puzzle.level(), elapsed);
        }
        self.standings()
    }

    pub fn standings(&self) -> Vec<Standing> {
        let mut sides: Vec<_> = self.sides().collect();
        let merit = |&(team, side): &(TeamId, &Side)| {
            (
                side.forfeited,
                Reverse(side.eliminated_at.map_or(u64::MAX, |at| at.0)),
                Reverse(side.board.is_filled()),
                Reverse(self.has_line(team)),
                Reverse(self.tally(team)),
                Reverse(side.solves.len()),
                side.mistakes,
                Reverse(side.score.digits()),
            )
        };
        sides.sort_by_key(merit);

        let mut standings: Vec<Standing> = Vec::with_capacity(sides.len());
        for (index, &(team, side)) in sides.iter().enumerate() {
            let tied = index
                .checked_sub(1)
                .filter(|&above| merit(&sides[above]) == merit(&sides[index]));
            standings.push(Standing {
                place: tied.map_or(index + 1, |above| standings[above].place),
                team,
                solved: side.solves.len(),
                points: side.score.total(),
                bonus: side.score.time(),
                mistakes: side.mistakes,
                forfeited: side.forfeited,
                eliminated: side.eliminated_at.is_some(),
            });
        }
        standings
    }

    fn is_decided(&self) -> bool {
        self.sides.values().any(|side| side.board.is_filled())
            || self.is_rope_won()
            || self.sides.keys().any(|&team| self.has_line(team))
    }

    fn tally(&self, team: TeamId) -> u32 {
        if self.mode.is_decided_by_points() {
            return self.score(team).map_or(0, |score| score.digits());
        }
        self.blocks.map_or(0, |owners| blocks_of(&owners, team))
    }

    fn is_rope_won(&self) -> bool {
        let Some(rope) = self.rope() else {
            return false;
        };
        let points = || self.sides.values().map(|side| side.score.digits());
        let lead = points().max().unwrap_or(0) - points().min().unwrap_or(0);
        lead >= rope
    }

    fn has_line(&self, team: TeamId) -> bool {
        self.blocks
            .as_ref()
            .is_some_and(|owners| has_line(owners, team))
    }

    fn last_teams(&self) -> Vec<TeamId> {
        let pace = |side: &Side| {
            let last_solve = side.solves.last().map_or(Millis::ZERO, |solve| solve.at);
            (
                side.solves.len(),
                Reverse(side.mistakes),
                Reverse(last_solve),
            )
        };
        let playing = || self.sides().filter(|(_, side)| side.is_playing());
        let Some(slowest) = playing().map(|(_, side)| pace(side)).min() else {
            return Vec::new();
        };
        let last: Vec<_> = playing()
            .filter(|(_, side)| pace(side) == slowest)
            .map(|(team, _)| team)
            .collect();
        if last.len() == playing().count() {
            Vec::new()
        } else {
            last
        }
    }

    fn take_block(&mut self, solver: TeamId, cell: Cell) -> Option<BlockTaken> {
        let [_, _, house] = cell.houses();
        if !self.board(solver)?.open().is_disjoint(house.cells()) {
            return None;
        }
        let solved_here = |side: &Side| (side.solved_cells() & house.cells()).len();
        let (&team, _) = self
            .sides
            .iter()
            .filter(|(_, side)| side.is_playing())
            .max_by_key(|&(&team, side)| (solved_here(side), team == solver))?;
        let block = house.index();
        self.blocks.as_mut()?[usize::from(block)] = Some(team);
        Some(BlockTaken { team, block })
    }

    fn reward(&mut self, team: TeamId, cell: Cell) -> Option<Award> {
        let side = self.sides.get_mut(&team)?;
        side.score
            .earn(Award::for_solving(&side.board.grid(), cell)?)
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
            side.score.break_streak();
        }
        let penalty = self.penalties.entry(player).or_default();
        penalty.mistakes += 1;
        let freeze = Millis(FREEZE_PER_MISTAKE.0 * u64::from(penalty.mistakes));
        penalty.frozen_until = now + freeze.min(LONGEST_FREEZE);
        penalty.frozen_until
    }
}
