use serde::Serialize;
use sudoku_core::CellSet;
use sudoku_solver::Level;

use super::{Contest, Player, PlayerId, Settings, Standing, TeamId};
use crate::{Board, Millis};

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Roster {
    pub settings: Settings,
    pub host: Option<PlayerId>,
    pub players: Vec<Player>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct TeamView {
    pub team: TeamId,
    pub solved: CellSet,
    pub points: u32,
    pub mistakes: u32,
    pub forfeited: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ContestView {
    pub level: Level,
    pub starts_at: Millis,
    pub board: Board,
    pub teams: Vec<TeamView>,
    pub frozen_until: Option<Millis>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum StageView {
    Lobby,
    Playing {
        contest: ContestView,
    },
    Finished {
        contest: ContestView,
        standings: Vec<Standing>,
    },
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct RoomView {
    pub version: u64,
    pub roster: Roster,
    pub stage: StageView,
}

impl ContestView {
    pub(super) fn new(contest: &Contest, viewer: &Player) -> Option<Self> {
        let teams = contest
            .sides()
            .map(|(team, side)| TeamView {
                team,
                solved: side.solved_cells(),
                points: side.points(),
                mistakes: side.mistakes,
                forfeited: side.forfeited,
            })
            .collect();

        Some(Self {
            level: contest.puzzle().level(),
            starts_at: contest.starts_at(),
            board: contest.board(viewer.team)?.clone(),
            teams,
            frozen_until: contest.frozen_until(viewer.id),
        })
    }
}
