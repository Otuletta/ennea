use serde::{Deserialize, Serialize};
use sudoku_core::{Cell, CellSet, Digit, DigitSet, Grid};
use sudoku_solver::Level;
use thiserror::Error;

use super::{ChatLine, ChatText, PlayerId, Reaction, Roster, Settings, Standing, TeamId};
use crate::{Award, Millis};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Command {
    Configure { settings: Settings },
    SwitchTeam { team: TeamId },
    SetReady { ready: bool },
    Start,
    Place { cell: Cell, digit: Digit },
    ToggleNotes { cells: CellSet, digit: Digit },
    FillNotes,
    Aim { cell: Cell },
    Ping { cell: Cell },
    Say { text: ChatText },
    React { reaction: Reaction },
    Rematch { wanted: bool },
    BackToLobby,
    PassHost { player: PlayerId },
    Kick { player: PlayerId },
    Leave,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct CellNotes {
    pub cell: Cell,
    pub notes: DigitSet,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(
    rename_all = "camelCase",
    tag = "type",
    rename_all_fields = "camelCase"
)]
pub enum Event {
    RosterChanged {
        roster: Roster,
    },
    Started {
        level: Level,
        givens: Grid,
        starts_at: Millis,
    },
    CellSolved {
        player: PlayerId,
        team: TeamId,
        cell: Cell,
        digit: Option<Digit>,
        award: Option<Award>,
    },
    MistakeMade {
        player: PlayerId,
        frozen_until: Millis,
    },
    NotesChanged {
        player: PlayerId,
        changes: Vec<CellNotes>,
    },
    Aimed {
        player: PlayerId,
        cell: Cell,
    },
    Pinged {
        player: PlayerId,
        cell: Cell,
    },
    Said {
        line: ChatLine,
    },
    Reacted {
        player: PlayerId,
        reaction: Reaction,
    },
    BlockTaken {
        team: TeamId,
        block: u8,
    },
    TeamsCut {
        teams: Vec<TeamId>,
        next_cut: Option<Millis>,
    },
    Finished {
        standings: Vec<Standing>,
    },
}

impl Event {
    pub const fn is_fleeting(&self) -> bool {
        matches!(
            self,
            Self::Aimed { .. } | Self::Pinged { .. } | Self::Reacted { .. }
        )
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase", tag = "type", content = "team")]
pub enum Audience {
    Everyone,
    Team(TeamId),
    Rivals(TeamId),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Message {
    pub to: Audience,
    pub event: Event,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Update {
    pub version: u64,
    pub messages: Vec<Message>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Error)]
#[serde(
    rename_all = "camelCase",
    tag = "reason",
    rename_all_fields = "camelCase"
)]
pub enum Rejection {
    #[error("the player is not in the room")]
    UnknownPlayer,
    #[error("the room is full")]
    RoomFull,
    #[error("only the host can do this")]
    HostOnly,
    #[error("this can only be done in the lobby")]
    LobbyOnly,
    #[error("this can only be done in rooms with an invitation")]
    InvitedOnly,
    #[error("the player is talking too fast")]
    TooFast,
    #[error("there is no game in progress")]
    NotPlaying,
    #[error("the game is still being played")]
    StillPlaying,
    #[error("the team does not exist in this mode")]
    UnknownTeam,
    #[error("some players are not ready")]
    PlayersNotReady,
    #[error("this mode needs at least two teams")]
    NeedsRivals,
    #[error("the game has not started yet")]
    TooEarly,
    #[error("the player is frozen after a mistake")]
    Frozen { until: Millis },
    #[error("the team is out of the game")]
    Eliminated,
    #[error("the cell is already solved")]
    CellTaken,
    #[error("the command changes nothing")]
    NothingToChange,
}
