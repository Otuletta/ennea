use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, Digit};
use sudoku_puzzles::catalog;

use super::chat::{Chat, ChatLine, ChatText, Reaction};
use super::contest::{Attempt, BlockTaken};
use super::view::{ContestView, RoomView, Roster, StageView};
use super::{
    Access, Audience, CellNotes, Command, Contest, Event, Message, Mode, Player, PlayerId,
    PlayerName, Presence, Recap, Rejection, Settings, TeamId, Update,
};
use crate::Millis;
use crate::board::Edit;

const COUNTDOWN: Millis = Millis::from_secs(3);
const LONGEST_WAIT: Millis = Millis::from_secs(10);
const LAST_CALL: Millis = Millis::from_secs(2);
const FEWEST_STRANGERS: usize = 2;
const MOST_STRANGERS: usize = 8;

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
    access: Access,
    settings: Settings,
    seed: u64,
    round: u64,
    version: u64,
    host: Option<PlayerId>,
    players: BTreeMap<PlayerId, Player>,
    departs_at: Option<Millis>,
    stage: Stage,
    #[serde(default)]
    chat: Chat,
    #[serde(default)]
    rematch: BTreeSet<PlayerId>,
}

type Outcome = Result<Vec<Message>, Rejection>;

impl Room {
    pub const CAPACITY: u8 = 16;

    pub fn new(settings: Settings, access: Access, seed: u64) -> Self {
        Self {
            access,
            settings,
            seed,
            round: 0,
            version: 0,
            host: None,
            players: BTreeMap::new(),
            departs_at: None,
            stage: Stage::Lobby,
            chat: Chat::default(),
            rematch: BTreeSet::new(),
        }
    }

    pub fn join(
        &mut self,
        id: PlayerId,
        name: PlayerName,
        now: Millis,
    ) -> Result<Update, Rejection> {
        let is_member = self
            .players
            .get(&id)
            .is_some_and(|player| player.presence != Presence::Gone);
        if !is_member {
            self.admit(id, name)?;
        }
        self.member_mut(id)?.presence = Presence::Online;
        Ok(self.regroup(now))
    }

    pub fn disconnect(&mut self, id: PlayerId, now: Millis) -> Result<Update, Rejection> {
        self.member_mut(id)?.presence = Presence::Offline;
        self.rematch.remove(&id);
        if self.is_gathering() {
            self.players.remove(&id);
        }
        Ok(self.regroup(now))
    }

    pub fn tick(&mut self, now: Millis) -> Result<Update, Rejection> {
        if self.next_tick().is_none_or(|due| now < due) {
            return Err(Rejection::NothingToChange);
        }
        let messages = match &mut self.stage {
            Stage::Lobby => self.launch(now),
            Stage::Playing(contest) => {
                let teams = contest.cut(now);
                let next_cut = contest.next_cut();
                let mut messages = vec![Message {
                    to: Audience::Everyone,
                    event: Event::TeamsCut { teams, next_cut },
                }];
                messages.extend(self.finish_if_over(now));
                messages
            }
            Stage::Finished(_) => return Err(Rejection::NothingToChange),
        };
        Ok(self.publish(messages))
    }

    pub fn next_tick(&self) -> Option<Millis> {
        match &self.stage {
            Stage::Lobby => self.departs_at,
            Stage::Playing(contest) => contest.next_cut(),
            Stage::Finished(_) => None,
        }
    }

    pub fn openings(&self) -> usize {
        if self.is_gathering() {
            self.seats() - self.players.len()
        } else {
            0
        }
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
            Command::ToggleNotes { cells, digit } => {
                self.change_notes(id, |contest, team| contest.toggle_notes(team, cells, digit))?
            }
            Command::FillNotes => self.change_notes(id, Contest::fill_notes)?,
            Command::Aim { cell } => self.show_team(id, Event::Aimed { player: id, cell })?,
            Command::Ping { cell } => self.show_team(id, Event::Pinged { player: id, cell })?,
            Command::Say { text } => self.say(id, text, now)?,
            Command::React { reaction } => Self::react(id, reaction),
            Command::Rematch { wanted } => self.want_rematch(id, wanted, now)?,
            Command::BackToLobby => self.back_to_lobby(id)?,
            Command::PassHost { player } => self.pass_host(id, player)?,
            Command::Kick { player } => self.kick(id, player, now)?,
            Command::Leave => self.leave(id, now),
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
            access: self.access,
            settings: self.settings,
            host: self.host,
            players: self.players.values().cloned().collect(),
            departs_at: self.departs_at,
            rematch: self.rematch.clone(),
        }
    }

    pub fn chat(&self) -> impl Iterator<Item = &ChatLine> {
        self.chat.lines()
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
            said: self.chat.said(),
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
        if self.players.len() >= self.seats() {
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

    fn regroup(&mut self, now: Millis) -> Update {
        self.choose_host();
        self.plan_departure(now);
        let messages = self.settle_rematch(now);
        self.publish(messages)
    }

    fn plan_departure(&mut self, now: Millis) {
        let gathered = self.players.len();
        self.departs_at = if !self.is_gathering() || gathered < FEWEST_STRANGERS {
            None
        } else if gathered == self.seats() {
            let last_call = now + LAST_CALL;
            Some(self.departs_at.map_or(last_call, |due| due.min(last_call)))
        } else {
            self.departs_at.or(Some(now + LONGEST_WAIT))
        };
    }

    fn configure(&mut self, id: PlayerId, settings: Settings) -> Outcome {
        self.require_host(id)?;
        self.require_lobby()?;
        if settings == self.settings {
            return Err(Rejection::NothingToChange);
        }

        let mode_changed = settings.mode != self.settings.mode;
        self.settings = settings;
        for (player, order) in self.players.values_mut().zip(0..) {
            player.ready = false;
            if mode_changed {
                player.team = TeamId(order % settings.mode.most_teams());
            }
        }
        Ok(vec![self.roster_changed()])
    }

    fn switch_team(&mut self, id: PlayerId, team: TeamId) -> Outcome {
        self.require_lobby()?;
        self.require_invited()?;
        let teams = self.settings.mode.most_teams().min(Self::CAPACITY);
        if teams == 1 || team.0 >= teams {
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
        self.require_invited()?;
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
        if !self.has_enough_teams() {
            return Err(Rejection::NeedsRivals);
        }
        Ok(self.launch(now))
    }

    fn want_rematch(&mut self, id: PlayerId, wanted: bool, now: Millis) -> Outcome {
        match self.stage {
            Stage::Lobby => return Err(Rejection::NotPlaying),
            Stage::Playing(_) => return Err(Rejection::StillPlaying),
            Stage::Finished(_) => {}
        }
        let has_changed = if wanted {
            self.rematch.insert(id)
        } else {
            self.rematch.remove(&id)
        };
        if !has_changed {
            return Err(Rejection::NothingToChange);
        }
        Ok(self.settle_rematch(now))
    }

    fn settle_rematch(&mut self, now: Millis) -> Vec<Message> {
        let is_agreed = !self.rematch.is_empty()
            && self
                .online()
                .all(|player| self.rematch.contains(&player.id));
        if is_agreed && self.has_enough_teams() {
            self.launch(now)
        } else {
            vec![self.roster_changed()]
        }
    }

    fn launch(&mut self, now: Millis) -> Vec<Message> {
        self.players
            .retain(|_, player| player.presence == Presence::Online);
        let teams = self.online_teams();
        let Settings { mode, level } = self.settings;
        let puzzle = catalog::pick(level, self.seed.wrapping_add(self.round));
        let starts_at = now + COUNTDOWN;
        let started = Event::Started {
            level,
            givens: *puzzle.givens(),
            starts_at,
        };
        self.round += 1;
        self.departs_at = None;
        self.rematch.clear();
        self.stage = Stage::Playing(Box::new(Contest::new(mode, puzzle, teams, starts_at)));

        vec![
            self.roster_changed(),
            Message {
                to: Audience::Everyone,
                event: started,
            },
        ]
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
            Attempt::Solved { solve, taken } => {
                let solved = |digit| Event::CellSolved {
                    player: id,
                    team,
                    cell,
                    digit,
                    award: solve.award,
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
                messages.extend(taken.map(|BlockTaken { team, block }| Message {
                    to: Audience::Everyone,
                    event: Event::BlockTaken { team, block },
                }));
                messages
            }
        };
        messages.extend(self.finish_if_over(now));
        Ok(messages)
    }

    fn change_notes(
        &mut self,
        id: PlayerId,
        change: impl FnOnce(&mut Contest, TeamId) -> Result<Vec<Edit>, Rejection>,
    ) -> Outcome {
        let team = self.member(id)?.team;
        let changes = change(self.contest_mut()?, team)?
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

    fn say(&mut self, id: PlayerId, text: ChatText, now: Millis) -> Outcome {
        if self.access == Access::World {
            return Err(Rejection::InvitedOnly);
        }
        let speaker = self.member(id)?.clone();
        let line = self.chat.say(&speaker, text, now)?;
        Ok(vec![Message {
            to: Audience::Everyone,
            event: Event::Said { line },
        }])
    }

    fn react(id: PlayerId, reaction: Reaction) -> Vec<Message> {
        vec![Message {
            to: Audience::Everyone,
            event: Event::Reacted {
                player: id,
                reaction,
            },
        }]
    }

    fn back_to_lobby(&mut self, id: PlayerId) -> Outcome {
        self.require_host(id)?;
        match self.stage {
            Stage::Lobby => return Err(Rejection::NothingToChange),
            Stage::Playing(_) => return Err(Rejection::StillPlaying),
            Stage::Finished(_) => self.stage = Stage::Lobby,
        }
        self.rematch.clear();
        self.players
            .retain(|_, player| player.presence != Presence::Gone);
        for player in self.players.values_mut() {
            player.ready = false;
        }
        Ok(vec![self.roster_changed()])
    }

    fn pass_host(&mut self, id: PlayerId, heir: PlayerId) -> Outcome {
        self.require_host(id)?;
        if heir == id {
            return Err(Rejection::NothingToChange);
        }
        if !self.online().any(|player| player.id == heir) {
            return Err(Rejection::UnknownPlayer);
        }
        self.host = Some(heir);
        Ok(vec![self.roster_changed()])
    }

    fn kick(&mut self, id: PlayerId, kicked: PlayerId, now: Millis) -> Outcome {
        self.require_host(id)?;
        if kicked == id {
            return Err(Rejection::NothingToChange);
        }
        self.member(kicked)?;
        Ok(self.leave(kicked, now))
    }

    fn leave(&mut self, id: PlayerId, now: Millis) -> Vec<Message> {
        if self.stage == Stage::Lobby {
            self.players.remove(&id);
        } else if let Some(player) = self.players.get_mut(&id) {
            player.presence = Presence::Gone;
            let team = player.team;
            self.forfeit_if_abandoned(team);
        }
        self.rematch.remove(&id);
        self.choose_host();
        self.plan_departure(now);

        let mut messages = self.settle_rematch(now);
        messages.extend(self.finish_if_over(now));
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

    fn finish_if_over(&mut self, now: Millis) -> Option<Message> {
        let Stage::Playing(contest) = &mut self.stage else {
            return None;
        };
        if !contest.is_over() {
            return None;
        }
        let standings = contest.conclude(now);
        self.stage = Stage::Finished(contest.clone());
        Some(Message {
            to: Audience::Everyone,
            event: Event::Finished { standings },
        })
    }

    fn choose_host(&mut self) {
        if self.access == Access::World {
            return;
        }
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
        let teams = self.settings.mode.most_teams().min(Self::CAPACITY);
        let crowd = |team: &TeamId| {
            self.players
                .values()
                .filter(|player| player.team == *team)
                .count()
        };
        (0..teams)
            .map(TeamId)
            .min_by_key(crowd)
            .unwrap_or(TeamId(0))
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
        if !messages.iter().all(|message| message.event.is_fleeting()) {
            self.version += 1;
        }
        Update {
            version: self.version,
            messages,
        }
    }

    fn seats(&self) -> usize {
        match (self.access, self.settings.mode) {
            (Access::World, Mode::Duel) => FEWEST_STRANGERS,
            (Access::World, _) => MOST_STRANGERS,
            (Access::Invited, _) => usize::from(Self::CAPACITY),
        }
    }

    fn is_gathering(&self) -> bool {
        self.access == Access::World && self.stage == Stage::Lobby
    }

    fn has_enough_teams(&self) -> bool {
        !self.settings.mode.needs_rivals() || self.online_teams().len() > 1
    }

    fn online_teams(&self) -> BTreeSet<TeamId> {
        self.online().map(|player| player.team).collect()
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

    fn require_invited(&self) -> Result<(), Rejection> {
        (self.access == Access::Invited)
            .then_some(())
            .ok_or(Rejection::HostOnly)
    }

    fn require_lobby(&self) -> Result<(), Rejection> {
        (self.stage == Stage::Lobby)
            .then_some(())
            .ok_or(Rejection::LobbyOnly)
    }
}
