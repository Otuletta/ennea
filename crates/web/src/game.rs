use serde::Serialize;
use sudoku_game::Millis;
use sudoku_game::solo::{Rules, SavedSession, Session};
use sudoku_puzzles::{catalog, daily, lessons};
use sudoku_solver::Technique;
use wasm_bindgen::prelude::*;

use crate::view::{GameView, Outcome};

#[wasm_bindgen]
pub struct Game(Session);

#[wasm_bindgen]
impl Game {
    pub fn start(
        level: &str,
        seed: u64,
        mistake_limit: Option<u32>,
        now: u64,
    ) -> Result<Self, JsError> {
        let puzzle = catalog::pick(level.parse()?, seed);
        let rules = Rules {
            mistake_limit,
            ..Rules::default()
        };
        Ok(Self(Session::start(puzzle, rules, Millis(now))))
    }

    pub fn daily(day: u32, now: u64) -> Self {
        let puzzle = daily::pick(day);
        Self(Session::start(puzzle, Rules::default(), Millis(now)))
    }

    pub fn lesson(technique: JsValue, seed: u32, now: u64) -> Result<Self, JsError> {
        let technique: Technique = serde_wasm_bindgen::from_value(technique)?;
        let (puzzle, exercise) = lessons::pick(technique, u64::from(seed))
            .ok_or_else(|| JsError::new("there is no lesson for this technique"))?;
        Ok(Self(Session::practice(
            puzzle,
            &exercise.notes,
            Millis(now),
        )))
    }

    pub fn restore(saved: JsValue) -> Result<Self, JsError> {
        let saved: SavedSession = serde_wasm_bindgen::from_value(saved)?;
        Ok(Self(Session::restore(saved)?))
    }

    pub fn save(&self) -> Result<JsValue, JsError> {
        to_js(&self.0.save())
    }

    pub fn apply(&mut self, action: JsValue, now: u64) -> Result<JsValue, JsError> {
        let action = serde_wasm_bindgen::from_value(action)?;
        to_js(&Outcome::from(self.0.apply(action, Millis(now))))
    }

    pub fn view(&self) -> Result<JsValue, JsError> {
        to_js(&GameView::from(&self.0))
    }

    pub fn review(&self) -> Result<JsValue, JsError> {
        to_js(&self.0.review())
    }

    pub fn elapsed(&self, now: u64) -> u64 {
        self.0.elapsed(Millis(now)).0
    }
}

fn to_js(value: &impl Serialize) -> Result<JsValue, JsError> {
    let serializer = serde_wasm_bindgen::Serializer::json_compatible();
    Ok(value.serialize(&serializer)?)
}
