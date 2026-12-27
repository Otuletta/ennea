use sudoku_core::Cell;

use super::{Contest, Outcome};
use crate::Millis;
use crate::insight::easiest_cells;
use crate::multiplayer::powers::{Boost, Hand, Hazard, Powers, Trouble};
use crate::multiplayer::{Event, Message, PlayerId, Rejection, TeamId};

const FEVER: Millis = Millis::from_secs(15);
const BLIZZARD: Millis = Millis::from_secs(3);

impl Contest {
    pub(in crate::multiplayer) fn use_power(
        &mut self,
        team: TeamId,
        player: PlayerId,
        target: Option<PlayerId>,
        cell: Option<Cell>,
        now: Millis,
    ) -> Outcome {
        self.require_playing(team, now)?;
        let boost = self
            .hand(player)
            .and_then(|hand| hand.held)
            .ok_or(Rejection::NoPower)?;
        let target = target.filter(|_| matches!(boost, Boost::Counterattack | Boost::Theft));
        self.check_use(boost, team, player, target, cell, now)?;

        if let Some(hand) = self.hand_mut(player) {
            hand.held = None;
        }
        let used = Event::PowerUsed {
            player,
            boost,
            target,
        };
        let mut messages = vec![Message::to_everyone(used)];
        messages.extend(self.release(boost, team, player, target, cell, now));
        messages.extend(self.grant(player, self.charge_needed(team)));
        Ok(messages)
    }

    pub(super) fn encourage(
        &mut self,
        team: TeamId,
        player: PlayerId,
        cell: Cell,
        now: Millis,
    ) -> Vec<Message> {
        let needed = self.charge_needed(team);
        let Some(hand) = self.hand_mut(player) else {
            return Vec::new();
        };
        let trouble = hand.trouble;
        hand.trouble = match trouble {
            Some(Trouble::Burn { .. } | Trouble::Debt { left: 1 }) => None,
            Some(Trouble::Debt { left }) => Some(Trouble::Debt { left: left - 1 }),
            other => other,
        };
        let is_relieved = trouble.is_some() && hand.trouble.is_none();
        hand.advance_run(needed);

        let mut messages = Vec::new();
        if is_relieved {
            messages.push(Message::to_everyone(Event::Relieved { player }));
        }
        messages.extend(self.grant(player, needed));
        messages.extend(self.topple(team, player, cell, now));
        messages
    }

    pub(super) fn grant(&mut self, player: PlayerId, needed: u32) -> Option<Message> {
        let Powers {
            deck, dice, hands, ..
        } = self.powers.as_mut()?;
        let hand = hands.get_mut(&player)?;
        if hand.held.is_some() || hand.charge < needed {
            return None;
        }
        let of_a_kind = |is_rare: bool| {
            let boosts = deck.boosts.iter().copied();
            boosts.filter(move |boost| boost.is_rare() == is_rare)
        };
        let rare = of_a_kind(true).next().filter(|_| hand.is_run_rare());
        if rare.is_some() {
            hand.restart_run();
        }
        let boost = rare.or_else(|| dice.pick(of_a_kind(false)))?;
        hand.charge = 0;
        hand.held = Some(boost);
        Some(Message::to_everyone(Event::PowerGained { player, boost }))
    }

    fn check_use(
        &self,
        boost: Boost,
        team: TeamId,
        player: PlayerId,
        target: Option<PlayerId>,
        cell: Option<Cell>,
        now: Millis,
    ) -> Result<(), Rejection> {
        let target = target.filter(|&target| target != player);
        let is_possible = match boost {
            Boost::Fever | Boost::Reveal | Boost::Spotlight | Boost::Blizzard => true,
            Boost::Shield | Boost::Mirror | Boost::Domino => {
                let is_armed = |hand: &Hand| hand.armed.contains(&boost);
                if self.hand(player).is_some_and(is_armed) {
                    return Err(Rejection::NothingToChange);
                }
                true
            }
            Boost::AutoNotes => {
                if !self.board(team).is_some_and(|board| board.lacks_notes()) {
                    return Err(Rejection::NothingToChange);
                }
                true
            }
            Boost::Wildcard => {
                let is_open = |cell: Cell| {
                    self.board(team)
                        .is_some_and(|board| board.digit(cell).is_none())
                };
                if !cell.is_some_and(is_open) {
                    return Err(Rejection::CellTaken);
                }
                true
            }
            Boost::Counterattack => target.is_some_and(|target| {
                self.hand(target).is_some()
                    && self.is_rival(target, team) != self.is_punished(target, now)
            }),
            Boost::Theft => target.is_some_and(|target| {
                self.is_rival(target, team)
                    && self.hand(target).is_some_and(|hand| hand.held.is_some())
            }),
        };
        is_possible.then_some(()).ok_or(Rejection::WrongTarget)
    }

    fn release(
        &mut self,
        boost: Boost,
        team: TeamId,
        player: PlayerId,
        target: Option<PlayerId>,
        cell: Option<Cell>,
        now: Millis,
    ) -> Vec<Message> {
        match boost {
            Boost::Fever => {
                if let Some(hand) = self.hand_mut(player) {
                    hand.fever_until = Some(now + FEVER);
                }
                Vec::new()
            }
            Boost::Shield | Boost::Mirror | Boost::Domino => {
                if let Some(hand) = self.hand_mut(player) {
                    hand.armed.insert(boost);
                }
                Vec::new()
            }
            Boost::Spotlight => {
                let grid = self.grid(team);
                let easiest = self.pick(easiest_cells(&grid).iter());
                if let Some(hand) = self.hand_mut(player) {
                    hand.spotlight = easiest;
                }
                Vec::new()
            }
            Boost::Reveal => {
                let open = self.grid(team).empty();
                let cell = self.pick(open.iter());
                self.fill(team, player, cell, boost, now)
            }
            Boost::Wildcard => self.fill(team, player, cell, boost, now),
            Boost::Counterattack => target.map_or_else(Vec::new, |target| {
                if self.is_rival(target, team) {
                    self.attack(player, target, now)
                } else {
                    self.relieve(target, now)
                }
            }),
            Boost::Theft => target.map_or_else(Vec::new, |target| self.steal(player, target)),
            Boost::Blizzard => self.freeze_rivals(team, player, now),
            Boost::AutoNotes => self.fill_notes(team, player).unwrap_or_default(),
        }
    }

    fn attack(&mut self, from: PlayerId, to: PlayerId, now: Millis) -> Vec<Message> {
        let mut messages = Vec::new();
        let victim = if self.reflects(to) {
            messages.push(mirrored(to, from));
            if self.is_punished(from, now) {
                return messages;
            }
            from
        } else {
            to
        };
        let Some(team) = self.hand(victim).map(|hand| hand.team) else {
            return messages;
        };
        let mut hazards = Hazard::SENT_TO_RIVALS.to_vec();
        hazards.retain(|&hazard| self.can_strike(team, victim, hazard));
        if let Some(hazard) = self.pick(hazards) {
            messages.extend(self.strike(team, victim, hazard, Some(from), now));
        }
        messages
    }

    fn steal(&mut self, thief: PlayerId, victim: PlayerId) -> Vec<Message> {
        if self.reflects(victim) {
            return vec![mirrored(victim, thief)];
        }
        let Some(boost) = self.hand_mut(victim).and_then(|hand| hand.held.take()) else {
            return Vec::new();
        };
        if let Some(hand) = self.hand_mut(thief) {
            hand.held = Some(boost);
        }
        let gained = Event::PowerGained {
            player: thief,
            boost,
        };
        vec![Message::to_everyone(gained)]
    }

    fn freeze_rivals(&mut self, team: TeamId, player: PlayerId, now: Millis) -> Vec<Message> {
        let rivals: Vec<_> = self
            .hands()
            .filter(|&(rival, _)| self.is_rival(rival, team) && !self.is_punished(rival, now))
            .map(|(rival, _)| rival)
            .collect();
        let mut messages = Vec::new();
        for rival in rivals {
            let victim = if self.reflects(rival) {
                messages.push(mirrored(rival, player));
                player
            } else {
                rival
            };
            let penalty = self.penalties.entry(victim).or_default();
            penalty.frozen_until = penalty.frozen_until.max(now + BLIZZARD);
        }
        messages
    }

    fn relieve(&mut self, mate: PlayerId, now: Millis) -> Vec<Message> {
        if let Some(hand) = self.hand_mut(mate) {
            hand.trouble = None;
        }
        if let Some(penalty) = self.penalties.get_mut(&mate) {
            penalty.frozen_until = penalty.frozen_until.min(now);
        }
        vec![Message::to_everyone(Event::Relieved { player: mate })]
    }

    fn reflects(&mut self, player: PlayerId) -> bool {
        self.hand_mut(player)
            .is_some_and(|hand| hand.armed.remove(&Boost::Mirror))
    }

    fn fill(
        &mut self,
        team: TeamId,
        player: PlayerId,
        cell: Option<Cell>,
        by: Boost,
        now: Millis,
    ) -> Vec<Message> {
        let answer = |cell: Cell| Some((cell, self.puzzle.solution().get(cell)?));
        let Some((cell, digit)) = cell.and_then(answer) else {
            return Vec::new();
        };
        self.solve(team, player, cell, digit, None, Some(by), now)
    }

    fn topple(&mut self, team: TeamId, player: PlayerId, cell: Cell, now: Millis) -> Vec<Message> {
        let is_armed = |hand: &Hand| hand.armed.contains(&Boost::Domino);
        if !self.hand(player).is_some_and(is_armed) {
            return Vec::new();
        }
        let [_, _, block] = cell.houses();
        let open = self.grid(team).empty() & block.cells();
        let Some(next) = self.pick(open.iter()) else {
            return Vec::new();
        };
        if let Some(hand) = self.hand_mut(player) {
            hand.armed.remove(&Boost::Domino);
        }
        self.fill(team, player, Some(next), Boost::Domino, now)
    }
}

fn mirrored(player: PlayerId, from: PlayerId) -> Message {
    Message::to_everyone(Event::PowerBlocked {
        player,
        by: Boost::Mirror,
        from: Some(from),
    })
}
