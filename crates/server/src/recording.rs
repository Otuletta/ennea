use sudoku_game::Recording;
use wasm_bindgen::prelude::*;

use crate::to_js;

#[wasm_bindgen]
pub fn record(game: JsValue) -> Result<JsValue, JsError> {
    let saved = serde_wasm_bindgen::from_value(game)?;
    to_js(&Recording::replay(saved)?)
}

#[wasm_bindgen]
pub fn disguise(recording: JsValue, seed: u64) -> Result<JsValue, JsError> {
    let recording: Recording = serde_wasm_bindgen::from_value(recording)?;
    to_js(&recording.disguised(seed)?)
}
