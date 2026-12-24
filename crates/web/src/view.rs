use serde::Serialize;
use sudoku_core::CellSet;
use sudoku_game::solo::{Event, Rejection, Rules, Session, Status};
use sudoku_game::{Board, ScoreView};
use sudoku_solver::Level;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GameView<'a> {
    level: Level,
    status: Status,
    board: &'a Board,
    wrong: CellSet,
    mistakes: u32,
    hints: u32,
    score: ScoreView,
    rules: &'a Rules,
    can_undo: bool,
    can_redo: bool,
}

impl<'a> From<&'a Session> for GameView<'a> {
    fn from(session: &'a Session) -> Self {
        Self {
            level: session.puzzle().level(),
            status: session.status(),
            board: session.board(),
            wrong: session.visible_mistakes(),
            mistakes: session.mistakes(),
            hints: session.hints(),
            score: session.score().into(),
            rules: session.rules(),
            can_undo: session.can_undo(),
            can_redo: session.can_redo(),
        }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Outcome {
    Accepted { events: Vec<Event> },
    Rejected { rejection: Rejection },
}

impl From<Result<Vec<Event>, Rejection>> for Outcome {
    fn from(result: Result<Vec<Event>, Rejection>) -> Self {
        match result {
            Ok(events) => Self::Accepted { events },
            Err(rejection) => Self::Rejected { rejection },
        }
    }
}
