use proptest::prelude::*;
use sudoku_core::{Cell, CellSet, Digit, Grid, solve};
use sudoku_game::Millis;
use sudoku_game::multiplayer::{
    Audience, Command, ContestView, Event, Mode, PlayerId, PlayerName, Rejection, Room, Settings,
    StageView, TeamId, Update,
};
use sudoku_solver::Level;

const ANA: PlayerId = PlayerId(1);
const LEO: PlayerId = PlayerId(2);
const MIA: PlayerId = PlayerId(3);
const KICKOFF: Millis = Millis::from_secs(3);

fn name(text: &str) -> PlayerName {
    PlayerName::try_from(text.to_owned()).unwrap()
}

fn lobby(mode: Mode, players: &[PlayerId]) -> Room {
    let settings = Settings {
        mode,
        level: Level::Easy,
    };
    let mut room = Room::new(settings, 42);
    for &player in players {
        room.join(player, name("player")).unwrap();
    }
    room
}

fn started(mode: Mode, players: &[PlayerId]) -> Room {
    let mut room = lobby(mode, players);
    for &player in &players[1..] {
        room.handle(player, Command::SetReady { ready: true }, Millis::ZERO)
            .unwrap();
    }
    room.handle(players[0], Command::Start, Millis::ZERO)
        .unwrap();
    room
}

fn contest(room: &Room, player: PlayerId) -> ContestView {
    match room.view(player).unwrap().stage {
        StageView::Playing { contest } | StageView::Finished { contest, .. } => contest,
        StageView::Lobby => panic!("the game has not started"),
    }
}

fn solution(room: &Room, player: PlayerId) -> Grid {
    solve(&contest(room, player).board.grid()).unique().unwrap()
}

fn next_answer(room: &Room, player: PlayerId) -> Command {
    let cell = contest(room, player).board.open().first().unwrap();
    let digit = solution(room, player).get(cell).unwrap();
    Command::Place { cell, digit }
}

fn next_mistake(room: &Room, player: PlayerId) -> Command {
    let cell = contest(room, player).board.open().first().unwrap();
    let answer = solution(room, player).get(cell).unwrap();
    let digit = Digit::all().find(|&digit| digit != answer).unwrap();
    Command::Place { cell, digit }
}

fn answer(room: &mut Room, player: PlayerId, now: Millis) -> Update {
    let command = next_answer(room, player);
    room.handle(player, command, now).unwrap()
}

fn finish(room: &mut Room, player: PlayerId, from: Millis) -> Update {
    let mut now = from;
    loop {
        now += Millis(500);
        let update = answer(room, player, now);
        if matches!(room.view(player).unwrap().stage, StageView::Finished { .. }) {
            return update;
        }
    }
}

fn is_finished(room: &Room) -> bool {
    room.recap().is_ok()
}

#[test]
fn names_are_trimmed_and_validated() {
    assert_eq!(name("  Ana ").as_str(), "Ana");
    for invalid in ["", "   ", "a\nb", &"x".repeat(21)] {
        assert!(PlayerName::try_from(invalid.to_owned()).is_err());
    }
}

#[test]
fn the_first_player_hosts_and_the_role_is_inherited() {
    let mut room = lobby(Mode::Race, &[ANA, LEO]);
    assert_eq!(room.roster().host, Some(ANA));

    room.disconnect(ANA).unwrap();
    assert_eq!(room.roster().host, Some(LEO));

    room.join(ANA, name("Ana")).unwrap();
    assert_eq!(room.roster().host, Some(LEO));

    room.handle(LEO, Command::Leave, Millis::ZERO).unwrap();
    assert_eq!(room.roster().host, Some(ANA));
}

#[test]
fn rooms_have_a_capacity() {
    let mut room = lobby(Mode::Race, &[]);
    for id in 0..u32::from(Room::CAPACITY) {
        room.join(PlayerId(id), name("player")).unwrap();
    }
    assert_eq!(
        room.join(PlayerId(99), name("late")),
        Err(Rejection::RoomFull)
    );
}

#[test]
fn games_start_only_when_everything_is_in_place() {
    let mut room = lobby(Mode::Race, &[ANA]);
    let start = |room: &mut Room, player| room.handle(player, Command::Start, Millis::ZERO);
    assert_eq!(start(&mut room, ANA), Err(Rejection::NeedsRivals));

    room.join(LEO, name("Leo")).unwrap();
    assert_eq!(start(&mut room, LEO), Err(Rejection::HostOnly));
    assert_eq!(start(&mut room, ANA), Err(Rejection::PlayersNotReady));

    let ready = Command::SetReady { ready: true };
    room.handle(LEO, ready, Millis::ZERO).unwrap();
    let together = Command::SwitchTeam { team: TeamId(0) };
    room.handle(LEO, together, Millis::ZERO).unwrap();
    room.handle(LEO, ready, Millis::ZERO).unwrap();
    assert_eq!(start(&mut room, ANA), Err(Rejection::NeedsRivals));

    let apart = Command::SwitchTeam { team: TeamId(1) };
    room.handle(LEO, apart, Millis::ZERO).unwrap();
    room.handle(LEO, ready, Millis::ZERO).unwrap();
    assert!(start(&mut room, ANA).is_ok());
    assert_eq!(room.join(MIA, name("Mia")), Err(Rejection::LobbyOnly));
}

#[test]
fn nobody_plays_during_the_countdown() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let command = next_answer(&room, ANA);
    assert_eq!(
        room.handle(ANA, command, Millis(2_999)),
        Err(Rejection::TooEarly)
    );
    assert!(room.handle(ANA, command, KICKOFF).is_ok());
}

#[test]
fn rivals_in_a_race_never_receive_digits() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let update = answer(&mut room, ANA, KICKOFF);

    let digits: Vec<_> = update
        .messages
        .iter()
        .filter_map(|message| match message.event {
            Event::CellSolved { digit, .. } => Some((message.to, digit.is_some())),
            _ => None,
        })
        .collect();
    assert_eq!(
        digits,
        [
            (Audience::Team(TeamId(0)), true),
            (Audience::Rivals(TeamId(0)), false)
        ]
    );
    assert_eq!(
        room.recipients(Audience::Rivals(TeamId(0)))
            .collect::<Vec<_>>(),
        [LEO]
    );

    let rival = contest(&room, LEO);
    assert_eq!(rival.teams[0].solved.len(), 1);
    assert_eq!(
        rival.board.open(),
        contest(&room, ANA).board.open() | rival.teams[0].solved
    );
}

#[test]
fn mistakes_freeze_the_player_for_longer_each_time() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let mut now = KICKOFF;
    for seconds in [5, 10, 15, 20, 25, 30, 30] {
        let mistake = next_mistake(&room, ANA);
        room.handle(ANA, mistake, now).unwrap();
        let until = now + Millis::from_secs(seconds);
        assert_eq!(contest(&room, ANA).frozen_until, Some(until));

        let command = next_answer(&room, ANA);
        assert_eq!(
            room.handle(ANA, command, Millis(until.0 - 1)),
            Err(Rejection::Frozen { until })
        );
        answer(&mut room, LEO, now);
        now = until;
    }
    assert!(contest(&room, ANA).teams[0].solved.is_empty());
}

#[test]
fn the_first_team_to_fill_its_board_wins_the_race() {
    let mut room = started(Mode::Race, &[ANA, LEO, MIA]);
    answer(&mut room, LEO, KICKOFF);
    let update = finish(&mut room, MIA, KICKOFF);

    let Some(Event::Finished { standings }) = update.messages.last().map(|m| &m.event) else {
        panic!("the race did not finish");
    };
    let order: Vec<_> = standings.iter().map(|s| (s.place, s.team)).collect();
    assert_eq!(order, [(1, TeamId(2)), (2, TeamId(1)), (3, TeamId(0))]);
}

#[test]
fn teammates_share_board_and_notes() {
    let mut room = lobby(Mode::Race, &[ANA, LEO, MIA]);
    let join_ana = Command::SwitchTeam { team: TeamId(0) };
    room.handle(MIA, join_ana, Millis::ZERO).unwrap();
    for player in [LEO, MIA] {
        room.handle(player, Command::SetReady { ready: true }, Millis::ZERO)
            .unwrap();
    }
    room.handle(ANA, Command::Start, Millis::ZERO).unwrap();

    let open = contest(&room, ANA).board.open();
    let noted = open.iter().last().unwrap();
    let note = Command::ToggleNotes {
        cells: CellSet::of(noted),
        digit: Digit::new(5).unwrap(),
    };
    let update = room.handle(ANA, note, KICKOFF).unwrap();
    assert_eq!(update.messages[0].to, Audience::Team(TeamId(0)));
    assert_eq!(contest(&room, MIA).board, contest(&room, ANA).board);
    assert_ne!(contest(&room, LEO).board, contest(&room, ANA).board);

    answer(&mut room, MIA, KICKOFF);
    assert_eq!(contest(&room, MIA).board, contest(&room, ANA).board);
}

#[test]
fn conquest_rewards_whoever_solves_the_cell_first() {
    let mut room = started(Mode::Conquest, &[ANA, LEO]);
    let contested = next_answer(&room, ANA);

    let update = room.handle(ANA, contested, KICKOFF).unwrap();
    let Event::CellSolved {
        award: Some(award), ..
    } = update.messages[0].event
    else {
        panic!("conquest must award points");
    };
    assert!(award.points > 0);
    assert_eq!(
        room.handle(LEO, contested, KICKOFF),
        Err(Rejection::CellTaken)
    );

    let view = contest(&room, LEO);
    assert_eq!(view.teams[0].points, award.points);
    assert_eq!(view.board.grid(), contest(&room, ANA).board.grid());
}

#[test]
fn harder_deductions_are_worth_more_in_conquest() {
    let settings = Settings {
        mode: Mode::Conquest,
        level: Level::Master,
    };
    let mut room = Room::new(settings, 7);
    room.join(ANA, name("Ana")).unwrap();
    room.join(LEO, name("Leo")).unwrap();
    room.handle(LEO, Command::SetReady { ready: true }, Millis::ZERO)
        .unwrap();
    room.handle(ANA, Command::Start, Millis::ZERO).unwrap();
    finish(&mut room, ANA, KICKOFF);

    let awards: Vec<_> = room.recap().unwrap().teams[0]
        .solves
        .iter()
        .filter_map(|solve| solve.award)
        .collect();
    assert_eq!(awards.len(), contest(&room, ANA).teams[0].solved.len());
    assert!(awards.iter().any(|award| award.points == 150));
    assert!(awards.iter().any(|award| award.points == 10));
}

#[test]
fn only_teammates_see_where_a_player_is_looking() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let cell = Cell::new(40).unwrap();
    let update = room.handle(ANA, Command::Aim { cell }, KICKOFF).unwrap();

    let [message] = &update.messages[..] else {
        panic!("a single message was expected");
    };
    assert_eq!(message.to, Audience::Team(TeamId(0)));
    assert_eq!(message.event, Event::Aimed { player: ANA, cell });
    assert!(message.event.is_fleeting());
}

#[test]
fn coop_puts_everyone_on_one_board() {
    let mut room = started(Mode::Coop, &[ANA, LEO]);
    assert_eq!(
        room.handle(LEO, Command::SwitchTeam { team: TeamId(1) }, KICKOFF),
        Err(Rejection::LobbyOnly)
    );
    answer(&mut room, ANA, KICKOFF);
    answer(&mut room, LEO, KICKOFF);
    assert_eq!(contest(&room, ANA).teams[0].solved.len(), 2);

    finish(&mut room, LEO, KICKOFF);
    assert!(is_finished(&room));
}

#[test]
fn leaving_hands_the_win_to_the_last_team() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    answer(&mut room, ANA, KICKOFF);
    let update = room.handle(ANA, Command::Leave, KICKOFF).unwrap();

    let Some(Event::Finished { standings }) = update.messages.last().map(|m| &m.event) else {
        panic!("the race did not finish");
    };
    assert_eq!(standings[0].team, TeamId(1));
    assert!(standings[1].forfeited);
    assert!(room.recap().unwrap().turning_point.is_none());
    assert_eq!(room.view(ANA), Err(Rejection::UnknownPlayer));
}

#[test]
fn losing_the_connection_keeps_the_seat() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    answer(&mut room, LEO, KICKOFF);
    let before = contest(&room, LEO);

    room.disconnect(LEO).unwrap();
    assert!(!is_finished(&room));
    room.join(LEO, name("Leo")).unwrap();
    assert_eq!(contest(&room, LEO), before);
}

#[test]
fn rematches_use_a_new_puzzle() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let first = contest(&room, ANA).board;
    assert_eq!(
        room.handle(ANA, Command::BackToLobby, KICKOFF),
        Err(Rejection::StillPlaying)
    );
    finish(&mut room, ANA, KICKOFF);

    room.handle(ANA, Command::BackToLobby, KICKOFF).unwrap();
    room.handle(LEO, Command::SetReady { ready: true }, KICKOFF)
        .unwrap();
    room.handle(ANA, Command::Start, KICKOFF).unwrap();
    assert_ne!(contest(&room, ANA).board, first);
}

#[test]
fn recaps_show_when_the_race_was_decided() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    for second in 4..10 {
        answer(&mut room, LEO, Millis::from_secs(second));
    }
    for second in 10..17 {
        answer(&mut room, ANA, Millis::from_secs(second));
    }
    finish(&mut room, ANA, Millis::from_secs(17));

    let turning_point = room.recap().unwrap().turning_point.unwrap();
    assert_eq!(turning_point.winner, TeamId(0));
    assert_eq!(turning_point.runner_up, TeamId(1));
    assert_eq!(turning_point.at, Millis::from_secs(13));
    assert!(turning_point.runner_up_needed.is_some());
}

fn modes() -> impl Strategy<Value = Mode> {
    prop::sample::select(vec![Mode::Race, Mode::Conquest, Mode::Coop])
}

fn commands() -> impl Strategy<Value = Command> {
    let cells = (0u8..81).prop_map(|index| Cell::new(index).unwrap());
    let digits = (1u8..=9).prop_map(|value| Digit::new(value).unwrap());
    prop_oneof![
        8 => (cells.clone(), digits.clone()).prop_map(|(cell, digit)| Command::Place { cell, digit }),
        3 => (cells.clone(), digits).prop_map(|(cell, digit)| Command::ToggleNotes {
            cells: CellSet::of(cell),
            digit,
        }),
        1 => cells.clone().prop_map(|cell| Command::Ping { cell }),
        1 => cells.prop_map(|cell| Command::Aim { cell }),
        3 => any::<bool>().prop_map(|ready| Command::SetReady { ready }),
        1 => (0u8..20).prop_map(|team| Command::SwitchTeam { team: TeamId(team) }),
        3 => Just(Command::Start),
        1 => Just(Command::BackToLobby),
        1 => Just(Command::Leave),
        1 => modes().prop_map(|mode| {
            Command::Configure { settings: Settings { mode, level: Level::Beginner } }
        }),
    ]
}

proptest! {
    #![proptest_config(ProptestConfig::with_cases(200))]

    #[test]
    fn rooms_stay_consistent_under_any_traffic(
        mode in modes(),
        in_progress: bool,
        traffic in prop::collection::vec((1u32..5, commands(), 0u64..8_000, 0u8..12), 1..120),
    ) {
        let open_room = if in_progress { started } else { lobby };
        let mut room = open_room(mode, &[ANA, LEO, MIA]);
        let mut now = Millis::ZERO;
        for (player, command, delay, connection) in traffic {
            let player = PlayerId(player);
            now += Millis(delay);
            let before = room.clone();
            let outcome = match connection {
                0 => room.disconnect(player),
                1 | 2 => room.join(player, name("player")),
                _ => room.handle(player, command, now),
            };
            if let Ok(update) = outcome {
                prop_assert_eq!(update.version, before.version() + 1);
            } else {
                prop_assert_eq!(&room, &before);
            }

            let roster = room.roster();
            prop_assert_eq!(roster.host.is_none(), room.recipients(Audience::Everyone).next().is_none());
            for member in room.recipients(Audience::Everyone) {
                prop_assert!(room.view(member).is_ok());
            }

            let json = serde_json::to_string(&room).unwrap();
            prop_assert_eq!(serde_json::from_str::<Room>(&json).unwrap(), room.clone());
        }
    }
}
