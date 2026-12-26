use std::collections::{BTreeMap, BTreeSet};

use serde::Serialize;
use sudoku_core::{Cell, CellSet};
use sudoku_solver::Level;

use super::rules::BLOCKS;
use super::{
    Access, Boost, Contest, Deck, Golden, Player, PlayerId, Settings, Solve, Standing, TeamId,
    Trouble,
};
use crate::{Award, Board, Millis, ScoreView};

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Roster {
    pub access: Access,
    pub settings: Settings,
    pub host: Option<PlayerId>,
    pub players: Vec<Player>,
    pub departs_at: Option<Millis>,
    pub rematch: BTreeSet<PlayerId>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct TeamView {
    pub place: usize,
    pub team: TeamId,
    pub solved: CellSet,
    pub points: u32,
    pub mistakes: u32,
    pub forfeited: bool,
    pub eliminated: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct MemberView {
    pub player: PlayerId,
    pub solved: CellSet,
    pub points: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HandView {
    pub player: PlayerId,
    pub held: Option<Boost>,
    pub charge: u32,
    pub needed: u32,
    pub armed: BTreeSet<Boost>,
    pub trouble: Option<Trouble>,
    pub frozen_until: Option<Millis>,
    pub fever_until: Option<Millis>,
    pub spotlight: Option<Cell>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct PowersView {
    pub deck: Deck,
    pub golden: Option<Cell>,
    pub hands: Vec<HandView>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ContestView {
    pub level: Level,
    pub starts_at: Millis,
    pub board: Board,
    pub score: ScoreView,
    pub members: Vec<MemberView>,
    pub teams: Vec<TeamView>,
    pub frozen_until: Option<Millis>,
    pub rope: Option<u32>,
    pub blocks: Option<[Option<TeamId>; BLOCKS]>,
    pub next_cut: Option<Millis>,
    pub ends_at: Option<Millis>,
    pub powers: Option<PowersView>,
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
    pub said: u32,
    pub roster: Roster,
    pub stage: StageView,
}

impl ContestView {
    pub(super) fn new(contest: &Contest, viewer: &Player) -> Option<Self> {
        let teams = contest
            .standings()
            .into_iter()
            .map(|standing| TeamView {
                place: standing.place,
                team: standing.team,
                solved: contest
                    .solves(standing.team)
                    .iter()
                    .filter(|solve| solve.stands())
                    .map(|solve| solve.cell)
                    .collect(),
                points: standing.points,
                mistakes: standing.mistakes,
                forfeited: standing.forfeited,
                eliminated: standing.eliminated,
            })
            .collect();

        Some(Self {
            level: contest.puzzle().level(),
            starts_at: contest.starts_at(),
            board: contest.board(viewer.team)?.clone(),
            score: contest.score(viewer.team)?.into(),
            members: members(contest.solves(viewer.team)),
            teams,
            frozen_until: contest.frozen_until(viewer.id),
            rope: contest.rope(),
            blocks: contest.blocks().copied(),
            next_cut: contest.next_cut(),
            ends_at: contest.ends_at(),
            powers: powers(contest),
        })
    }
}

fn members(solves: &[Solve]) -> Vec<MemberView> {
    let mut members = BTreeMap::new();
    for solve in solves {
        let member = members.entry(solve.player).or_insert(MemberView {
            player: solve.player,
            solved: CellSet::EMPTY,
            points: 0,
        });
        if solve.stands() {
            member.solved.insert(solve.cell);
        }
        member.points += solve.award.as_ref().map_or(0, Award::total);
    }
    members.into_values().collect()
}

fn powers(contest: &Contest) -> Option<PowersView> {
    let hands = contest.hands().map(|(player, hand)| HandView {
        player,
        held: hand.held,
        charge: hand.charge,
        needed: contest.charge_needed(hand.team),
        armed: hand.armed.clone(),
        trouble: hand.trouble,
        frozen_until: contest.frozen_until(player),
        fever_until: hand.fever_until,
        spotlight: hand.spotlight,
    });
    Some(PowersView {
        deck: contest.deck()?.clone(),
        golden: contest.golden().and_then(Golden::cell),
        hands: hands.collect(),
    })
}
