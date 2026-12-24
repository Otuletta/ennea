use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit};
use sudoku_puzzles::catalog;

use super::contest::Attempt;
use super::view::{ContestView, RoomView, Roster, StageView};
use super::{
    Audience, CellNotes, Command, Contest, Event, Message, Mode, Player, PlayerId, PlayerName,
    Presence, Recap, Rejection, Settings, TeamId, Update,
};
use crate::Millis;

const COUNTDOWN: Millis = Millis::from_secs(3);

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", tag = "type", content = "contest")]
enum Stage {
    Lobby,
    Playing(Box<Contest>),
    Finished(Box<Contest>),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Room {
    settings: Settings,
    seed: u64,
    round: u64,
    version: u64,
    host: Option<PlayerId>,
    players: BTreeMap<PlayerId, Player>,
    stage: Stage,
}

type Outcome = Result<Vec<Message>, Rejection>;

impl Room {
    pub const CAPACITY: u8 = 16;

    pub fn new(settings: Settings, seed: u64) -> Self {
        Self {
            settings,
            seed,
            round: 0,
            version: 0,
            host: None,
            players: BTreeMap::new(),
            stage: Stage::Lobby,
        }
    }

    pub fn join(&mut self, id: PlayerId, name: PlayerName) -> Result<Update, Rejection> {
        let is_member = self
            .players
            .get(&id)
            .is_some_and(|player| player.presence != Presence::Gone);
        if !is_member {
            self.admit(id, name)?;
        }
        self.set_presence(id, Presence::Online)
    }

    pub fn disconnect(&mut self, id: PlayerId) -> Result<Update, Rejection> {
        self.member(id)?;
        self.set_presence(id, Presence::Offline)
    }

    pub fn handle(
        &mut self,
        id: PlayerId,
        command: Command,
        now: Millis,
    ) -> Result<Update, Rejection> {
        self.member(id)?;
        let messages = match command {
            Command::Configure { settings } => self.configure(id, settings)?,
            Command::SwitchTeam { team } => self.switch_team(id, team)?,
            Command::SetReady { ready } => self.set_ready(id, ready)?,
            Command::Start => self.start(id, now)?,
            Command::Place { cell, digit } => self.place(id, cell, digit, now)?,
            Command::ToggleNotes { cells, digit } => self.toggle_notes(id, cells, digit)?,
            Command::Aim { cell } => self.show_team(id, Event::Aimed { player: id, cell })?,
            Command::Ping { cell } => self.show_team(id, Event::Pinged { player: id, cell })?,
            Command::BackToLobby => self.back_to_lobby(id)?,
            Command::Leave => self.leave(id),
        };
        Ok(self.publish(messages))
    }

    pub fn version(&self) -> u64 {
        self.version
    }

    pub fn is_deserted(&self) -> bool {
        self.players
            .values()
            .all(|player| player.presence == Presence::Gone)
    }

    pub fn roster(&self) -> Roster {
        Roster {
            settings: self.settings,
            host: self.host,
            players: self.players.values().cloned().collect(),
        }
    }

    pub fn recipients(&self, audience: Audience) -> impl Iterator<Item = PlayerId> {
        self.players
            .values()
            .filter(|player| player.presence == Presence::Online)
            .filter(move |player| match audience {
                Audience::Everyone => true,
                Audience::Team(team) => player.team == team,
                Audience::Rivals(team) => player.team != team,
            })
            .map(|player| player.id)
    }

    pub fn view(&self, id: PlayerId) -> Result<RoomView, Rejection> {
        let viewer = self.member(id)?;
        let view = |contest| ContestView::new(contest, viewer).ok_or(Rejection::UnknownTeam);
        let stage = match &self.stage {
            Stage::Lobby => StageView::Lobby,
            Stage::Playing(contest) => StageView::Playing {
                contest: view(contest)?,
            },
            Stage::Finished(contest) => StageView::Finished {
                contest: view(contest)?,
                standings: contest.standings(),
            },
        };
        Ok(RoomView {
            version: self.version,
            roster: self.roster(),
            stage,
        })
    }

    pub fn recap(&self) -> Result<Recap, Rejection> {
        match &self.stage {
            Stage::Finished(contest) => Ok(Recap::of(contest)),
            Stage::Playing(_) => Err(Rejection::StillPlaying),
            Stage::Lobby => Err(Rejection::NotPlaying),
        }
    }

    fn admit(&mut self, id: PlayerId, name: PlayerName) -> Result<(), Rejection> {
        if self.stage != Stage::Lobby {
            return Err(Rejection::LobbyOnly);
        }
        if self.players.len() >= usize::from(Self::CAPACITY) {
            return Err(Rejection::RoomFull);
        }
        let player = Player {
            id,
            name,
            team: self.free_team(),
            ready: false,
            presence: Presence::Online,
        };
        self.players.insert(id, player);
        Ok(())
    }

    fn set_presence(&mut self, id: PlayerId, presence: Presence) -> Result<Update, Rejection> {
        self.member_mut(id)?.presence = presence;
        self.choose_host();
        let messages = vec![self.roster_changed()];
        Ok(self.publish(messages))
    }

    fn configure(&mut self, id: PlayerId, settings: Settings) -> Outcome {
        self.require_host(id)?;
        self.require_lobby()?;
        if settings == self.settings {
            return Err(Rejection::NothingToChange);
        }

        let mode_changed = settings.mode != self.settings.mode;
        self.settings = settings;
        for (player, team) in self.players.values_mut().zip(0..) {
            player.ready = false;
            if mode_changed {
                player.team = match settings.mode {
                    Mode::Coop => TeamId(0),
                    Mode::Race | Mode::Conquest => TeamId(team),
                };
            }
        }
        Ok(vec![self.roster_changed()])
    }

    fn switch_team(&mut self, id: PlayerId, team: TeamId) -> Outcome {
        self.require_lobby()?;
        if self.settings.mode == Mode::Coop || team.0 >= Self::CAPACITY {
            return Err(Rejection::UnknownTeam);
        }
        let player = self.member_mut(id)?;
        if player.team == team {
            return Err(Rejection::NothingToChange);
        }
        player.team = team;
        player.ready = false;
        Ok(vec![self.roster_changed()])
    }

    fn set_ready(&mut self, id: PlayerId, ready: bool) -> Outcome {
        self.require_lobby()?;
        let player = self.member_mut(id)?;
        if player.ready == ready {
            return Err(Rejection::NothingToChange);
        }
        player.ready = ready;
        Ok(vec![self.roster_changed()])
    }

    fn start(&mut self, id: PlayerId, now: Millis) -> Outcome {
        self.require_host(id)?;
        self.require_lobby()?;

        let everyone_is_ready = self
            .online()
            .all(|player| player.ready || self.host == Some(player.id));
        if !everyone_is_ready {
            return Err(Rejection::PlayersNotReady);
        }
        let teams: BTreeSet<_> = self.online().map(|player| player.team).collect();
        if self.settings.mode.needs_rivals() && teams.len() < 2 {
            return Err(Rejection::NeedsRivals);
        }

        self.players
            .retain(|_, player| player.presence == Presence::Online);
        let Settings { mode, level } = self.settings;
        let puzzle = catalog::pick(level, self.seed.wrapping_add(self.round));
        let starts_at = now + COUNTDOWN;
        let started = Event::Started {
            level,
            givens: *puzzle.givens(),
            starts_at,
        };
        self.round += 1;
        self.stage = Stage::Playing(Box::new(Contest::new(mode, puzzle, teams, starts_at)));

        Ok(vec![
            self.roster_changed(),
            Message {
                to: Audience::Everyone,
                event: started,
            },
        ])
    }

    fn place(&mut self, id: PlayerId, cell: Cell, digit: Digit, now: Millis) -> Outcome {
        let team = self.member(id)?.team;
        let contest = self.contest_mut()?;
        let is_public = contest.mode().shares_one_board();

        let mut messages = match contest.attempt(team, id, cell, digit, now)? {
            Attempt::Mistaken { frozen_until } => vec![Message {
                to: Audience::Everyone,
                event: Event::MistakeMade {
                    player: id,
                    frozen_until,
                },
            }],
            Attempt::Solved(solve) => {
                let solved = |digit| Event::CellSolved {
                    player: id,
                    team,
                    cell,
                    digit,
                    award: solve.award,
                };
                vec![
                    Message {
                        to: Audience::Team(team),
                        event: solved(Some(digit)),
                    },
                    Message {
                        to: Audience::Rivals(team),
                        event: solved(is_public.then_some(digit)),
                    },
                ]
            }
        };
        messages.extend(self.finish_if_over());
        Ok(messages)
    }

    fn toggle_notes(&mut self, id: PlayerId, cells: CellSet, digit: Digit) -> Outcome {
        let team = self.member(id)?.team;
        let changes = self
            .contest_mut()?
            .toggle_notes(team, cells, digit)?
            .into_iter()
            .map(|edit| CellNotes {
                cell: edit.cell,
                notes: edit.after.notes(),
            })
            .collect();
        Ok(vec![Message {
            to: Audience::Team(team),
            event: Event::NotesChanged {
                player: id,
                changes,
            },
        }])
    }

    fn show_team(&mut self, id: PlayerId, event: Event) -> Outcome {
        let team = self.member(id)?.team;
        self.contest_mut()?;
        Ok(vec![Message {
            to: Audience::Team(team),
            event,
        }])
    }

    fn back_to_lobby(&mut self, id: PlayerId) -> Outcome {
        self.require_host(id)?;
        match self.stage {
            Stage::Lobby => return Err(Rejection::NothingToChange),
            Stage::Playing(_) => return Err(Rejection::StillPlaying),
            Stage::Finished(_) => self.stage = Stage::Lobby,
        }
        self.players
            .retain(|_, player| player.presence != Presence::Gone);
        for player in self.players.values_mut() {
            player.ready = false;
        }
        Ok(vec![self.roster_changed()])
    }

    fn leave(&mut self, id: PlayerId) -> Vec<Message> {
        if self.stage == Stage::Lobby {
            self.players.remove(&id);
        } else if let Some(player) = self.players.get_mut(&id) {
            player.presence = Presence::Gone;
            let team = player.team;
            self.forfeit_if_abandoned(team);
        }
        self.choose_host();

        let mut messages = vec![self.roster_changed()];
        messages.extend(self.finish_if_over());
        messages
    }

    fn forfeit_if_abandoned(&mut self, team: TeamId) {
        let is_abandoned = self
            .players
            .values()
            .filter(|player| player.team == team)
            .all(|player| player.presence == Presence::Gone);
        if is_abandoned && let Stage::Playing(contest) = &mut self.stage {
            contest.forfeit(team);
        }
    }

    fn finish_if_over(&mut self) -> Option<Message> {
        let Stage::Playing(contest) = &self.stage else {
            return None;
        };
        if !contest.is_over() {
            return None;
        }
        let standings = contest.standings();
        self.stage = Stage::Finished(contest.clone());
        Some(Message {
            to: Audience::Everyone,
            event: Event::Finished { standings },
        })
    }

    fn choose_host(&mut self) {
        let is_available = |id: PlayerId| {
            self.players
                .get(&id)
                .is_some_and(|player| player.presence == Presence::Online)
        };
        if !self.host.is_some_and(is_available) {
            let successor = self.online().map(|player| player.id).next();
            self.host = successor;
        }
    }

    fn free_team(&self) -> TeamId {
        let taken: BTreeSet<_> = self.players.values().map(|player| player.team).collect();
        match self.settings.mode {
            Mode::Coop => TeamId(0),
            Mode::Race | Mode::Conquest => (0..Self::CAPACITY)
                .map(TeamId)
                .find(|team| !taken.contains(team))
                .unwrap_or(TeamId(0)),
        }
    }

    fn roster_changed(&self) -> Message {
        Message {
            to: Audience::Everyone,
            event: Event::RosterChanged {
                roster: self.roster(),
            },
        }
    }

    fn publish(&mut self, messages: Vec<Message>) -> Update {
        self.version += 1;
        Update {
            version: self.version,
            messages,
        }
    }

    fn online(&self) -> impl Iterator<Item = &Player> {
        self.players
            .values()
            .filter(|player| player.presence == Presence::Online)
    }

    fn member(&self, id: PlayerId) -> Result<&Player, Rejection> {
        self.players
            .get(&id)
            .filter(|player| player.presence != Presence::Gone)
            .ok_or(Rejection::UnknownPlayer)
    }

    fn member_mut(&mut self, id: PlayerId) -> Result<&mut Player, Rejection> {
        self.players
            .get_mut(&id)
            .filter(|player| player.presence != Presence::Gone)
            .ok_or(Rejection::UnknownPlayer)
    }

    fn contest_mut(&mut self) -> Result<&mut Contest, Rejection> {
        match &mut self.stage {
            Stage::Playing(contest) => Ok(contest),
            Stage::Lobby | Stage::Finished(_) => Err(Rejection::NotPlaying),
        }
    }

    fn require_host(&self, id: PlayerId) -> Result<(), Rejection> {
        (self.host == Some(id))
            .then_some(())
            .ok_or(Rejection::HostOnly)
    }

    fn require_lobby(&self) -> Result<(), Rejection> {
        (self.stage == Stage::Lobby)
            .then_some(())
            .ok_or(Rejection::LobbyOnly)
    }
}
