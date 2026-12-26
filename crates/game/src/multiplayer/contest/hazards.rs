use std::cmp::Reverse;

use sudoku_core::{Cell, CellSet, House};

use super::Contest;
use crate::Millis;
use crate::board::Square;
use crate::insight::easiest_cells;
use crate::multiplayer::powers::{Boost, Hand, Hazard, Trouble};
use crate::multiplayer::{Event, Message, PlayerId, TeamId};

const BURN_STEP: Millis = Millis::from_secs(4);
const BURNT_AT_MOST: u8 = 3;
const FOG: Millis = Millis::from_secs(10);
const LOCK: Millis = Millis::from_secs(15);
const BLACKOUT: Millis = Millis::from_secs(15);
const FUSE: Millis = Millis::from_secs(20);
const LOST_TO_A_BOMB: usize = 2;
const THIN_ICE: Millis = Millis::from_secs(20);
const DEBT: u8 = 3;

impl Contest {
    pub(super) fn punish(&mut self, team: TeamId, player: PlayerId, now: Millis) -> Vec<Message> {
        if let Some(side) = self.sides.get_mut(&team) {
            side.mistakes += 1;
        }
        let mistaken = |frozen_until| {
            Message::to_everyone(Event::MistakeMade {
                player,
                frozen_until,
            })
        };
        if self
            .hand_mut(player)
            .is_some_and(|hand| hand.armed.remove(&Boost::Shield))
        {
            let blocked = Event::PowerBlocked {
                player,
                by: Boost::Shield,
                from: None,
            };
            return vec![mistaken(None), Message::to_everyone(blocked)];
        }

        if let Some(side) = self.sides.get_mut(&team) {
            side.score.break_streak();
        }
        let Some(hand) = self.hand_mut(player) else {
            return vec![mistaken(Some(self.freeze(player, 1, now)))];
        };
        let earns_a_hazard = hand.slip(now);
        let trouble = hand.trouble_at(now);
        hand.trouble = None;
        match trouble {
            Some(Trouble::Bomb { .. }) => {
                let mut messages = vec![mistaken(None)];
                messages.extend(self.explode(team, player, now));
                messages
            }
            Some(Trouble::ThinIce { .. }) => {
                vec![mistaken(Some(self.freeze(player, 2, now)))]
            }
            None if earns_a_hazard => match self.pick_hazard(team, player) {
                Some(hazard) => {
                    let mut messages = vec![mistaken(None)];
                    messages.extend(self.strike(team, player, hazard, None, now));
                    messages
                }
                None => vec![mistaken(Some(self.freeze(player, 1, now)))],
            },
            _ => vec![mistaken(Some(self.freeze(player, 1, now)))],
        }
    }

    fn pick_hazard(&mut self, team: TeamId, player: PlayerId) -> Option<Hazard> {
        let mut hazards = self.deck()?.hazards.clone();
        hazards.retain(|&hazard| self.can_strike(team, player, hazard));
        self.pick(hazards)
    }

    pub(super) fn can_strike(&self, team: TeamId, player: PlayerId, hazard: Hazard) -> bool {
        match hazard {
            Hazard::Burn | Hazard::Bomb => !self.losable(team, player).is_empty(),
            Hazard::Lock => self.open_blocks(team).count() > 1,
            Hazard::Amnesia => self.noted_cells(team).next().is_some(),
            Hazard::Fog | Hazard::Blackout | Hazard::ThinIce | Hazard::Debt => true,
        }
    }

    pub(super) fn strike(
        &mut self,
        team: TeamId,
        player: PlayerId,
        hazard: Hazard,
        from: Option<PlayerId>,
        now: Millis,
    ) -> Vec<Message> {
        let mut messages = vec![Message::to_everyone(Event::Punished {
            player,
            hazard,
            from,
        })];
        let blocks = self.open_blocks(team);
        let trouble = match hazard {
            Hazard::Burn => Some(Trouble::Burn {
                next: now + BURN_STEP,
                left: BURNT_AT_MOST,
            }),
            Hazard::Fog => self.pick(blocks).map(|block| Trouble::Fog {
                block,
                until: now + FOG,
            }),
            Hazard::Lock => self.pick(blocks).map(|block| Trouble::Lock {
                block,
                until: now + LOCK,
            }),
            Hazard::Blackout => Some(Trouble::Blackout {
                until: now + BLACKOUT,
            }),
            Hazard::Bomb => {
                let easiest = easiest_cells(&self.grid(team));
                self.pick(easiest.iter()).map(|cell| Trouble::Bomb {
                    cell,
                    until: now + FUSE,
                })
            }
            Hazard::Amnesia => {
                messages.extend(self.forget_notes(team, player));
                None
            }
            Hazard::ThinIce => Some(Trouble::ThinIce {
                until: now + THIN_ICE,
            }),
            Hazard::Debt => Some(Trouble::Debt { left: DEBT }),
        };
        if let Some(hand) = self.hand_mut(player) {
            hand.trouble = trouble;
        }
        messages
    }

    fn forget_notes(&mut self, team: TeamId, player: PlayerId) -> Vec<Message> {
        let noted: CellSet = self.noted_cells(team).collect();
        let fullest = House::blocks()
            .max_by_key(|block| ((noted & block.cells()).len(), Reverse(block.index())));
        let cells = fullest.map_or(CellSet::EMPTY, |block| noted & block.cells());
        self.change_notes(team, player, |board| {
            board.set_all(cells.iter().map(|cell| (cell, Square::BLANK)).collect())
        })
        .unwrap_or_default()
    }

    pub(super) fn keep_burning(
        &mut self,
        team: TeamId,
        player: PlayerId,
        now: Millis,
        left: u8,
    ) -> Vec<Message> {
        let mut messages: Vec<_> = self
            .lose(team, player, 1, Hazard::Burn, now)
            .into_iter()
            .collect();
        let burns_on = left > 1 && !self.losable(team, player).is_empty();
        if let Some(hand) = self.hand_mut(player) {
            hand.trouble = burns_on.then_some(Trouble::Burn {
                next: now + BURN_STEP,
                left: left - 1,
            });
        }
        if !burns_on {
            messages.push(Message::to_everyone(Event::Relieved { player }));
        }
        messages
    }

    pub(super) fn explode(&mut self, team: TeamId, player: PlayerId, now: Millis) -> Vec<Message> {
        if let Some(hand) = self.hand_mut(player) {
            hand.trouble = None;
        }
        self.lose(team, player, LOST_TO_A_BOMB, Hazard::Bomb, now)
            .map_or_else(
                || vec![Message::to_everyone(Event::Relieved { player })],
                |lost| vec![lost],
            )
    }

    fn lose(
        &mut self,
        team: TeamId,
        player: PlayerId,
        count: usize,
        to: Hazard,
        now: Millis,
    ) -> Option<Message> {
        let mut losable = self.losable(team, player);
        let mut cells = CellSet::EMPTY;
        while cells.len() < count
            && let Some(cell) = self.pick(losable.iter())
        {
            losable.remove(cell);
            cells.insert(cell);
        }
        if cells.is_empty() {
            return None;
        }
        let lost_at = now.since(self.starts_at);
        let is_shared = self.mode.shares_one_board();
        for (&owner, side) in &mut self.sides {
            if owner != team && !is_shared {
                continue;
            }
            side.board
                .set_all(cells.iter().map(|cell| (cell, Square::BLANK)).collect());
            for solve in &mut side.solves {
                if solve.stands() && cells.contains(solve.cell) {
                    solve.lost_at = Some(lost_at.max(solve.at));
                }
            }
        }
        Some(Message::to_everyone(Event::CellsLost {
            player,
            team,
            cells,
            to,
        }))
    }

    fn losable(&self, team: TeamId, player: PlayerId) -> CellSet {
        let is_kept = |cell: Cell| {
            let owners = self.blocks.as_ref();
            owners.is_some_and(|owners| owners[usize::from(cell.block())].is_some())
        };
        self.sides.get(&team).map_or(CellSet::EMPTY, |side| {
            side.standing()
                .filter(|solve| solve.player == player)
                .map(|solve| solve.cell)
                .filter(|&cell| !is_kept(cell))
                .collect()
        })
    }

    fn open_blocks(&self, team: TeamId) -> impl Iterator<Item = u8> + use<> {
        let open = self.grid(team).empty();
        House::blocks()
            .filter(move |block| !open.is_disjoint(block.cells()))
            .map(House::index)
    }

    fn noted_cells(&self, team: TeamId) -> impl Iterator<Item = Cell> {
        let board = self.board(team);
        Cell::all().filter(move |&cell| board.is_some_and(|board| !board.notes(cell).is_empty()))
    }

    pub(super) fn is_punished(&self, player: PlayerId, now: Millis) -> bool {
        let is_troubled = |hand: &Hand| hand.trouble_at(now).is_some();
        self.hand(player).is_some_and(is_troubled)
            || self.frozen_until(player).is_some_and(|until| now < until)
    }
}
