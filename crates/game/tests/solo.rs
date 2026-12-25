use proptest::prelude::*;
use sudoku_core::{Cell, CellSet, Digit, DigitSet, Grid, House};
use sudoku_game::solo::{
    Action, Event, Feedback, Hint, Rejection, Rules, SavedSession, Session, Status,
};
use sudoku_game::{Award, Board, Climb, Millis, Square};
use sudoku_puzzles::{Puzzle, catalog};
use sudoku_solver::Level;

const CLASSIC: &str =
    "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";

fn classic() -> Puzzle {
    Puzzle::from_givens(CLASSIC.parse().unwrap()).unwrap()
}

fn start(rules: Rules) -> Session {
    Session::start(classic(), rules, Millis::ZERO)
}

fn cell(row: u8, column: u8) -> Cell {
    Cell::at(row, column).unwrap()
}

fn digit(value: u8) -> Digit {
    Digit::new(value).unwrap()
}

fn answer(session: &Session, cell: Cell) -> Digit {
    session.puzzle().solution().get(cell).unwrap()
}

fn wrong_digit(session: &Session, cell: Cell) -> Digit {
    Digit::all()
        .find(|&digit| digit != answer(session, cell))
        .unwrap()
}

fn place(session: &Session, cell: Cell) -> Action {
    Action::Place {
        cell,
        digit: answer(session, cell),
    }
}

fn misplace(session: &Session, cell: Cell) -> Action {
    Action::Place {
        cell,
        digit: wrong_digit(session, cell),
    }
}

fn reward_in(events: &[Event]) -> Option<Award> {
    events.iter().find_map(|event| match event {
        Event::Scored { award, .. } => Some(*award),
        _ => None,
    })
}

fn play_everything(session: &mut Session, pace: u64) -> Vec<Event> {
    let mut last = Vec::new();
    for (cell, turn) in session.board().grid().empty().iter().zip(1..) {
        last = session
            .apply(place(session, cell), Millis(turn * pace))
            .unwrap();
    }
    last
}

#[test]
fn filling_the_board_correctly_wins() {
    let mut session = start(Rules::default());
    let events = play_everything(&mut session, 1000);

    assert_eq!(session.status(), Status::Won);
    assert_eq!(
        events.last(),
        Some(&Event::Won {
            elapsed: Millis(51_000)
        })
    );
    assert_eq!(session.elapsed(Millis(999_000)), Millis(51_000));
    assert_eq!(
        session.apply(Action::Undo, Millis(999_000)),
        Err(Rejection::GameOver)
    );
}

#[test]
fn completing_houses_and_digits_is_announced() {
    let mut session = start(Rules::default());
    let events = play_everything(&mut session, 1);
    let houses = events
        .iter()
        .filter(|event| matches!(event, Event::HouseCompleted { .. }))
        .count();

    assert_eq!(houses, 3);
    assert!(
        events
            .iter()
            .any(|event| matches!(event, Event::DigitCompleted { .. }))
    );
}

#[test]
fn too_many_mistakes_lose_the_game() {
    let mut session = start(Rules::default());
    let empty: Vec<_> = session.board().grid().empty().iter().take(3).collect();
    for &cell in &empty {
        session.apply(misplace(&session, cell), Millis(10)).unwrap();
    }

    assert_eq!(session.status(), Status::Lost);
    assert_eq!(session.mistakes(), 3);
}

#[test]
fn undoing_a_mistake_does_not_forgive_it() {
    let mut session = start(Rules::default());
    session
        .apply(misplace(&session, cell(0, 2)), Millis(1))
        .unwrap();
    session.apply(Action::Undo, Millis(2)).unwrap();

    assert_eq!(session.board().square(cell(0, 2)), Square::BLANK);
    assert_eq!(session.mistakes(), 1);
}

#[test]
fn givens_and_correct_answers_are_locked() {
    let mut session = start(Rules::default());
    let target = cell(0, 2);
    session.apply(place(&session, target), Millis(1)).unwrap();

    for locked in [cell(0, 0), target] {
        assert_eq!(
            session.apply(
                Action::Place {
                    cell: locked,
                    digit: digit(9)
                },
                Millis(2)
            ),
            Err(Rejection::CellLocked)
        );
        assert_eq!(
            session.apply(
                Action::Erase {
                    cells: CellSet::of(locked)
                },
                Millis(2)
            ),
            Err(Rejection::NothingToChange)
        );
    }
}

#[test]
fn hidden_feedback_reveals_nothing_until_the_board_is_full() {
    let rules = Rules {
        feedback: Feedback::WhenFilled,
        ..Rules::default()
    };
    let mut session = start(rules);
    let empty: Vec<_> = session.board().grid().empty().iter().collect();
    let (&last, rest) = empty.split_last().unwrap();

    for &cell in rest {
        let events = session.apply(place(&session, cell), Millis(1)).unwrap();
        assert_eq!(events.len(), 1);
    }
    let events = session.apply(misplace(&session, last), Millis(2)).unwrap();
    assert!(events.contains(&Event::FilledWithMistakes));
    assert_eq!(session.mistakes(), 0);

    let events = session.apply(place(&session, last), Millis(3)).unwrap();
    assert_eq!(events.last(), Some(&Event::Won { elapsed: Millis(3) }));
}

#[test]
fn placing_a_digit_tidies_notes_and_undo_restores_them() {
    let mut session = start(Rules::default());
    session.apply(Action::FillNotes, Millis(1)).unwrap();
    let before = session.board().clone();

    let target = cell(0, 2);
    let placed = answer(&session, target);
    session.apply(place(&session, target), Millis(2)).unwrap();
    assert!(
        target
            .peers()
            .iter()
            .all(|peer| !session.board().notes(peer).contains(placed))
    );

    session.apply(Action::Undo, Millis(3)).unwrap();
    assert_eq!(session.board(), &before);
}

#[test]
fn automatic_notes_fill_the_blanks_and_ignore_mistakes() {
    let mut session = start(Rules::default());
    let (noted, wrong) = (cell(0, 2), cell(0, 3));
    let own = Action::ToggleNotes {
        cells: CellSet::of(noted),
        digit: digit(1),
    };
    session.apply(own, Millis(1)).unwrap();
    session.apply(misplace(&session, wrong), Millis(2)).unwrap();
    session.apply(Action::FillNotes, Millis(3)).unwrap();

    let board = session.board();
    assert_eq!(board.notes(noted), DigitSet::of(digit(1)));
    for cell in board.open().iter().filter(|&cell| cell != noted) {
        assert!(board.notes(cell).contains(answer(&session, cell)));
    }
    assert_eq!(
        session.apply(Action::FillNotes, Millis(4)),
        Err(Rejection::NothingToChange)
    );
}

#[test]
fn the_player_chooses_how_many_mistakes_end_the_game() {
    for limit in [Some(1), Some(3), Some(5), None] {
        let mut session = start(Rules {
            mistake_limit: limit,
            ..Rules::default()
        });
        let empty = session.board().grid().empty();
        for (cell, made) in empty.iter().take(12).zip(1..) {
            assert_eq!(session.status(), Status::Playing);
            session.apply(misplace(&session, cell), Millis(1)).unwrap();
            if limit == Some(made) {
                break;
            }
        }
        let expected = limit.map_or(Status::Playing, |_| Status::Lost);
        assert_eq!(session.status(), expected);
        assert_eq!(session.mistakes(), limit.unwrap_or(12));
    }
}

#[test]
fn toggling_notes_on_several_cells_levels_them_first() {
    let mut session = start(Rules::default());
    let (left, right) = (cell(0, 2), cell(0, 3));
    let one = |cell| Action::ToggleNotes {
        cells: CellSet::of(cell),
        digit: digit(1),
    };
    let both = Action::ToggleNotes {
        cells: [left, right].into_iter().collect(),
        digit: digit(1),
    };

    session.apply(one(left), Millis(1)).unwrap();
    session.apply(both, Millis(2)).unwrap();
    assert_eq!(session.board().notes(left), DigitSet::of(digit(1)));
    assert_eq!(session.board().notes(right), DigitSet::of(digit(1)));

    session.apply(both, Millis(3)).unwrap();
    assert!(session.board().notes(left).is_empty());
    assert!(session.board().notes(right).is_empty());
}

#[test]
fn time_stops_while_paused() {
    let mut session = start(Rules::default());
    session.apply(Action::Pause, Millis(1_000)).unwrap();
    assert_eq!(session.elapsed(Millis(60_000)), Millis(1_000));
    assert_eq!(
        session.apply(place(&session, cell(0, 2)), Millis(60_000)),
        Err(Rejection::Paused)
    );

    session.apply(Action::Resume, Millis(60_000)).unwrap();
    assert_eq!(session.elapsed(Millis(61_000)), Millis(2_000));
}

#[test]
fn clocks_that_run_backwards_are_ignored() {
    let mut session = start(Rules::default());
    session.apply(Action::FillNotes, Millis(5_000)).unwrap();
    session.apply(Action::Pause, Millis(1_000)).unwrap();
    assert_eq!(session.elapsed(Millis(0)), Millis(5_000));
}

#[test]
fn hints_point_at_mistakes_before_anything_else() {
    let mut session = start(Rules::default());
    let target = cell(0, 2);
    session
        .apply(misplace(&session, target), Millis(1))
        .unwrap();

    let events = session.apply(Action::RequestHint, Millis(2)).unwrap();
    assert_eq!(
        events,
        [Event::HintGiven {
            hint: Hint::FixMistakes {
                cells: CellSet::of(target)
            }
        }]
    );
    session.apply(Action::FollowHint, Millis(3)).unwrap();
    assert!(session.board().digit(target).is_none());
}

#[test]
fn asking_twice_for_the_same_hint_is_free() {
    let mut session = start(Rules::default());
    let first = session.apply(Action::RequestHint, Millis(1)).unwrap();
    let second = session.apply(Action::RequestHint, Millis(2)).unwrap();

    assert_eq!(first, second);
    assert_eq!(session.hints(), 1);
}

#[test]
fn hints_run_out() {
    let mut session = start(Rules {
        hint_limit: Some(1),
        ..Rules::default()
    });
    session.apply(Action::RequestHint, Millis(1)).unwrap();
    session.apply(Action::FollowHint, Millis(2)).unwrap();

    assert_eq!(
        session.apply(Action::FollowHint, Millis(3)),
        Err(Rejection::NoPendingHint)
    );
    assert_eq!(
        session.apply(Action::RequestHint, Millis(4)),
        Err(Rejection::NoHintsLeft)
    );
}

#[test]
fn following_hints_alone_solves_every_level() {
    for (level, seed) in Level::ALL.into_iter().zip(0..) {
        let rules = Rules {
            hint_limit: None,
            ..Rules::default()
        };
        let mut session = Session::start(catalog::pick(level, seed), rules, Millis::ZERO);
        for turn in 1..1_000 {
            if session.status() == Status::Won {
                break;
            }
            session.apply(Action::RequestHint, Millis(turn)).unwrap();
            session.apply(Action::FollowHint, Millis(turn)).unwrap();
        }
        assert_eq!(session.status(), Status::Won, "{level}");
        assert_eq!(session.mistakes(), 0);
        assert_eq!(session.score().digits(), 0);
    }
}

#[test]
fn digits_pay_by_technique_and_long_streaks_multiply_them() {
    let mut session = Session::start(
        catalog::pick(Level::Hard, 1),
        Rules::default(),
        Millis::ZERO,
    );
    let mut earned = 0;
    for (cell, solved) in session.board().grid().empty().iter().zip(0..) {
        let expected = match solved {
            0..10 => 1,
            10..25 => 2,
            _ => 3,
        };
        assert_eq!(session.score().streak(), solved);
        assert_eq!(session.score().multiplier(), expected);

        let events = session.apply(place(&session, cell), Millis(1)).unwrap();
        let award = reward_in(&events).unwrap();
        assert_eq!(award.multiplier, expected);
        assert!([10, 15, 30, 60, 100, 150].contains(&award.points));
        earned += award.points * award.multiplier;
        assert_eq!(session.score().digits(), earned);
    }
    assert!(session.score().digits() > 53 * 10 * 2);
}

#[test]
fn mistakes_break_the_streak_but_keep_the_points() {
    let mut session = start(Rules::default());
    let empty: Vec<_> = session.board().grid().empty().iter().collect();
    for &cell in &empty[..12] {
        session.apply(place(&session, cell), Millis(1)).unwrap();
    }
    let before = session.score();
    assert_eq!(before.multiplier(), 2);
    assert_eq!(
        before.climb(),
        Some(Climb {
            taken: 2,
            needed: 15
        })
    );

    let slip = misplace(&session, empty[12]);
    let events = session.apply(slip, Millis(2)).unwrap();
    assert_eq!(reward_in(&events), None);
    assert_eq!(session.score().digits(), before.digits());
    assert_eq!(
        (session.score().streak(), session.score().multiplier()),
        (0, 1)
    );

    let fixed = place(&session, empty[12]);
    let events = session.apply(fixed, Millis(3)).unwrap();
    assert!(reward_in(&events).is_some());
}

#[test]
fn the_digit_after_a_hint_pays_nothing() {
    let mut session = start(Rules::default());
    let empty: Vec<_> = session.board().grid().empty().iter().collect();
    session.apply(place(&session, empty[0]), Millis(1)).unwrap();
    let earned = session.score().digits();

    session.apply(Action::RequestHint, Millis(2)).unwrap();
    assert_eq!(session.score().streak(), 0);
    let helped = session.apply(place(&session, empty[1]), Millis(3)).unwrap();
    assert_eq!(reward_in(&helped), None);
    assert_eq!(session.score().digits(), earned);

    let alone = session.apply(place(&session, empty[2]), Millis(4)).unwrap();
    assert!(reward_in(&alone).is_some());
}

#[test]
fn a_cell_is_paid_only_once() {
    let mut session = start(Rules::default());
    let target = cell(0, 2);
    session.apply(place(&session, target), Millis(1)).unwrap();
    let score = session.score();

    for action in [Action::Undo, Action::Redo, Action::Undo] {
        session.apply(action, Millis(2)).unwrap();
    }
    session.apply(place(&session, target), Millis(3)).unwrap();
    assert_eq!(session.score(), score);
}

#[test]
fn winning_pays_the_seconds_that_were_left() {
    let mut fast = start(Rules::default());
    let allowed = Millis::from_secs(match fast.puzzle().level() {
        Level::Beginner => 600,
        level => panic!("the classic puzzle became {level}"),
    });
    play_everything(&mut fast, 1_000);
    let left = allowed.since(Millis::from_secs(51)).as_secs();
    assert_eq!(u64::from(fast.score().time()), left);
    assert_eq!(
        fast.score().total(),
        fast.score().digits() + fast.score().time()
    );

    let mut slow = start(Rules::default());
    play_everything(&mut slow, 60_000);
    assert_eq!(slow.score().time(), 0);
    assert_eq!(slow.score().digits(), fast.score().digits());
}

#[test]
fn the_score_stays_hidden_while_mistakes_are() {
    let mut session = start(relaxed(Feedback::WhenFilled));
    let events = session
        .apply(place(&session, cell(0, 2)), Millis(1))
        .unwrap();
    assert_eq!(reward_in(&events), None);
    assert_eq!(session.score().total(), 0);

    play_everything(&mut session, 1_000);
    assert!(session.score().total() > 0);
}

#[test]
fn reviews_find_where_the_player_got_stuck() {
    let mut session = start(Rules::default());
    let cells: Vec<_> = session.board().grid().empty().iter().collect();
    let mut now = Millis::ZERO;
    for (index, &cell) in cells.iter().enumerate() {
        now += Millis::from_secs(if index == 10 { 90 } else { 2 });
        session.apply(place(&session, cell), now).unwrap();
    }

    let review = session.review();
    let solved: Vec<_> = review.progress.iter().map(|solved| solved.cell).collect();
    assert_eq!(solved, cells);
    assert_eq!(review.stalls.len(), 1);
    assert_eq!(review.stalls[0].at, Millis::from_secs(20));
    assert_eq!(review.stalls[0].lasted, Millis::from_secs(90));
}

#[test]
fn boards_of_the_wrong_size_are_rejected() {
    assert!(serde_json::from_str::<Board>("[]").is_err());
}

#[test]
fn every_house_of_a_solved_game_is_complete() {
    let mut session = start(Rules::default());
    play_everything(&mut session, 1);
    let grid: Grid = session.board().grid();
    assert!(House::all().all(|house| grid.digits_in(house.cells()) == DigitSet::ALL));
}

fn cells() -> impl Strategy<Value = Cell> {
    (0u8..81).prop_map(|index| Cell::new(index).unwrap())
}

fn digits() -> impl Strategy<Value = Digit> {
    (1u8..=9).prop_map(digit)
}

fn cell_sets() -> impl Strategy<Value = CellSet> {
    prop::collection::vec(cells(), 1..5).prop_map(CellSet::from)
}

fn actions() -> impl Strategy<Value = Action> {
    prop_oneof![
        6 => (cells(), digits()).prop_map(|(cell, digit)| Action::Place { cell, digit }),
        2 => cell_sets().prop_map(|cells| Action::Erase { cells }),
        3 => (cell_sets(), digits()).prop_map(|(cells, digit)| Action::ToggleNotes { cells, digit }),
        1 => Just(Action::FillNotes),
        3 => Just(Action::Undo),
        3 => Just(Action::Redo),
        1 => Just(Action::RequestHint),
        2 => Just(Action::FollowHint),
        1 => Just(Action::Pause),
        2 => Just(Action::Resume),
    ]
}

fn relaxed(feedback: Feedback) -> Rules {
    Rules {
        feedback,
        mistake_limit: None,
        hint_limit: None,
        tidy_notes: true,
    }
}

fn play_randomly(feedback: Feedback, script: &[(Action, u64)]) -> (Session, Millis) {
    let mut session = start(relaxed(feedback));
    let mut now = Millis::ZERO;
    for &(action, delay) in script {
        now += Millis(delay);
        let before = session.clone();
        if session.apply(action, now).is_err() {
            assert_eq!(session, before, "a rejected action changed the game");
        }
    }
    (session, now)
}

proptest! {
    #![proptest_config(ProptestConfig::with_cases(200))]

    #[test]
    fn random_play_never_touches_the_givens(
        instant: bool,
        script in prop::collection::vec((actions(), 0u64..5_000), 1..80),
    ) {
        let feedback = if instant { Feedback::Instant } else { Feedback::WhenFilled };
        let (session, _) = play_randomly(feedback, &script);
        for (cell, digit) in session.puzzle().givens().placed() {
            prop_assert_eq!(session.board().square(cell), Square::Given(digit));
        }
    }

    #[test]
    fn saved_games_come_back_identical(
        script in prop::collection::vec((actions(), 0u64..5_000), 1..80),
    ) {
        let (mut session, now) = play_randomly(Feedback::Instant, &script);
        let _ = session.apply(Action::Pause, now);

        let json = serde_json::to_string(&session.save()).unwrap();
        let saved: SavedSession = serde_json::from_str(&json).unwrap();
        prop_assert_eq!(Session::restore(saved).unwrap(), session);
    }

    #[test]
    fn undoing_everything_returns_to_the_start(
        script in prop::collection::vec((actions(), 0u64..5_000), 1..80),
    ) {
        let (mut session, now) = play_randomly(Feedback::WhenFilled, &script);
        let _ = session.apply(Action::Resume, now);
        let end = session.board().clone();

        let mut undone = 0;
        while session.can_undo() {
            session.apply(Action::Undo, now).unwrap();
            undone += 1;
        }
        prop_assert_eq!(session.board(), &Board::new(session.puzzle().givens()));

        for _ in 0..undone {
            session.apply(Action::Redo, now).unwrap();
        }
        prop_assert_eq!(session.board(), &end);
    }
}
