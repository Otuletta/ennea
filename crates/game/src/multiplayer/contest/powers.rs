use sudoku_core::{Cell, Grid};

use super::{Contest, Side};
use crate::Millis;
use crate::multiplayer::powers::{Deck, Golden, Hand, Trouble};
use crate::multiplayer::{Event, Message, PlayerId, TeamId};

const CHARGE: u32 = 8;
const CHARGE_FOR_THE_LAST: u32 = 5;

impl Contest {
    pub fn deck(&self) -> Option<&Deck> {
        self.powers.as_ref().map(|powers| &powers.deck)
    }

    pub fn golden(&self) -> Option<Golden> {
        self.powers.as_ref().map(|powers| powers.golden)
    }

    pub fn charge_needed(&self, team: TeamId) -> u32 {
        if self.is_far_behind(team) {
            CHARGE_FOR_THE_LAST
        } else {
            CHARGE
        }
    }

    pub(in crate::multiplayer) fn hands(&self) -> impl Iterator<Item = (PlayerId, &Hand)> {
        let hands = self.powers.iter().flat_map(|powers| &powers.hands);
        hands.map(|(&player, hand)| (player, hand))
    }

    pub(in crate::multiplayer) fn dismiss(&mut self, player: PlayerId) {
        if let Some(powers) = &mut self.powers {
            powers.hands.remove(&player);
        }
    }

    pub(super) fn next_power_due(&self) -> Option<Millis> {
        let powers = self.powers.as_ref()?;
        let troubles = powers
            .hands
            .values()
            .filter(|hand| self.is_playing(hand.team))
            .filter_map(|hand| hand.trouble?.due());
        troubles.chain([powers.golden.until()]).min()
    }

    pub(super) fn advance_powers(&mut self, now: Millis) -> Vec<Message> {
        let is_due = |hand: &Hand| hand.trouble.and_then(Trouble::due) == Some(now);
        let troubled = self
            .hands()
            .find(|(_, hand)| self.is_playing(hand.team) && is_due(hand))
            .map(|(player, hand)| (player, hand.team, hand.trouble));
        match troubled {
            Some((player, team, Some(Trouble::Burn { next, left }))) => {
                self.keep_burning(team, player, next, left)
            }
            Some((player, team, _)) => self.explode(team, player, now),
            None => vec![self.move_golden(now)],
        }
    }

    pub(super) fn locked_until(&self, player: PlayerId, cell: Cell, now: Millis) -> Option<Millis> {
        match self.hand(player)?.trouble_at(now) {
            Some(Trouble::Lock { block, until }) if block == cell.block() => Some(until),
            _ => None,
        }
    }

    pub(super) fn is_in_debt(&self, player: PlayerId) -> bool {
        self.hand(player)
            .is_some_and(|hand| matches!(hand.trouble, Some(Trouble::Debt { .. })))
    }

    pub(super) fn has_fever(&self, player: PlayerId, now: Millis) -> bool {
        self.hand(player).is_some_and(|hand| hand.has_fever(now))
    }

    pub(super) fn forget_cell(
        &mut self,
        team: TeamId,
        player: PlayerId,
        cell: Cell,
        now: Millis,
    ) -> Vec<Message> {
        let is_shared = self.mode.shares_one_board();
        let needed = self.charge_needed(team);
        let Some(powers) = &mut self.powers else {
            return Vec::new();
        };
        let mut messages = Vec::new();
        for (&owner, hand) in &mut powers.hands {
            if hand.team != team && !is_shared {
                continue;
            }
            if hand.spotlight == Some(cell) {
                hand.spotlight = None;
            }
            if matches!(hand.trouble, Some(Trouble::Bomb { cell: bomb, .. }) if bomb == cell) {
                hand.trouble = None;
                messages.push(Message::to_everyone(Event::Relieved { player: owner }));
            }
        }
        if powers.golden.cell() == Some(cell) {
            powers.golden = Golden::hide(now, &mut powers.dice);
            if let Some(hand) = powers.hands.get_mut(&player) {
                hand.charge = needed;
            }
            messages.push(Message::to_everyone(Event::GoldenTaken { player, cell }));
            messages.extend(self.grant(player, needed));
        }
        messages
    }

    pub(super) fn grid(&self, team: TeamId) -> Grid {
        self.board(team).map_or(Grid::EMPTY, super::Board::grid)
    }

    pub(super) fn pick<T>(&mut self, items: impl IntoIterator<Item = T>) -> Option<T> {
        self.powers.as_mut()?.dice.pick(items)
    }

    pub(super) fn hand(&self, player: PlayerId) -> Option<&Hand> {
        self.powers.as_ref()?.hands.get(&player)
    }

    pub(super) fn hand_mut(&mut self, player: PlayerId) -> Option<&mut Hand> {
        self.powers.as_mut()?.hands.get_mut(&player)
    }

    pub(super) fn is_playing(&self, team: TeamId) -> bool {
        self.sides.get(&team).is_some_and(Side::is_playing)
    }

    pub(super) fn is_rival(&self, player: PlayerId, team: TeamId) -> bool {
        self.hand(player)
            .is_some_and(|hand| hand.team != team && self.is_playing(hand.team))
    }

    fn is_far_behind(&self, team: TeamId) -> bool {
        let standings = self.standings();
        let playing = || {
            let is_in = |standing: &&super::Standing| !standing.forfeited && !standing.eliminated;
            standings.iter().filter(is_in)
        };
        let last = playing().map(|standing| standing.place).max();
        playing()
            .find(|standing| standing.team == team)
            .is_some_and(|mine| mine.place > 1 && Some(mine.place) == last)
    }
}
