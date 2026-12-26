mod boosts;
mod golden;
mod hazards;
mod powers;
mod side;

use std::cmp::Reverse;
use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit};
use sudoku_puzzles::Puzzle;

use super::powers::{Boost, Powers};
use super::rules::{BLOCKS, SPRINT, blocks_of, has_line, rope_for, time_between_cuts};
use super::{Audience, CellNotes, Event, Message, Mode, PlayerId, Rejection, TeamId};
use crate::board::{Board, Edit, Square};
use crate::recording::pace_of;
use crate::solo::Rules;
use crate::{Award, Millis, Recording, Score};

use side::Side;

pub use side::Solve;

const FREEZE_PER_MISTAKE: Millis = Millis::from_secs(5);
const LONGEST_FREEZE: Millis = Millis::from_secs(30);

type Outcome = Result<Vec<Message>, Rejection>;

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

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
struct Penalty {
    #[serde(alias = "mistakes")]
    freezes: u32,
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
    #[serde(default)]
    ends_at: Option<Millis>,
    #[serde(default)]
    is_time_up: bool,
    #[serde(default)]
    powers: Option<Powers>,
}

impl Contest {
    pub(super) fn new(
        mode: Mode,
        puzzle: Puzzle,
        players: &BTreeMap<PlayerId, TeamId>,
        starts_at: Millis,
    ) -> Self {
        let teams: BTreeSet<_> = players.values().copied().collect();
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
            ends_at: (mode == Mode::Sprint).then_some(starts_at + SPRINT),
            is_time_up: false,
            puzzle,
            starts_at,
            sides: teams.into_iter().map(|team| (team, side.clone())).collect(),
            penalties: BTreeMap::new(),
            powers: None,
        }
    }

    pub(super) fn with_powers(mut self, players: &BTreeMap<PlayerId, TeamId>, seed: u64) -> Self {
        self.powers = Some(Powers::deal(self.mode, players, seed, self.starts_at));
        self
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

    pub fn ends_at(&self) -> Option<Millis> {
        self.ends_at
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
    ) -> Outcome {
        let side = self.require_playing(team, now)?;
        let is_taken = side.board.digit(cell).is_some();
        if let Some(until) = self.frozen_until(player).filter(|&until| now < until) {
            return Err(Rejection::Frozen { until });
        }
        if let Some(until) = self.locked_until(player, cell, now) {
            return Err(Rejection::Locked { until });
        }
        if is_taken {
            return Err(Rejection::CellTaken);
        }
        if !self.puzzle.is_correct(cell, digit) {
            return Ok(self.punish(team, player, now));
        }

        let award = self.reward(team, player, cell, now);
        let mut messages = self.solve(team, player, cell, digit, award, None, now);
        messages.extend(self.encourage(team, player, cell, now));
        Ok(messages)
    }

    fn require_playing(&self, team: TeamId, now: Millis) -> Result<&Side, Rejection> {
        let side = self.sides.get(&team).ok_or(Rejection::UnknownTeam)?;
        if !side.is_playing() {
            return Err(Rejection::Eliminated);
        }
        if now < self.starts_at {
            return Err(Rejection::TooEarly);
        }
        if self.ends_at.is_some_and(|end| end <= now) {
            return Err(Rejection::TooLate);
        }
        Ok(side)
    }

    pub(super) fn toggle_notes(
        &mut self,
        team: TeamId,
        player: PlayerId,
        cells: CellSet,
        digit: Digit,
    ) -> Outcome {
        self.change_notes(team, player, |board| board.toggle_notes(cells, digit))
    }

    pub(super) fn fill_notes(&mut self, team: TeamId, player: PlayerId) -> Outcome {
        self.change_notes(team, player, |board| board.fill_notes(&board.grid()))
    }

    fn change_notes(
        &mut self,
        team: TeamId,
        player: PlayerId,
        change: impl FnOnce(&mut Board) -> Vec<Edit>,
    ) -> Outcome {
        let side = self.sides.get_mut(&team).ok_or(Rejection::UnknownTeam)?;
        if !side.is_playing() {
            return Err(Rejection::Eliminated);
        }
        let changes: Vec<_> = change(&mut side.board)
            .into_iter()
            .map(|edit| CellNotes {
                cell: edit.cell,
                notes: edit.after.notes(),
            })
            .collect();
        if changes.is_empty() {
            return Err(Rejection::NothingToChange);
        }
        Ok(vec![Message {
            to: Audience::Team(team),
            event: Event::NotesChanged { player, changes },
        }])
    }

    pub(super) fn forfeit(&mut self, team: TeamId) {
        if let Some(side) = self.sides.get_mut(&team) {
            side.forfeited = true;
        }
    }

    pub(super) fn next_due(&self) -> Option<Millis> {
        [self.ends_at, self.next_cut, self.next_power_due()]
            .into_iter()
            .flatten()
            .min()
    }

    pub(super) fn advance(&mut self, now: Millis) -> Vec<Message> {
        let mut messages = Vec::new();
        while let Some(due) = self.next_due().filter(|&due| due <= now && !self.is_over()) {
            if self.ends_at == Some(due) {
                self.is_time_up = true;
            } else if self.next_cut == Some(due) {
                messages.push(self.cut(due));
            } else {
                messages.extend(self.advance_powers(due));
            }
        }
        messages
    }

    fn cut(&mut self, at: Millis) -> Message {
        let teams = self.last_teams();
        for team in &teams {
            if let Some(side) = self.sides.get_mut(team) {
                side.eliminated_at = Some(at);
            }
        }
        let next_cut = Some(at + time_between_cuts(self.puzzle.level()));
        self.next_cut = next_cut;
        Message::to_everyone(Event::TeamsCut { teams, next_cut })
    }

    pub fn is_over(&self) -> bool {
        let playing = self.sides.values().filter(|side| side.is_playing()).count();
        let survivors_needed = if self.mode.needs_rivals() { 2 } else { 1 };
        playing < survivors_needed || self.is_time_up || self.is_decided()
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

    pub(super) fn recording(&self) -> Option<Recording> {
        let is_plain = self.powers.is_none();
        let side = self.sides.values().find(|side| side.board.is_filled())?;
        is_plain.then(|| Recording {
            puzzle: self.puzzle.clone(),
            rules: Rules {
                mistake_limit: None,
                hint_limit: Some(0),
                ..Rules::default()
            },
            elapsed: side.solves.last().map_or(Millis::ZERO, |solve| solve.at),
            points: side.score.total(),
            mistakes: side.mistakes,
            hints: 0,
            is_won: true,
            pace: pace_of(&side.progress()),
        })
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
                Reverse(side.standing().count()),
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
                solved: side.standing().count(),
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
            let last_solve = side
                .standing()
                .last()
                .map_or(Millis::ZERO, |solve| solve.at);
            (
                side.standing().count(),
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

    #[expect(clippy::too_many_arguments, reason = "a solve is all of this")]
    fn solve(
        &mut self,
        team: TeamId,
        player: PlayerId,
        cell: Cell,
        digit: Digit,
        award: Option<Award>,
        by: Option<Boost>,
        now: Millis,
    ) -> Vec<Message> {
        let is_public = self.mode.shares_one_board();
        for (&owner, side) in &mut self.sides {
            if owner == team {
                side.solves.push(Solve {
                    at: now.since(self.starts_at),
                    player,
                    cell,
                    digit,
                    award,
                    lost_at: None,
                });
            }
            if owner == team || is_public {
                side.board.set(cell, Square::Filled(digit));
                side.board.tidy_notes(cell, digit);
            }
        }

        let solved = |digit| Event::CellSolved {
            player,
            team,
            cell,
            digit,
            award,
            by,
        };
        let mut messages = vec![
            Message {
                to: Audience::Team(team),
                event: solved(Some(digit)),
            },
            Message {
                to: Audience::Rivals(team),
                event: solved(is_public.then_some(digit)),
            },
        ];
        messages.extend(self.take_block(team, cell));
        messages.extend(self.forget_cell(team, player, cell, now));
        messages
    }

    fn take_block(&mut self, solver: TeamId, cell: Cell) -> Option<Message> {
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
        Some(Message::to_everyone(Event::BlockTaken { team, block }))
    }

    fn reward(&mut self, team: TeamId, player: PlayerId, cell: Cell, now: Millis) -> Option<Award> {
        if self.has_paid(team, cell) || self.is_in_debt(player) {
            return None;
        }
        let multiplier = if self.has_fever(player, now) { 2 } else { 1 };
        let side = self.sides.get_mut(&team)?;
        let award = Award::for_solving(&side.board.grid(), cell)?;
        side.score.earn(Award {
            multiplier,
            ..award
        })
    }

    fn has_paid(&self, team: TeamId, cell: Cell) -> bool {
        self.sides()
            .filter(|&(owner, _)| owner == team || self.mode.shares_one_board())
            .any(|(_, side)| side.solves.iter().any(|solve| solve.cell == cell))
    }

    fn freeze(&mut self, player: PlayerId, times: u64, now: Millis) -> Millis {
        let penalty = self.penalties.entry(player).or_default();
        penalty.freezes += 1;
        let freeze = Millis(FREEZE_PER_MISTAKE.0 * u64::from(penalty.freezes) * times);
        penalty.frozen_until = now + freeze.min(LONGEST_FREEZE);
        penalty.frozen_until
    }
}
