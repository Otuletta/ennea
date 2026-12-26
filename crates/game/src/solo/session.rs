use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit, Grid, House};
use sudoku_puzzles::Puzzle;
use sudoku_solver::CandidateSet;
use thiserror::Error;

use super::clock::Clock;
use super::hint::mistakes;
use super::history::{History, touched};
use super::{Action, Event, Feedback, Hint, Rejection, Review, Rules};
use crate::board::{Board, Edit, Square};
use crate::{Award, Millis, Score, insight::Progress};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Status {
    Playing,
    Paused,
    Won,
    Lost,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct JournalEntry {
    pub at: Millis,
    pub action: Action,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavedSession {
    pub puzzle: Puzzle,
    pub rules: Rules,
    pub started_at: Millis,
    pub journal: Vec<JournalEntry>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
#[error("saved move {index} is not playable: {rejection}")]
pub struct RestoreError {
    pub index: usize,
    pub rejection: Rejection,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Session {
    puzzle: Puzzle,
    rules: Rules,
    started_at: Millis,
    journal: Vec<JournalEntry>,
    board: Board,
    history: History,
    clock: Clock,
    status: Status,
    mistakes: u32,
    hints: u32,
    pending_hint: Option<Hint>,
    progress: Vec<Progress>,
    score: Score,
}

type Outcome = Result<Vec<Event>, Rejection>;

impl Session {
    pub fn start(puzzle: Puzzle, rules: Rules, now: Millis) -> Self {
        Self {
            board: Board::new(puzzle.givens()),
            puzzle,
            rules,
            started_at: now,
            journal: Vec::new(),
            history: History::default(),
            clock: Clock::started(now),
            status: Status::Playing,
            mistakes: 0,
            hints: 0,
            pending_hint: None,
            progress: Vec::new(),
            score: Score::default(),
        }
    }

    pub fn practice(puzzle: Puzzle, notes: &CandidateSet, now: Millis) -> Self {
        let rules = Rules {
            mistake_limit: None,
            hint_limit: None,
            ..Rules::default()
        };
        Self {
            board: Board::with_notes(puzzle.givens(), notes),
            ..Self::start(puzzle, rules, now)
        }
    }

    pub fn restore(saved: SavedSession) -> Result<Self, RestoreError> {
        let mut session = Self::start(saved.puzzle, saved.rules, saved.started_at);
        for (index, entry) in saved.journal.into_iter().enumerate() {
            session
                .apply(entry.action, entry.at)
                .map_err(|rejection| RestoreError { index, rejection })?;
        }
        if session.status == Status::Playing {
            let last_seen = session.last_seen();
            session.pause(last_seen);
            session.record(Action::Pause, last_seen);
        }
        Ok(session)
    }

    pub fn save(&self) -> SavedSession {
        SavedSession {
            puzzle: self.puzzle.clone(),
            rules: self.rules,
            started_at: self.started_at,
            journal: self.journal.clone(),
        }
    }

    pub fn apply(&mut self, action: Action, now: Millis) -> Outcome {
        let now = now.max(self.last_seen());
        self.check_allowed(action)?;
        let action = self.resolve(action)?;

        let events = match action {
            Action::Place { cell, digit } => self.place(cell, digit, now)?,
            Action::Erase { cells } => self.erase(cells)?,
            Action::ToggleNotes { cells, digit } => self.toggle_notes(cells, digit)?,
            Action::RuleOut { candidates } => self.rule_out(candidates)?,
            Action::FillNotes => self.fill_notes()?,
            Action::Undo => self.undo()?,
            Action::Redo => self.redo(now)?,
            Action::RequestHint => self.request_hint()?,
            Action::FollowHint => return Err(Rejection::NoPendingHint),
            Action::Pause => self.pause(now),
            Action::Resume => self.resume(now),
        };
        self.record(action, now);
        Ok(events)
    }

    pub fn puzzle(&self) -> &Puzzle {
        &self.puzzle
    }

    pub fn rules(&self) -> &Rules {
        &self.rules
    }

    pub fn board(&self) -> &Board {
        &self.board
    }

    pub fn status(&self) -> Status {
        self.status
    }

    pub fn mistakes(&self) -> u32 {
        self.mistakes
    }

    pub fn hints(&self) -> u32 {
        self.hints
    }

    pub fn score(&self) -> Score {
        if self.is_silent() {
            Score::default()
        } else {
            self.score
        }
    }

    pub fn can_undo(&self) -> bool {
        self.history.can_undo()
    }

    pub fn can_redo(&self) -> bool {
        self.history.can_redo()
    }

    pub fn elapsed(&self, now: Millis) -> Millis {
        self.clock.elapsed(now)
    }

    pub fn visible_mistakes(&self) -> CellSet {
        match self.rules.feedback {
            Feedback::Instant => mistakes(&self.puzzle, &self.board),
            Feedback::WhenFilled => self.board.grid().conflicts(),
        }
    }

    pub fn review(&self) -> Review {
        Review::of(self)
    }

    pub(crate) fn progress(&self) -> &[Progress] {
        &self.progress
    }

    pub(crate) fn last_seen(&self) -> Millis {
        self.journal
            .last()
            .map_or(self.started_at, |entry| entry.at)
    }

    fn check_allowed(&self, action: Action) -> Result<(), Rejection> {
        match (self.status, action) {
            (Status::Won | Status::Lost, _) => Err(Rejection::GameOver),
            (Status::Playing, Action::Resume) => Err(Rejection::AlreadyRunning),
            (Status::Playing, _) | (Status::Paused, Action::Resume) => Ok(()),
            (Status::Paused, _) => Err(Rejection::Paused),
        }
    }

    fn resolve(&self, action: Action) -> Result<Action, Rejection> {
        match (action, &self.pending_hint) {
            (Action::FollowHint, None) => Err(Rejection::NoPendingHint),
            (Action::FollowHint, Some(hint)) => Ok(hint.action()),
            _ => Ok(action),
        }
    }

    fn record(&mut self, action: Action, at: Millis) {
        self.journal.push(JournalEntry { at, action });
    }

    fn place(&mut self, cell: Cell, digit: Digit, now: Millis) -> Outcome {
        if self.is_locked(cell) {
            return Err(Rejection::CellLocked);
        }
        if self.board.digit(cell) == Some(digit) {
            return Err(Rejection::NothingToChange);
        }

        let mut edits = vec![self.board.set(cell, Square::Filled(digit))];
        if self.rules.tidy_notes && !self.is_known_mistake(cell, digit) {
            edits.extend(self.board.tidy_notes(cell, digit));
        }
        self.commit(edits);
        if !self.puzzle.is_correct(cell, digit) {
            self.score.break_streak();
        }

        if self.is_known_mistake(cell, digit) {
            return Ok(self.punish_mistake(cell, digit, now));
        }
        let mut events = vec![Event::Placed { cell, digit }];
        events.extend(self.advance(CellSet::of(cell), now));
        Ok(events)
    }

    fn punish_mistake(&mut self, cell: Cell, digit: Digit, now: Millis) -> Vec<Event> {
        self.mistakes += 1;
        let mut events = vec![Event::MistakeMade { cell, digit }];
        if self
            .rules
            .mistake_limit
            .is_some_and(|limit| self.mistakes >= limit)
        {
            self.finish(Status::Lost, now);
            let elapsed = self.clock.elapsed(now);
            events.push(Event::Lost { elapsed });
        }
        events
    }

    fn advance(&mut self, changed: CellSet, now: Millis) -> Vec<Event> {
        let at = self.clock.elapsed(now);
        let mut awards = Vec::new();
        for cell in changed.iter() {
            if let Some(digit) = self.board.digit(cell)
                && self.puzzle.is_correct(cell, digit)
            {
                let award = self.reward(cell);
                awards.extend(award.map(|award| Event::Scored { cell, award }));
                self.progress.push(Progress {
                    at,
                    cell,
                    digit,
                    award,
                    lost_at: None,
                });
            }
        }

        let mut events = match self.rules.feedback {
            Feedback::Instant => [awards, self.completions(changed)].concat(),
            Feedback::WhenFilled => Vec::new(),
        };
        if self.board.is_filled() {
            if self.board.grid() == *self.puzzle.solution() {
                self.finish(Status::Won, now);
                self.score.reward_speed(self.puzzle.level(), at);
                events.push(Event::Won { elapsed: at });
            } else {
                events.push(Event::FilledWithMistakes);
            }
        }
        events
    }

    fn completions(&self, changed: CellSet) -> Vec<Event> {
        let solved = self.solved_grid().filled();
        let is_completed = |cells: CellSet| cells.is_subset(solved) && !cells.is_disjoint(changed);

        let houses = House::all()
            .filter(|house| is_completed(house.cells()))
            .map(|house| Event::HouseCompleted { house });
        let digits = Digit::all()
            .filter(|&digit| is_completed(self.puzzle.solution().cells_with(digit)))
            .map(|digit| Event::DigitCompleted { digit });
        houses.chain(digits).collect()
    }

    fn reward(&mut self, cell: Cell) -> Option<Award> {
        if self.progress.iter().any(|solved| solved.cell == cell) {
            return None;
        }
        let mut before = self.solved_grid();
        before.set(cell, None);
        self.score.earn(Award::for_solving(&before, cell)?)
    }

    fn known_grid(&self) -> Grid {
        match self.rules.feedback {
            Feedback::Instant => self.solved_grid(),
            Feedback::WhenFilled => self.board.grid(),
        }
    }

    fn solved_grid(&self) -> Grid {
        let mut grid = self.board.grid();
        for cell in mistakes(&self.puzzle, &self.board).iter() {
            grid.set(cell, None);
        }
        grid
    }

    fn erase(&mut self, cells: CellSet) -> Outcome {
        let changes = cells
            .iter()
            .filter(|&cell| !self.is_locked(cell))
            .map(|cell| (cell, Square::BLANK))
            .collect();
        let edits = self.board.set_all(changes);
        self.commit_changes(edits)
            .map(|cells| vec![Event::Erased { cells }])
    }

    fn toggle_notes(&mut self, cells: CellSet, digit: Digit) -> Outcome {
        let edits = self.board.toggle_notes(cells, digit);
        self.commit_notes(edits)
    }

    fn rule_out(&mut self, candidates: CandidateSet) -> Outcome {
        let known = self.known_grid();
        let changes = (candidates.cells() & self.board.open())
            .iter()
            .map(|cell| {
                let notes =
                    self.board.notes_or_candidates(cell, &known) - candidates.digits_at(cell);
                (cell, Square::Notes(notes))
            })
            .collect();
        let edits = self.board.set_all(changes);
        self.commit_notes(edits)
    }

    fn fill_notes(&mut self) -> Outcome {
        let edits = self.board.fill_notes(&self.known_grid());
        self.commit_notes(edits)
    }

    fn undo(&mut self) -> Outcome {
        let cells = self
            .history
            .undo(&mut self.board)
            .ok_or(Rejection::NothingToChange)?;
        self.pending_hint = None;
        Ok(vec![Event::Reverted { cells }])
    }

    fn redo(&mut self, now: Millis) -> Outcome {
        let cells = self
            .history
            .redo(&mut self.board)
            .ok_or(Rejection::NothingToChange)?;
        self.pending_hint = None;

        let mut events = vec![Event::Reapplied { cells }];
        events.extend(self.advance(cells, now));
        Ok(events)
    }

    fn request_hint(&mut self) -> Outcome {
        if let Some(hint) = self.pending_hint.clone() {
            return Ok(vec![Event::HintGiven { hint }]);
        }
        if self
            .rules
            .hint_limit
            .is_some_and(|limit| self.hints >= limit)
        {
            return Err(Rejection::NoHintsLeft);
        }
        let hint = Hint::find(&self.puzzle, &self.board).ok_or(Rejection::NothingToChange)?;
        self.hints += 1;
        self.score.accept_help();
        self.pending_hint = Some(hint.clone());
        Ok(vec![Event::HintGiven { hint }])
    }

    fn pause(&mut self, now: Millis) -> Vec<Event> {
        self.clock.stop(now);
        self.status = Status::Paused;
        vec![Event::Paused]
    }

    fn resume(&mut self, now: Millis) -> Vec<Event> {
        self.clock.resume(now);
        self.status = Status::Playing;
        vec![Event::Resumed]
    }

    fn finish(&mut self, status: Status, now: Millis) {
        self.clock.stop(now);
        self.status = status;
    }

    fn commit(&mut self, edits: Vec<Edit>) -> CellSet {
        let cells = touched(&edits);
        self.history.record(edits);
        self.pending_hint = None;
        cells
    }

    fn commit_changes(&mut self, edits: Vec<Edit>) -> Result<CellSet, Rejection> {
        if edits.is_empty() {
            Err(Rejection::NothingToChange)
        } else {
            Ok(self.commit(edits))
        }
    }

    fn commit_notes(&mut self, edits: Vec<Edit>) -> Outcome {
        self.commit_changes(edits)
            .map(|cells| vec![Event::NotesChanged { cells }])
    }

    fn is_locked(&self, cell: Cell) -> bool {
        let is_settled = self.rules.feedback == Feedback::Instant
            && self
                .board
                .digit(cell)
                .is_some_and(|digit| self.puzzle.is_correct(cell, digit));
        self.board.is_given(cell) || is_settled
    }

    fn is_silent(&self) -> bool {
        self.rules.feedback == Feedback::WhenFilled
            && matches!(self.status, Status::Playing | Status::Paused)
    }

    fn is_known_mistake(&self, cell: Cell, digit: Digit) -> bool {
        self.rules.feedback == Feedback::Instant && !self.puzzle.is_correct(cell, digit)
    }
}
