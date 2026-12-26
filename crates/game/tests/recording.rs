use sudoku_core::{Cell, Digit};
use sudoku_game::solo::{Action, Rules, SavedSession, Session};
use sudoku_game::{InvalidRecording, Millis, Recording};
use sudoku_puzzles::{Puzzle, catalog};
use sudoku_solver::Level;

const PACE: u64 = 2_000;

fn start(rules: Rules) -> Session {
    Session::start(catalog::pick(Level::Easy, 7), rules, Millis::ZERO)
}

fn answer(session: &Session, cell: Cell) -> Action {
    let digit = session.puzzle().solution().get(cell).unwrap();
    Action::Place { cell, digit }
}

fn mistake(session: &Session, cell: Cell) -> Action {
    let answer = session.puzzle().solution().get(cell).unwrap();
    let digit = Digit::all().find(|&digit| digit != answer).unwrap();
    Action::Place { cell, digit }
}

fn finished() -> Session {
    let mut session = start(Rules::default());
    let open = session.board().grid().empty();
    for (cell, turn) in open.iter().zip(1..) {
        let action = answer(&session, cell);
        session.apply(action, Millis(turn * PACE)).unwrap();
    }
    session
}

#[test]
fn a_recording_keeps_the_pace_of_a_won_game() {
    let session = finished();
    let recording = Recording::replay(session.save()).unwrap();

    assert_eq!(Recording::of(&session), Some(recording.clone()));
    assert!(recording.is_won);
    assert_eq!(recording.points, session.score().total());
    assert_eq!(
        recording.pace.len(),
        session.puzzle().givens().empty().iter().count()
    );
    assert!(recording.pace.is_sorted_by_key(|step| step.at));
    assert_eq!(recording.pace.last().unwrap().at, recording.elapsed);
}

#[test]
fn a_cell_solved_twice_counts_from_the_first_time() {
    let mut session = start(Rules::default());
    let [first, second] = {
        let mut open = session.board().grid().empty().iter();
        [open.next().unwrap(), open.next().unwrap()]
    };
    session
        .apply(answer(&session, first), Millis(1_000))
        .unwrap();
    session.apply(Action::Undo, Millis(2_000)).unwrap();
    session
        .apply(answer(&session, first), Millis(3_000))
        .unwrap();
    for turn in 4..7 {
        session
            .apply(mistake(&session, second), Millis(turn * 1_000))
            .ok();
        session.apply(Action::Undo, Millis(turn * 1_000)).ok();
    }

    let recording = Recording::of(&session).unwrap();
    assert!(!recording.is_won);
    assert_eq!(recording.mistakes, 3);
    assert_eq!(recording.pace.len(), 1);
    assert_eq!(recording.pace[0].at, Millis(1_000));
}

#[test]
fn an_unfinished_game_cannot_be_recorded() {
    let saved = start(Rules::default()).save();
    assert_eq!(Recording::replay(saved), Err(InvalidRecording::Unfinished));
}

#[test]
fn the_level_and_the_points_do_not_depend_on_what_the_game_claims() {
    let honest = finished().save();
    let boastful = SavedSession {
        puzzle: Puzzle::new(*honest.puzzle.givens(), Level::Master).unwrap(),
        ..honest.clone()
    };
    assert_eq!(Recording::replay(boastful), Recording::replay(honest));
}

#[test]
fn a_disguise_changes_the_board_but_not_the_game() {
    let recording = Recording::of(&finished()).unwrap();
    let disguised = recording.disguised(99).unwrap();

    assert_ne!(disguised.puzzle.givens(), recording.puzzle.givens());
    assert_eq!(
        Puzzle::from_givens(*disguised.puzzle.givens()).unwrap(),
        disguised.puzzle
    );
    let open = disguised.puzzle.givens().empty();
    assert!(disguised.pace.iter().all(|step| open.contains(step.cell)));
    let times = |recording: &Recording| {
        recording
            .pace
            .iter()
            .map(|step| step.at)
            .collect::<Vec<_>>()
    };
    assert_eq!(times(&disguised), times(&recording));
    assert_eq!(disguised.points, recording.points);
}
