use proptest::prelude::*;
use sudoku_core::{Cell, CellSet, Digit, Grid, solve};
use sudoku_game::multiplayer::{
    Access, Audience, ChatText, Command, ContestView, Event, Message, Mode, PlayerId, PlayerName,
    Reaction, Rejection, Room, Settings, StageView, Standing, TeamId, Update,
};
use sudoku_game::{Award, Millis};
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
    let mut room = Room::new(settings, Access::Invited, 42);
    for &player in players {
        room.join(player, name("player"), Millis::ZERO).unwrap();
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

fn award_in(update: &Update) -> Award {
    match update.messages[0].event {
        Event::CellSolved {
            award: Some(award), ..
        } => award,
        _ => panic!("the digit paid nothing"),
    }
}

fn standings(room: &Room) -> Vec<Standing> {
    match room.view(ANA).unwrap().stage {
        StageView::Finished { standings, .. } => standings,
        _ => panic!("the game did not finish"),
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

    room.disconnect(ANA, Millis::ZERO).unwrap();
    assert_eq!(room.roster().host, Some(LEO));

    room.join(ANA, name("Ana"), Millis::ZERO).unwrap();
    assert_eq!(room.roster().host, Some(LEO));

    room.handle(LEO, Command::Leave, Millis::ZERO).unwrap();
    assert_eq!(room.roster().host, Some(ANA));
}

#[test]
fn rooms_have_a_capacity() {
    let mut room = lobby(Mode::Race, &[]);
    for id in 0..u32::from(Room::CAPACITY) {
        room.join(PlayerId(id), name("player"), Millis::ZERO)
            .unwrap();
    }
    assert_eq!(
        room.join(PlayerId(99), name("late"), Millis::ZERO),
        Err(Rejection::RoomFull)
    );
}

#[test]
fn everyone_in_a_full_room_can_play_on_their_own() {
    let players: Vec<_> = (0..u32::from(Room::CAPACITY)).map(PlayerId).collect();
    let room = started(Mode::Race, &players);
    assert_eq!(contest(&room, players[15]).teams.len(), players.len());
}

#[test]
fn the_host_can_pass_the_role_to_somebody_present() {
    let mut room = lobby(Mode::Race, &[ANA, LEO, MIA]);
    let mut pass = |from, player| room.handle(from, Command::PassHost { player }, Millis::ZERO);
    assert_eq!(pass(LEO, LEO), Err(Rejection::HostOnly));
    assert_eq!(pass(ANA, ANA), Err(Rejection::NothingToChange));
    assert_eq!(pass(ANA, PlayerId(9)), Err(Rejection::UnknownPlayer));

    pass(ANA, MIA).unwrap();
    assert_eq!(pass(ANA, LEO), Err(Rejection::HostOnly));
    assert_eq!(room.roster().host, Some(MIA));

    room.disconnect(LEO, Millis::ZERO).unwrap();
    assert_eq!(
        room.handle(MIA, Command::PassHost { player: LEO }, Millis::ZERO),
        Err(Rejection::UnknownPlayer)
    );
}

#[test]
fn only_the_host_kicks() {
    let mut room = lobby(Mode::Race, &[ANA, LEO, MIA]);
    let mut kick = |from, player| room.handle(from, Command::Kick { player }, Millis::ZERO);
    assert_eq!(kick(LEO, MIA), Err(Rejection::HostOnly));
    assert_eq!(kick(ANA, ANA), Err(Rejection::NothingToChange));

    kick(ANA, LEO).unwrap();
    assert_eq!(kick(ANA, LEO), Err(Rejection::UnknownPlayer));
    assert_eq!(room.roster().players.len(), 2);
    assert_eq!(room.view(LEO), Err(Rejection::UnknownPlayer));
}

#[test]
fn kicking_the_last_rival_ends_the_game() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let update = room
        .handle(ANA, Command::Kick { player: LEO }, KICKOFF)
        .unwrap();
    assert!(matches!(
        update.messages.last().unwrap().event,
        Event::Finished { .. }
    ));
    assert!(standings(&room)[1].forfeited);
}

#[test]
fn games_start_only_when_everything_is_in_place() {
    let mut room = lobby(Mode::Race, &[ANA]);
    let start = |room: &mut Room, player| room.handle(player, Command::Start, Millis::ZERO);
    assert_eq!(start(&mut room, ANA), Err(Rejection::NeedsRivals));

    room.join(LEO, name("Leo"), Millis::ZERO).unwrap();
    assert_eq!(start(&mut room, LEO), Err(Rejection::HostOnly));
    assert_eq!(start(&mut room, ANA), Err(Rejection::PlayersNotReady));

    let ready = Command::SetReady { ready: true };
    room.handle(LEO, ready.clone(), Millis::ZERO).unwrap();
    let together = Command::SwitchTeam { team: TeamId(0) };
    room.handle(LEO, together, Millis::ZERO).unwrap();
    room.handle(LEO, ready.clone(), Millis::ZERO).unwrap();
    assert_eq!(start(&mut room, ANA), Err(Rejection::NeedsRivals));

    let apart = Command::SwitchTeam { team: TeamId(1) };
    room.handle(LEO, apart, Millis::ZERO).unwrap();
    room.handle(LEO, ready, Millis::ZERO).unwrap();
    assert!(start(&mut room, ANA).is_ok());
    assert_eq!(
        room.join(MIA, name("Mia"), Millis::ZERO),
        Err(Rejection::LobbyOnly)
    );
}

#[test]
fn nobody_plays_during_the_countdown() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let command = next_answer(&room, ANA);
    assert_eq!(
        room.handle(ANA, command.clone(), Millis(2_999)),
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
    assert_eq!(contest(&room, ANA).score.total, 0);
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

    let award = award_in(&room.handle(ANA, contested.clone(), KICKOFF).unwrap());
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
fn every_mode_pays_and_multiplies_the_streak() {
    for (mode, double_after) in [
        (Mode::Race, 10),
        (Mode::Duel, 10),
        (Mode::Conquest, 5),
        (Mode::Lines, 5),
        (Mode::Survival, 10),
        (Mode::Coop, 10),
    ] {
        let mut room = started(mode, &[ANA, LEO]);
        let mut earned = 0;
        for solved in 0..=double_after {
            let score = contest(&room, ANA).score;
            assert_eq!(score.multiplier, 1 + u32::from(solved == double_after));
            let award = award_in(&answer(&mut room, ANA, KICKOFF));
            assert_eq!(award.multiplier, score.multiplier, "{mode:?}");
            earned += award.points * award.multiplier;
            assert_eq!(contest(&room, ANA).score.total, earned);
        }

        let slip = next_mistake(&room, ANA);
        room.handle(ANA, slip, KICKOFF).unwrap();
        let score = contest(&room, ANA).score;
        assert_eq!((score.total, score.multiplier), (earned, 1), "{mode:?}");
    }
}

#[test]
fn a_team_sees_who_solved_each_cell() {
    let mut room = started(Mode::Coop, &[ANA, LEO]);
    let mut expected = Vec::new();
    for player in [ANA, LEO, ANA] {
        let Command::Place { cell, .. } = next_answer(&room, player) else {
            unreachable!()
        };
        let award = award_in(&answer(&mut room, player, KICKOFF));
        expected.push((player, cell, award.points));
    }

    let view = contest(&room, LEO);
    let members: Vec<_> = view.members.iter().map(|member| member.player).collect();
    assert_eq!(members, [ANA, LEO]);
    for member in view.members {
        let own = expected
            .iter()
            .filter(|(player, ..)| *player == member.player);
        assert_eq!(
            member.solved,
            own.clone().map(|&(_, cell, _)| cell).collect()
        );
        assert_eq!(member.points, own.map(|&(.., points)| points).sum::<u32>());
    }
}

#[test]
fn only_a_fought_victory_pays_the_seconds_that_were_left() {
    for mode in [Mode::Race, Mode::Conquest, Mode::Coop] {
        let mut room = started(mode, &[ANA, LEO]);
        finish(&mut room, ANA, KICKOFF);
        let [winner, ref others @ ..] = standings(&room)[..] else {
            panic!("nobody won")
        };
        let elapsed = room.recap().unwrap().teams[0].solves.last().unwrap().at;
        let left = Millis::from_secs(15 * 60).since(elapsed).as_secs();
        assert_eq!(u64::from(winner.bonus), left, "{mode:?}");
        assert!(winner.points > winner.bonus);
        assert!(others.iter().all(|other| other.bonus == 0));
    }

    let mut room = started(Mode::Race, &[ANA, LEO]);
    answer(&mut room, ANA, KICKOFF);
    room.handle(LEO, Command::Leave, KICKOFF).unwrap();
    assert_eq!(standings(&room)[0].bonus, 0);
}

#[test]
fn points_never_decide_a_race() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let cells = contest(&room, ANA).board.open().len();
    for _ in 1..cells {
        answer(&mut room, LEO, KICKOFF);
    }
    let mut now = KICKOFF;
    while !is_finished(&room) {
        now += Millis::from_secs(60);
        let slip = next_mistake(&room, ANA);
        room.handle(ANA, slip, now).unwrap();
        now += Millis::from_secs(60);
        answer(&mut room, ANA, now);
    }
    let [ana, leo] = standings(&room)[..] else {
        panic!("two teams were playing")
    };
    assert_eq!((ana.team, ana.place), (TeamId(0), 1));
    assert!(ana.points < leo.points);
}

#[test]
fn harder_deductions_are_worth_more_in_conquest() {
    let settings = Settings {
        mode: Mode::Conquest,
        level: Level::Master,
    };
    let mut room = Room::new(settings, Access::Invited, 7);
    room.join(ANA, name("Ana"), Millis::ZERO).unwrap();
    room.join(LEO, name("Leo"), Millis::ZERO).unwrap();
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

    room.disconnect(LEO, Millis::ZERO).unwrap();
    assert!(!is_finished(&room));
    room.join(LEO, name("Leo"), Millis::ZERO).unwrap();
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

fn want_rematch(room: &mut Room, player: PlayerId, wanted: bool) -> Result<Update, Rejection> {
    room.handle(player, Command::Rematch { wanted }, KICKOFF)
}

#[test]
fn a_rematch_starts_when_everyone_wants_it() {
    let mut room = started(Mode::Race, &[ANA, LEO, MIA]);
    assert_eq!(
        want_rematch(&mut room, ANA, true),
        Err(Rejection::StillPlaying)
    );
    let first = contest(&room, ANA).board;
    finish(&mut room, ANA, KICKOFF);

    want_rematch(&mut room, ANA, true).unwrap();
    want_rematch(&mut room, LEO, true).unwrap();
    want_rematch(&mut room, LEO, false).unwrap();
    assert_eq!(room.roster().rematch, [ANA].into());
    want_rematch(&mut room, MIA, true).unwrap();
    assert!(is_finished(&room));

    want_rematch(&mut room, LEO, true).unwrap();
    assert!(!is_finished(&room));
    assert_ne!(contest(&room, ANA).board, first);
    assert!(room.roster().rematch.is_empty());
}

#[test]
fn a_rematch_does_not_wait_for_whoever_leaves() {
    let mut room = started(Mode::Race, &[ANA, LEO, MIA]);
    finish(&mut room, ANA, KICKOFF);
    want_rematch(&mut room, ANA, true).unwrap();
    want_rematch(&mut room, LEO, true).unwrap();
    room.handle(MIA, Command::Leave, KICKOFF).unwrap();
    assert_eq!(contest(&room, ANA).teams.len(), 2);

    finish(&mut room, ANA, Millis(KICKOFF.0 * 2));
    room.handle(ANA, Command::Rematch { wanted: true }, KICKOFF)
        .unwrap();
    room.disconnect(LEO, KICKOFF).unwrap();
    assert!(is_finished(&room));
}

#[test]
fn strangers_can_have_a_rematch() {
    let mut room = gathering(Mode::Duel, &[ANA, LEO]);
    let departure = room.next_tick().unwrap();
    room.tick(departure).unwrap();
    finish(&mut room, ANA, departure + KICKOFF);
    want_rematch(&mut room, LEO, true).unwrap();
    want_rematch(&mut room, ANA, true).unwrap();
    assert!(!is_finished(&room));
}

fn line(text: &str) -> Command {
    let text = ChatText::try_from(text.to_owned()).unwrap();
    Command::Say { text }
}

#[test]
fn chat_lines_are_trimmed_and_validated() {
    let text = |text: &str| ChatText::try_from(text.to_owned());
    assert_eq!(text("  vamos ").unwrap().as_str(), "vamos");
    for invalid in ["", "  ", "a\nb", &"x".repeat(ChatText::LONGEST + 1)] {
        assert!(text(invalid).is_err());
    }
}

#[test]
fn chats_last_for_as_long_as_the_room() {
    let mut room = lobby(Mode::Race, &[ANA, LEO]);
    room.handle(ANA, line("hola"), Millis::ZERO).unwrap();
    let update = room.handle(LEO, line("vamos"), Millis::ZERO).unwrap();
    assert!(matches!(
        &update.messages[..],
        [Message { to: Audience::Everyone, event: Event::Said { line } }]
            if line.id == 2 && line.player == LEO
    ));

    room.handle(LEO, Command::Leave, Millis::ZERO).unwrap();
    let said: Vec<_> = room
        .chat()
        .map(|line| (line.name.as_str(), line.text.as_str()))
        .collect();
    assert_eq!(said, [("player", "hola"), ("player", "vamos")]);
    assert_eq!(room.view(ANA).unwrap().said, 2);
}

#[test]
fn nobody_can_flood_the_chat() {
    let mut room = lobby(Mode::Race, &[ANA, LEO]);
    for _ in 0..6 {
        room.handle(ANA, line("hola"), Millis::ZERO).unwrap();
    }
    assert_eq!(
        room.handle(ANA, line("hola"), Millis(9_999)),
        Err(Rejection::TooFast)
    );
    assert!(room.handle(LEO, line("hola"), Millis(9_999)).is_ok());
    assert!(room.handle(ANA, line("hola"), Millis(10_000)).is_ok());

    for second in (20..1_000).step_by(10) {
        room.handle(ANA, line("hola"), Millis::from_secs(second))
            .unwrap();
    }
    assert_eq!(room.chat().count(), 60);
}

#[test]
fn strangers_only_react() {
    let mut room = gathering(Mode::Race, &[ANA, LEO]);
    assert_eq!(
        room.handle(ANA, line("hola"), Millis::ZERO),
        Err(Rejection::InvitedOnly)
    );
    let reaction = Reaction::Clap;
    let update = room
        .handle(ANA, Command::React { reaction }, Millis::ZERO)
        .unwrap();
    let reacted = Event::Reacted {
        player: ANA,
        reaction,
    };
    assert_eq!(update.messages[0].event, reacted);
    assert!(reacted.is_fleeting());
}

#[test]
fn rooms_saved_before_the_chat_still_open() {
    let room = lobby(Mode::Race, &[ANA, LEO]);
    let mut saved = serde_json::to_value(&room).unwrap();
    let fields = saved.as_object_mut().unwrap();
    fields.remove("chat").unwrap();
    fields.remove("rematch").unwrap();
    assert_eq!(serde_json::from_value::<Room>(saved).unwrap(), room);
}

#[test]
fn automatic_notes_reach_the_whole_team() {
    let mut room = started(Mode::Race, &[ANA, LEO]);
    let update = room.handle(ANA, Command::FillNotes, KICKOFF).unwrap();
    assert_eq!(update.messages[0].to, Audience::Team(TeamId(0)));

    let board = contest(&room, ANA).board;
    let solution = solution(&room, ANA);
    for cell in board.open().iter() {
        assert!(board.notes(cell).contains(solution.get(cell).unwrap()));
    }
    assert_ne!(contest(&room, LEO).board, board);
    assert_eq!(
        room.handle(ANA, Command::FillNotes, KICKOFF),
        Err(Rejection::NothingToChange)
    );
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

fn gathering(mode: Mode, players: &[PlayerId]) -> Room {
    let settings = Settings {
        mode,
        level: Level::Easy,
    };
    let mut room = Room::new(settings, Access::World, 42);
    for &player in players {
        room.join(player, name("player"), Millis::ZERO).unwrap();
    }
    room
}

fn standing_teams(update: &Update) -> Vec<TeamId> {
    match update.messages.last().map(|message| &message.event) {
        Some(Event::Finished { standings }) => standings.iter().map(|s| s.team).collect(),
        _ => panic!("the game did not finish"),
    }
}

fn answer_in(room: &mut Room, player: PlayerId, block: u8, now: Millis) -> Update {
    let view = contest(room, player);
    let cell = view.board.open().iter().find(|cell| cell.block() == block);
    let cell = cell.expect("the block is already full");
    let digit = solution(room, player).get(cell).unwrap();
    room.handle(player, Command::Place { cell, digit }, now)
        .unwrap()
}

fn open_in(room: &Room, player: PlayerId, block: u8) -> usize {
    let open = contest(room, player).board.open();
    open.iter().filter(|cell| cell.block() == block).count()
}

#[test]
fn a_duel_is_always_between_two_sides() {
    let room = lobby(Mode::Duel, &[ANA, LEO, MIA]);
    let teams: Vec<_> = room.roster().players.iter().map(|p| p.team).collect();
    assert_eq!(teams, [TeamId(0), TeamId(1), TeamId(0)]);

    let mut room = lobby(Mode::Race, &[ANA, LEO, MIA]);
    let settings = Settings {
        mode: Mode::Duel,
        level: Level::Easy,
    };
    room.handle(ANA, Command::Configure { settings }, Millis::ZERO)
        .unwrap();
    let teams: Vec<_> = room.roster().players.iter().map(|p| p.team).collect();
    assert_eq!(teams, [TeamId(0), TeamId(1), TeamId(0)]);
    assert_eq!(
        room.handle(MIA, Command::SwitchTeam { team: TeamId(2) }, Millis::ZERO),
        Err(Rejection::UnknownTeam)
    );
}

#[test]
fn a_duel_ends_when_somebody_pulls_the_whole_rope() {
    let mut room = started(Mode::Duel, &[ANA, LEO]);
    let rope = contest(&room, ANA).rope.unwrap();
    answer(&mut room, LEO, KICKOFF);
    let update = finish(&mut room, ANA, KICKOFF);

    assert_eq!(standing_teams(&update), [TeamId(0), TeamId(1)]);
    let view = contest(&room, ANA);
    assert!(view.teams[0].points - view.teams[1].points >= rope);
    assert!(!view.board.is_filled());
}

#[test]
fn an_even_duel_goes_to_the_first_full_board() {
    let mut room = started(Mode::Duel, &[ANA, LEO]);
    let mut now = KICKOFF;
    while !is_finished(&room) {
        now += Millis(500);
        answer(&mut room, ANA, now);
        if !is_finished(&room) {
            answer(&mut room, LEO, now);
        }
    }
    let view = contest(&room, ANA);
    assert!(view.board.is_filled());
    let StageView::Finished { standings, .. } = room.view(ANA).unwrap().stage else {
        panic!("the duel did not finish");
    };
    assert_eq!(standings[0].team, TeamId(0));
}

#[test]
fn blocks_go_to_whoever_solved_most_of_them() {
    let mut room = started(Mode::Lines, &[ANA, LEO]);
    let block = (0..9).find(|&b| open_in(&room, ANA, b) >= 3).unwrap();
    let cells = open_in(&room, ANA, block);

    answer_in(&mut room, LEO, block, KICKOFF);
    for _ in 2..cells {
        answer_in(&mut room, ANA, block, KICKOFF);
        assert_eq!(
            contest(&room, ANA).blocks.unwrap()[usize::from(block)],
            None
        );
    }
    let update = answer_in(&mut room, ANA, block, KICKOFF);
    let taken = Event::BlockTaken {
        team: TeamId(0),
        block,
    };
    assert!(update.messages.iter().any(|m| m.event == taken));

    let view = contest(&room, LEO);
    assert_eq!(view.blocks.unwrap()[usize::from(block)], Some(TeamId(0)));
}

#[test]
fn three_blocks_in_a_row_win() {
    let mut room = started(Mode::Lines, &[ANA, LEO]);
    for block in [0, 4] {
        while open_in(&room, ANA, block) > 0 {
            answer_in(&mut room, ANA, block, KICKOFF);
        }
    }
    for block in [1, 2, 3] {
        while open_in(&room, LEO, block) > 0 {
            answer_in(&mut room, LEO, block, KICKOFF);
        }
    }
    assert!(!is_finished(&room));

    let mut last = None;
    while !is_finished(&room) {
        last = Some(answer_in(&mut room, ANA, 8, KICKOFF));
    }
    assert_eq!(standing_teams(&last.unwrap()), [TeamId(0), TeamId(1)]);
    assert!(!contest(&room, LEO).board.is_filled());
}

#[test]
fn survival_cuts_the_slowest_until_one_is_left() {
    let mut room = started(Mode::Survival, &[ANA, LEO, MIA]);
    let first_cut = room.next_tick().unwrap();
    assert_eq!(contest(&room, ANA).next_cut, Some(first_cut));
    assert_eq!(
        room.tick(Millis(first_cut.0 - 1)),
        Err(Rejection::NothingToChange)
    );

    for player in [ANA, ANA, LEO] {
        answer(&mut room, player, KICKOFF);
    }
    let update = room.tick(first_cut).unwrap();
    let second_cut = room.next_tick().unwrap();
    assert_eq!(
        update.messages[0].event,
        Event::TeamsCut {
            teams: vec![TeamId(2)],
            next_cut: Some(second_cut),
        }
    );
    assert!(contest(&room, ANA).teams[2].eliminated);
    let late = next_answer(&room, MIA);
    assert_eq!(
        room.handle(MIA, late, first_cut),
        Err(Rejection::Eliminated)
    );

    let update = room.tick(second_cut).unwrap();
    assert_eq!(standing_teams(&update), [TeamId(0), TeamId(1), TeamId(2)]);
}

#[test]
fn survival_spares_everyone_when_nobody_is_behind() {
    let mut room = started(Mode::Survival, &[ANA, LEO]);
    let first_cut = room.next_tick().unwrap();
    room.tick(first_cut).unwrap();
    assert!(!is_finished(&room));
    assert!(room.next_tick().unwrap() > first_cut);
}

#[test]
fn strangers_leave_together_once_somebody_else_shows_up() {
    let mut room = gathering(Mode::Race, &[ANA]);
    assert_eq!(room.next_tick(), None);
    assert_eq!(room.openings(), 7);
    assert_eq!(room.roster().host, None);

    room.join(LEO, name("Leo"), Millis::ZERO).unwrap();
    let departure = room.next_tick().unwrap();
    assert_eq!(room.roster().departs_at, Some(departure));
    room.join(MIA, name("Mia"), Millis::from_secs(4)).unwrap();
    assert_eq!(room.next_tick(), Some(departure));

    room.tick(departure).unwrap();
    assert_eq!(contest(&room, MIA).teams.len(), 3);
    assert_eq!(room.openings(), 0);
    assert_eq!(
        room.join(PlayerId(4), name("late"), departure),
        Err(Rejection::LobbyOnly)
    );
}

#[test]
fn a_full_gathering_does_not_wait() {
    let mut room = gathering(Mode::Duel, &[ANA, LEO]);
    assert_eq!(room.openings(), 0);
    assert!(room.next_tick().unwrap() <= Millis::from_secs(2));
    assert_eq!(
        room.join(MIA, name("Mia"), Millis::ZERO),
        Err(Rejection::RoomFull)
    );
}

#[test]
fn gatherings_forget_whoever_disconnects() {
    let mut room = gathering(Mode::Duel, &[ANA, LEO]);
    room.disconnect(LEO, Millis::ZERO).unwrap();
    assert_eq!(room.next_tick(), None);
    assert_eq!(room.openings(), 1);

    room.join(MIA, name("Mia"), Millis::ZERO).unwrap();
    assert!(room.next_tick().is_some());
}

#[test]
fn nobody_rules_a_gathering() {
    let mut room = gathering(Mode::Race, &[ANA, LEO]);
    for command in [
        Command::Start,
        Command::SetReady { ready: true },
        Command::SwitchTeam { team: TeamId(1) },
        Command::PassHost { player: LEO },
        Command::Kick { player: LEO },
        Command::Configure {
            settings: Settings {
                mode: Mode::Coop,
                level: Level::Easy,
            },
        },
    ] {
        assert_eq!(
            room.handle(ANA, command, Millis::ZERO),
            Err(Rejection::HostOnly)
        );
    }
}

fn modes() -> impl Strategy<Value = Mode> {
    prop::sample::select(vec![
        Mode::Race,
        Mode::Duel,
        Mode::Conquest,
        Mode::Lines,
        Mode::Survival,
        Mode::Coop,
    ])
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
        1 => Just(Command::FillNotes),
        1 => Just(line("hola")),
        1 => Just(Command::React { reaction: Reaction::Fire }),
        2 => any::<bool>().prop_map(|wanted| Command::Rematch { wanted }),
        3 => any::<bool>().prop_map(|ready| Command::SetReady { ready }),
        1 => (0u8..20).prop_map(|team| Command::SwitchTeam { team: TeamId(team) }),
        3 => Just(Command::Start),
        1 => Just(Command::BackToLobby),
        1 => Just(Command::Leave),
        1 => (1u32..5).prop_map(|player| Command::PassHost { player: PlayerId(player) }),
        1 => (1u32..5).prop_map(|player| Command::Kick { player: PlayerId(player) }),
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
        open_room in prop::sample::select(vec![lobby, started, gathering]),
        traffic in prop::collection::vec((1u32..5, commands(), 0u64..8_000, 0u8..14), 1..120),
    ) {
        let mut room = open_room(mode, &[ANA, LEO]);
        let mut now = Millis::ZERO;
        for (player, command, delay, connection) in traffic {
            let player = PlayerId(player);
            now += Millis(delay);
            let before = room.clone();
            let outcome = match connection {
                0 => room.disconnect(player, now),
                1 | 2 => room.join(player, name("player"), now),
                3 | 4 => room.tick(now),
                _ => room.handle(player, command, now),
            };
            let leaves_a_mark = outcome.as_ref().is_ok_and(|update| {
                !update.messages.iter().all(|message| message.event.is_fleeting())
            });
            if leaves_a_mark {
                prop_assert_eq!(room.version(), before.version() + 1);
            } else {
                prop_assert_eq!(&room, &before);
            }

            let roster = room.roster();
            let is_hosted = roster.access == Access::Invited
                && room.recipients(Audience::Everyone).next().is_some();
            prop_assert_eq!(roster.host.is_some(), is_hosted);
            prop_assert!(room.next_tick().is_none_or(|due| roster.departs_at.is_none_or(|at| at == due)));
            for member in room.recipients(Audience::Everyone) {
                let stage = room.view(member).unwrap().stage;
                if let StageView::Playing { contest } | StageView::Finished { contest, .. } = stage {
                    let earned: u32 = contest.members.iter().map(|member| member.points).sum();
                    prop_assert_eq!(contest.score.digits, earned);
                    prop_assert_eq!(contest.score.total, earned + contest.score.time);
                    prop_assert!(contest.teams.is_sorted_by_key(|team| team.place));
                }
            }

            let json = serde_json::to_string(&room).unwrap();
            prop_assert_eq!(serde_json::from_str::<Room>(&json).unwrap(), room.clone());
        }
    }
}
