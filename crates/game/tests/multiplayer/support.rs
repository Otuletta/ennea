use sudoku_core::{Digit, Grid, solve};
use sudoku_game::multiplayer::*;
use sudoku_game::{Award, Millis};
use sudoku_solver::Level;

pub const ANA: PlayerId = PlayerId(1);
pub const LEO: PlayerId = PlayerId(2);
pub const MIA: PlayerId = PlayerId(3);
pub const KICKOFF: Millis = Millis::from_secs(3);

pub fn name(text: &str) -> PlayerName {
    PlayerName::try_from(text.to_owned()).unwrap()
}

pub fn lobby(mode: Mode, players: &[PlayerId]) -> Room {
    let settings = Settings {
        mode,
        level: Level::Easy,
        powers: false,
    };
    lobby_with(settings, players, 42)
}

pub fn lobby_with(settings: Settings, players: &[PlayerId], seed: u64) -> Room {
    let mut room = Room::new(settings, Access::Invited, seed);
    for &player in players {
        room.join(player, name("player"), Millis::ZERO).unwrap();
    }
    room
}

pub fn started(mode: Mode, players: &[PlayerId]) -> Room {
    start(lobby(mode, players), players)
}

pub fn start(mut room: Room, players: &[PlayerId]) -> Room {
    for &player in &players[1..] {
        room.handle(player, Command::SetReady { ready: true }, Millis::ZERO)
            .unwrap();
    }
    room.handle(players[0], Command::Start, Millis::ZERO)
        .unwrap();
    room
}

pub fn contest(room: &Room, player: PlayerId) -> ContestView {
    match room.view(player).unwrap().stage {
        StageView::Playing { contest } | StageView::Finished { contest, .. } => contest,
        StageView::Lobby => panic!("the game has not started"),
    }
}

pub fn solution(room: &Room, player: PlayerId) -> Grid {
    solve(&contest(room, player).board.grid()).unique().unwrap()
}

pub fn next_answer(room: &Room, player: PlayerId) -> Command {
    let cell = contest(room, player).board.open().first().unwrap();
    let digit = solution(room, player).get(cell).unwrap();
    Command::Place { cell, digit }
}

pub fn next_mistake(room: &Room, player: PlayerId) -> Command {
    let cell = contest(room, player).board.open().first().unwrap();
    let answer = solution(room, player).get(cell).unwrap();
    let digit = Digit::all().find(|&digit| digit != answer).unwrap();
    Command::Place { cell, digit }
}

pub fn answer(room: &mut Room, player: PlayerId, now: Millis) -> Update {
    let command = next_answer(room, player);
    room.handle(player, command, now).unwrap()
}

pub fn finish(room: &mut Room, player: PlayerId, from: Millis) -> Update {
    let mut now = from;
    loop {
        now += Millis(500);
        let update = answer(room, player, now);
        if matches!(room.view(player).unwrap().stage, StageView::Finished { .. }) {
            return update;
        }
    }
}

pub fn award_in(update: &Update) -> Award {
    match update.messages[0].event {
        Event::CellSolved {
            award: Some(award), ..
        } => award,
        _ => panic!("the digit paid nothing"),
    }
}

pub fn standings(room: &Room) -> Vec<Standing> {
    match room.view(ANA).unwrap().stage {
        StageView::Finished { standings, .. } => standings,
        _ => panic!("the game did not finish"),
    }
}

pub fn is_finished(room: &Room) -> bool {
    room.recap().is_ok()
}
