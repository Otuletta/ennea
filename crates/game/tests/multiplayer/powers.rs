use std::collections::BTreeSet;

use proptest::prelude::*;
use sudoku_core::{Cell, CellSet, Digit};
use sudoku_game::Millis;
use sudoku_game::multiplayer::*;
use sudoku_solver::Level;

use crate::support::*;

const MODES: [Mode; 7] = [
    Mode::Race,
    Mode::Duel,
    Mode::Conquest,
    Mode::Lines,
    Mode::Survival,
    Mode::Sprint,
    Mode::Coop,
];
const OPENING: Millis = Millis::from_secs(6);
const CALM: Millis = Millis::from_secs(31);

fn charged(mode: Mode, players: &[PlayerId], seed: u64) -> Room {
    let settings = Settings {
        mode,
        level: Level::Easy,
        powers: true,
    };
    start(lobby_with(settings, players, seed), players)
}

fn powers(room: &Room) -> PowersView {
    contest(room, ANA).powers.unwrap()
}

fn hand(room: &Room, player: PlayerId) -> HandView {
    let hands = powers(room).hands;
    hands
        .into_iter()
        .find(|hand| hand.player == player)
        .unwrap()
}

fn events(update: &Update) -> impl Iterator<Item = &Event> {
    update.messages.iter().map(|message| &message.event)
}

fn solve_some(room: &mut Room, player: PlayerId, count: usize, from: Millis) -> Millis {
    let mut now = from;
    for _ in 0..count {
        now += Millis(200);
        answer(room, player, now);
    }
    now
}

fn mistake(room: &mut Room, player: PlayerId, now: Millis) -> Update {
    let command = next_mistake(room, player);
    room.handle(player, command, now).unwrap()
}

fn jot(room: &mut Room, player: PlayerId, now: Millis) {
    let command = Command::ToggleNotes {
        cells: contest(room, player).board.open(),
        digit: Digit::new(5).unwrap(),
    };
    room.handle(player, command, now).unwrap();
}

fn spend(
    room: &mut Room,
    player: PlayerId,
    target: Option<PlayerId>,
    now: Millis,
) -> Result<Update, Rejection> {
    let cell = contest(room, player).board.open().first();
    room.handle(
        player,
        Command::UsePower {
            player: target,
            cell,
        },
        now,
    )
}

fn wait(room: &mut Room, until: Millis) -> Vec<Event> {
    let mut seen = Vec::new();
    while let Some(due) = room.next_tick().filter(|&due| due <= until) {
        let update = room.tick(due).unwrap();
        seen.extend(update.messages.into_iter().map(|message| message.event));
    }
    seen
}

fn struck_by(mode: Mode, wanted: Hazard, players: &[PlayerId]) -> (Room, Millis) {
    (0..4_000)
        .find_map(|seed| {
            let mut room = charged(mode, players, seed);
            if !powers(&room).deck.hazards.contains(&wanted) {
                return None;
            }
            let now = solve_some(&mut room, ANA, 5, OPENING);
            jot(&mut room, ANA, now);
            mistake(&mut room, ANA, now);
            let now = now + Millis::from_secs(12);
            let update = mistake(&mut room, ANA, now);
            let is_struck = events(&update)
                .any(|event| matches!(event, Event::Punished { hazard, .. } if *hazard == wanted));
            is_struck.then_some((room, now))
        })
        .unwrap()
}

fn holding(mode: Mode, wanted: Boost, players: &[PlayerId]) -> (Room, Millis) {
    (0..4_000)
        .find_map(|seed| {
            let mut room = charged(mode, players, seed);
            if !powers(&room).deck.boosts.contains(&wanted) {
                return None;
            }
            let mut now = OPENING;
            if wanted.is_rare() {
                now = solve_some(&mut room, ANA, 8, now);
                spend(&mut room, ANA, None, now).ok()?;
            }
            now = solve_some(&mut room, ANA, 8, now);
            (hand(&room, ANA).held == Some(wanted)).then_some((room, now))
        })
        .unwrap()
}

#[test]
fn a_game_deals_three_hazards_and_three_boosts() {
    let mut hazards = BTreeSet::new();
    let mut boosts = BTreeSet::new();
    for mode in MODES {
        for seed in 0..300 {
            let deck = powers(&charged(mode, &[ANA, LEO], seed)).deck;
            assert_eq!((deck.hazards.len(), deck.boosts.len()), (3, 3));
            assert!(deck.boosts.iter().filter(|boost| boost.is_rare()).count() <= 1);
            if !matches!(mode, Mode::Duel | Mode::Conquest) {
                assert!(!deck.hazards.contains(&Hazard::Debt));
            }
            if mode == Mode::Coop {
                for boost in [Boost::Mirror, Boost::Theft, Boost::Blizzard] {
                    assert!(!deck.boosts.contains(&boost));
                }
            }
            hazards.extend(deck.hazards.iter().map(|hazard| format!("{hazard:?}")));
            boosts.extend(deck.boosts);
        }
    }
    assert_eq!(hazards.len(), Hazard::ALL.len());
    assert_eq!(boosts.len(), Boost::ALL.len());
}

#[test]
fn strangers_play_without_powers() {
    let settings = Settings {
        mode: Mode::Race,
        level: Level::Easy,
        powers: true,
    };
    let room = Room::new(settings, Access::World, 1);
    assert!(!room.roster().settings.powers);
}

#[test]
fn rooms_without_powers_only_freeze() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    assert_eq!(contest(&room, ANA).powers, None);
    solve_some(&mut room, ANA, 9, OPENING);
    let mut now = Millis::from_secs(10);
    for _ in 0..4 {
        let update = mistake(&mut room, ANA, now);
        assert_eq!(update.messages.len(), 1);
        now += CALM;
    }
    assert_eq!(spend(&mut room, ANA, None, now), Err(Rejection::NoPower));
}

#[test]
fn the_first_mistake_freezes_and_the_next_one_draws_a_hazard() {
    for seed in 0..100 {
        let mut room = charged(Mode::Race, &[ANA, LEO], seed);
        let deck = powers(&room).deck;
        let now = solve_some(&mut room, ANA, 3, OPENING);
        jot(&mut room, ANA, now);
        let update = mistake(&mut room, ANA, now);
        assert!(events(&update).all(|event| !matches!(event, Event::Punished { .. })));
        assert!(contest(&room, ANA).frozen_until.unwrap() > now);

        let now = now + Millis::from_secs(12);
        let update = mistake(&mut room, ANA, now);
        let struck = events(&update).find_map(|event| match event {
            Event::Punished { hazard, .. } => Some(*hazard),
            _ => None,
        });
        assert!(deck.hazards.contains(&struck.unwrap()));
    }
}

#[test]
fn guessing_in_a_hurry_only_freezes() {
    let mut room = charged(Mode::Race, &[ANA, LEO], 3);
    mistake(&mut room, ANA, OPENING);
    let update = mistake(&mut room, ANA, OPENING + Millis::from_secs(6));
    assert!(matches!(
        update.messages[0].event,
        Event::MistakeMade {
            frozen_until: Some(_),
            ..
        }
    ));
}

#[test]
fn burning_takes_a_few_own_digits_and_stops_with_an_answer() {
    let (room, now) = struck_by(Mode::Race, Hazard::Burn, &[ANA, LEO]);
    let before = contest(&room, ANA);

    let mut burnt = room.clone();
    wait(&mut burnt, now + Millis::from_secs(30));
    let view = contest(&burnt, ANA);
    assert_eq!(view.members[0].solved.len(), 2);
    assert_eq!(view.score.digits, before.score.digits);
    let burnt_cells = view.board.open() - before.board.open();
    assert!(burnt_cells.is_subset(before.members[0].solved));
    assert_eq!(hand(&burnt, ANA).trouble, None);

    let mut saved = room;
    wait(&mut saved, now + Millis::from_secs(4));
    answer(&mut saved, ANA, now + Millis::from_secs(5));
    wait(&mut saved, now + Millis::from_secs(9));
    assert_eq!(hand(&saved, ANA).trouble, None);
    assert_eq!(contest(&saved, ANA).members[0].solved.len(), 5);
}

#[test]
fn a_burnt_digit_pays_only_once() {
    let (mut room, now) = struck_by(Mode::Conquest, Hazard::Burn, &[ANA, LEO]);
    let before = contest(&room, ANA);
    wait(&mut room, now + Millis::from_secs(4));
    let after = contest(&room, ANA);
    let burnt = after.board.open() - before.board.open();
    assert_eq!(burnt.len(), 1);
    assert_eq!(contest(&room, LEO).board.open(), after.board.open());

    let cell = burnt.first().unwrap();
    let digit = solution(&room, LEO).get(cell).unwrap();
    let update = room
        .handle(
            LEO,
            Command::Place { cell, digit },
            now + Millis::from_secs(5),
        )
        .unwrap();
    assert!(matches!(
        update.messages[0].event,
        Event::CellSolved { award: None, .. }
    ));
}

#[test]
fn a_locked_block_takes_no_digits() {
    let (mut room, now) = struck_by(Mode::Race, Hazard::Lock, &[ANA, LEO]);
    let Some(Trouble::Lock { block, until }) = hand(&room, ANA).trouble else {
        panic!("nothing is locked");
    };
    let open = contest(&room, ANA).board.open();
    let cell = open.iter().find(|cell| cell.block() == block).unwrap();
    let digit = solution(&room, ANA).get(cell).unwrap();
    let place = Command::Place { cell, digit };
    assert_eq!(
        room.handle(ANA, place.clone(), now + Millis(1)),
        Err(Rejection::Locked { until })
    );
    assert!(room.handle(ANA, place, until).is_ok());
}

#[test]
fn a_bomb_is_defused_in_time_or_takes_two_digits() {
    let (room, now) = struck_by(Mode::Race, Hazard::Bomb, &[ANA, LEO]);
    let Some(Trouble::Bomb { cell, until }) = hand(&room, ANA).trouble else {
        panic!("there is no bomb");
    };
    assert!(room.next_tick().unwrap() <= until);

    let mut defused = room.clone();
    let digit = solution(&room, ANA).get(cell).unwrap();
    let update = defused
        .handle(ANA, Command::Place { cell, digit }, now + Millis(500))
        .unwrap();
    assert!(events(&update).any(|event| matches!(event, Event::Relieved { player: ANA })));
    assert_eq!(hand(&defused, ANA).trouble, None);

    let mut exploded = room.clone();
    let seen = wait(&mut exploded, until);
    assert!(seen.iter().any(|event| matches!(
        event,
        Event::CellsLost { cells, to: Hazard::Bomb, .. } if cells.len() == 2
    )));

    let mut hurried = room;
    let update = mistake(&mut hurried, ANA, now + Millis(500));
    assert!(events(&update).any(|event| matches!(event, Event::CellsLost { .. })));
}

#[test]
fn amnesia_wipes_the_notes_of_a_block() {
    let (mut room, now) = struck_by(Mode::Race, Hazard::Amnesia, &[ANA, LEO]);
    let view = contest(&room, ANA);
    let blank = |cell: &Cell| view.board.notes(*cell).is_empty();
    let blocks: BTreeSet<_> = view
        .board
        .open()
        .iter()
        .filter(blank)
        .map(Cell::block)
        .collect();
    assert_eq!(blocks.len(), 1);
    assert_eq!(hand(&room, ANA).trouble, None);
    answer(&mut room, ANA, now + Millis(500));
}

#[test]
fn thin_ice_doubles_the_next_freeze() {
    let (mut room, now) = struck_by(Mode::Race, Hazard::ThinIce, &[ANA, LEO]);
    let now = now + Millis::from_secs(11);
    mistake(&mut room, ANA, now);
    assert_eq!(
        contest(&room, ANA).frozen_until,
        Some(now + Millis::from_secs(20))
    );
}

#[test]
fn a_debt_leaves_three_answers_without_points() {
    let (mut room, now) = struck_by(Mode::Duel, Hazard::Debt, &[ANA, LEO]);
    let before = contest(&room, ANA).score.digits;
    let now = solve_some(&mut room, ANA, 3, now);
    assert_eq!(contest(&room, ANA).score.digits, before);
    assert_eq!(hand(&room, ANA).trouble, None);
    solve_some(&mut room, ANA, 1, now);
    assert!(contest(&room, ANA).score.digits > before);
}

#[test]
fn eight_answers_in_a_row_give_a_power() {
    let mut room = charged(Mode::Race, &[ANA, LEO], 5);
    solve_some(&mut room, LEO, 1, OPENING);
    let now = solve_some(&mut room, ANA, 7, OPENING);
    let before = hand(&room, ANA);
    assert_eq!((before.held, before.charge, before.needed), (None, 7, 8));

    let update = answer(&mut room, ANA, now + Millis(200));
    assert!(events(&update).any(|event| matches!(event, Event::PowerGained { player: ANA, .. })));
    let after = hand(&room, ANA);
    assert!(after.held.is_some_and(|boost| !boost.is_rare()));
    assert_eq!(after.charge, 0);
    assert_eq!(hand(&room, LEO).needed, 5);
}

#[test]
fn a_mistake_empties_the_charge() {
    let mut room = charged(Mode::Race, &[ANA, LEO], 5);
    let now = solve_some(&mut room, ANA, 7, OPENING);
    mistake(&mut room, ANA, now);
    assert_eq!(hand(&room, ANA).charge, 0);
}

#[test]
fn fever_doubles_the_points() {
    let (mut room, now) = holding(Mode::Duel, Boost::Fever, &[ANA, LEO]);
    let mut calm = room.clone();
    let expected = award_in(&answer(&mut calm, ANA, now + Millis(1)));
    spend(&mut room, ANA, None, now).unwrap();
    let doubled = award_in(&answer(&mut room, ANA, now + Millis(1)));
    assert_eq!(doubled.multiplier, expected.multiplier * 2);
}

#[test]
fn some_boosts_fill_a_cell_without_paying() {
    for boost in [Boost::Reveal, Boost::Wildcard] {
        let (mut room, now) = holding(Mode::Race, boost, &[ANA, LEO]);
        let before = contest(&room, ANA);
        let update = spend(&mut room, ANA, None, now).unwrap();
        assert!(events(&update).any(|event| matches!(
            event,
            Event::CellSolved { award: None, by: Some(by), .. } if *by == boost
        )));
        let after = contest(&room, ANA);
        assert_eq!(after.board.open().len() + 1, before.board.open().len());
        assert_eq!(after.score.digits, before.score.digits);
        assert_eq!(after.score.multiplier, before.score.multiplier);
    }
}

#[test]
fn a_shield_forgives_one_mistake() {
    let (mut room, now) = holding(Mode::Race, Boost::Shield, &[ANA, LEO]);
    spend(&mut room, ANA, None, now).unwrap();
    let multiplier = contest(&room, ANA).score.multiplier;
    let update = mistake(&mut room, ANA, now);
    assert!(matches!(
        update.messages[0].event,
        Event::MistakeMade {
            frozen_until: None,
            ..
        }
    ));
    assert_eq!(contest(&room, ANA).score.multiplier, multiplier);
    assert!(hand(&room, ANA).armed.is_empty());

    mistake(&mut room, ANA, now);
    assert!(contest(&room, ANA).frozen_until.unwrap() > now);
}

#[test]
fn the_spotlight_stays_until_its_cell_is_solved() {
    let (mut room, now) = holding(Mode::Race, Boost::Spotlight, &[ANA, LEO]);
    spend(&mut room, ANA, None, now).unwrap();
    let cell = hand(&room, ANA).spotlight.unwrap();
    let digit = solution(&room, ANA).get(cell).unwrap();
    room.handle(ANA, Command::Place { cell, digit }, now)
        .unwrap();
    assert_eq!(hand(&room, ANA).spotlight, None);
}

#[test]
fn counterattacks_only_reach_rivals_in_the_clear() {
    let (mut room, now) = holding(Mode::Race, Boost::Counterattack, &[ANA, LEO]);
    for target in [None, Some(ANA), Some(MIA)] {
        assert_eq!(
            spend(&mut room, ANA, target, now),
            Err(Rejection::WrongTarget)
        );
    }
    let mut busy = room.clone();
    mistake(&mut busy, LEO, now);
    assert_eq!(
        spend(&mut busy, ANA, Some(LEO), now),
        Err(Rejection::WrongTarget)
    );

    let update = spend(&mut room, ANA, Some(LEO), now).unwrap();
    assert!(events(&update).any(|event| matches!(
        event,
        Event::Punished {
            player: LEO,
            from: Some(ANA),
            ..
        }
    )));
    assert!(hand(&room, LEO).trouble.is_some());
}

#[test]
fn a_counterattack_helps_a_teammate_out() {
    let (mut room, now) = holding(Mode::Coop, Boost::Counterattack, &[ANA, LEO]);
    assert_eq!(
        spend(&mut room, ANA, Some(LEO), now),
        Err(Rejection::WrongTarget)
    );
    mistake(&mut room, LEO, now);
    spend(&mut room, ANA, Some(LEO), now + Millis(1)).unwrap();
    assert!(
        room.handle(LEO, next_answer(&room, LEO), now + Millis(2))
            .is_ok()
    );
}

#[test]
fn a_mirror_returns_the_attack() {
    let (mut room, now) = (0..4_000)
        .find_map(|seed| {
            let mut room = charged(Mode::Race, &[ANA, LEO], seed);
            solve_some(&mut room, ANA, 8, OPENING);
            let now = solve_some(&mut room, LEO, 8, OPENING);
            let is_match = hand(&room, ANA).held == Some(Boost::Counterattack)
                && hand(&room, LEO).held == Some(Boost::Mirror);
            is_match.then_some((room, now))
        })
        .unwrap();
    spend(&mut room, LEO, None, now).unwrap();
    let update = spend(&mut room, ANA, Some(LEO), now).unwrap();
    assert!(events(&update).any(|event| matches!(
        event,
        Event::PowerBlocked {
            player: LEO,
            by: Boost::Mirror,
            from: Some(ANA)
        }
    )));
    assert!(hand(&room, ANA).trouble.is_some());
    assert_eq!(hand(&room, LEO).trouble, None);
}

#[test]
fn a_theft_takes_the_power_a_rival_keeps() {
    let (mut room, now) = holding(Mode::Race, Boost::Theft, &[ANA, LEO]);
    assert_eq!(
        spend(&mut room, ANA, Some(LEO), now),
        Err(Rejection::WrongTarget)
    );
    let now = solve_some(&mut room, LEO, 8, now);
    let loot = hand(&room, LEO).held;
    assert!(loot.is_some());
    spend(&mut room, ANA, Some(LEO), now).unwrap();
    assert_eq!(hand(&room, ANA).held, loot);
    assert_eq!(hand(&room, LEO).held, None);
}

#[test]
fn a_domino_answers_another_cell_of_the_block() {
    let (mut room, now) = holding(Mode::Race, Boost::Domino, &[ANA, LEO]);
    spend(&mut room, ANA, None, now).unwrap();
    let before = contest(&room, ANA).board.open();
    let update = answer(&mut room, ANA, now + Millis(1));
    let solved = before - contest(&room, ANA).board.open();
    let blocks: BTreeSet<_> = solved.iter().map(Cell::block).collect();
    assert_eq!((solved.len(), blocks.len()), (2, 1));
    assert!(events(&update).any(|event| matches!(
        event,
        Event::CellSolved {
            by: Some(Boost::Domino),
            ..
        }
    )));
    assert!(hand(&room, ANA).armed.is_empty());
}

#[test]
fn a_blizzard_freezes_every_rival() {
    let (mut room, now) = holding(Mode::Race, Boost::Blizzard, &[ANA, LEO, MIA]);
    spend(&mut room, ANA, None, now).unwrap();
    for rival in [LEO, MIA] {
        assert_eq!(
            contest(&room, rival).frozen_until,
            Some(now + Millis::from_secs(3))
        );
    }
    assert!(room.handle(ANA, next_answer(&room, ANA), now).is_ok());

    let now = now + Millis::from_secs(4);
    let update = mistake(&mut room, LEO, now);
    assert!(events(&update).all(|event| !matches!(event, Event::Punished { .. })));
}

#[test]
fn automatic_notes_fill_the_cells_of_the_team() {
    let (mut room, now) = holding(Mode::Race, Boost::AutoNotes, &[ANA, LEO]);
    let update = spend(&mut room, ANA, None, now).unwrap();
    let notes = update
        .messages
        .iter()
        .find(|message| matches!(message.event, Event::NotesChanged { .. }))
        .unwrap();
    assert_eq!(notes.to, Audience::Team(TeamId(0)));

    let board = contest(&room, ANA).board;
    let solution = solution(&room, ANA);
    for cell in board.open().iter() {
        assert!(board.notes(cell).contains(solution.get(cell).unwrap()));
    }
    assert_eq!(hand(&room, ANA).held, None);
}

#[test]
fn automatic_notes_are_kept_while_no_cell_lacks_them() {
    let (mut room, now) = holding(Mode::Race, Boost::AutoNotes, &[ANA, LEO]);
    jot(&mut room, ANA, now);
    assert_eq!(
        spend(&mut room, ANA, None, now),
        Err(Rejection::NothingToChange)
    );
    assert_eq!(hand(&room, ANA).held, Some(Boost::AutoNotes));
}

#[test]
fn the_golden_cell_pays_whoever_gets_there_first() {
    let mut room = charged(Mode::Race, &[ANA, LEO], 9);
    let due = room.next_tick().unwrap();
    assert!(due >= OPENING + Millis::from_secs(20));
    room.tick(due).unwrap();
    let cell = powers(&room).golden.unwrap();
    assert!(contest(&room, LEO).board.open().contains(cell));

    let digit = solution(&room, LEO).get(cell).unwrap();
    let update = room
        .handle(LEO, Command::Place { cell, digit }, due)
        .unwrap();
    assert!(events(&update).any(|event| matches!(event, Event::GoldenTaken { player: LEO, .. })));
    assert!(hand(&room, LEO).held.is_some());
    assert_eq!(powers(&room).golden, None);
    assert!(room.next_tick().unwrap() > due);
}

#[test]
fn whoever_leaves_takes_their_powers_away() {
    let mut room = charged(Mode::Race, &[ANA, LEO, MIA], 9);
    room.handle(LEO, Command::Leave, OPENING).unwrap();
    let players: Vec<_> = powers(&room).hands.iter().map(|hand| hand.player).collect();
    assert_eq!(players, [ANA, MIA]);
}

fn traffic() -> impl Strategy<Value = (u32, Option<u32>, bool, u64)> {
    (
        1u32..5,
        prop::option::weighted(0.3, 1u32..5),
        prop::bool::weighted(0.75),
        0u64..9_000,
    )
}

proptest! {
    #![proptest_config(ProptestConfig::with_cases(150))]

    #[test]
    fn powers_never_break_a_game(
        mode in prop::sample::select(MODES.to_vec()),
        seed in any::<u64>(),
        traffic in prop::collection::vec(traffic(), 1..160),
    ) {
        let players: Vec<_> = (1..5).map(PlayerId).collect();
        let mut room = charged(mode, &players, seed);
        let givens = CellSet::ALL - contest(&room, ANA).board.open();
        let answers = solution(&room, ANA);
        let mut now = OPENING;
        for (player, target, is_right, delay) in traffic {
            let player = PlayerId(player);
            now += Millis(delay);
            if let Some(due) = room.next_tick().filter(|&due| due <= now) {
                room.tick(due).unwrap();
                prop_assert!(room.next_tick().is_none_or(|next| next > due));
            }
            if is_finished(&room) {
                break;
            }
            let _ = match target {
                Some(target) => spend(&mut room, player, Some(PlayerId(target)), now),
                None if is_right => room.handle(player, next_answer(&room, player), now),
                None => room.handle(player, next_mistake(&room, player), now),
            };

            for player in &players {
                let view = contest(&room, *player);
                let open = view.board.open();
                prop_assert!(givens.is_disjoint(open));
                prop_assert!(view.board.grid().placed().all(|(cell, digit)| answers.get(cell) == Some(digit)));
                let earned: u32 = view.members.iter().map(|member| member.points).sum();
                prop_assert_eq!(view.score.digits, earned);
                let solved = view.members.iter().fold(CellSet::EMPTY, |all, member| all | member.solved);
                prop_assert!(solved.is_disjoint(open));
                let powers = view.powers.unwrap();
                for hand in &powers.hands {
                    prop_assert!(hand.charge <= Digit::COUNT as u32);
                    let is_dealt = |boost| powers.deck.boosts.contains(&boost);
                    prop_assert!(hand.held.is_none_or(is_dealt));
                }
            }
            let json = serde_json::to_string(&room).unwrap();
            prop_assert_eq!(serde_json::from_str::<Room>(&json).unwrap(), room.clone());
        }
    }
}
