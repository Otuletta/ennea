use serde::Serialize;
use sudoku_game::Millis;
use sudoku_game::multiplayer::{self, PlayerId, PlayerName};
use wasm_bindgen::prelude::*;

use crate::delivery::Outcome;

#[wasm_bindgen]
pub struct Room(multiplayer::Room);

#[wasm_bindgen]
impl Room {
    pub fn open(settings: JsValue, seed: u64) -> Result<Self, JsError> {
        let settings = serde_wasm_bindgen::from_value(settings)?;
        Ok(Self(multiplayer::Room::new(settings, seed)))
    }

    pub fn restore(saved: &str) -> Result<Self, JsError> {
        Ok(Self(serde_json::from_str(saved)?))
    }

    pub fn save(&self) -> Result<String, JsError> {
        Ok(serde_json::to_string(&self.0)?)
    }

    pub fn join(&mut self, player: u32, name: String) -> Result<JsValue, JsError> {
        let result = self.0.join(PlayerId(player), PlayerName::try_from(name)?);
        to_js(&Outcome::new(&self.0, result))
    }

    pub fn disconnect(&mut self, player: u32) -> Result<JsValue, JsError> {
        let result = self.0.disconnect(PlayerId(player));
        to_js(&Outcome::new(&self.0, result))
    }

    pub fn handle(&mut self, player: u32, command: JsValue, now: u64) -> Result<JsValue, JsError> {
        let command = serde_wasm_bindgen::from_value(command)?;
        let result = self.0.handle(PlayerId(player), command, Millis(now));
        to_js(&Outcome::new(&self.0, result))
    }

    pub fn recap(&self) -> Result<JsValue, JsError> {
        to_js(&self.0.recap()?)
    }
}

fn to_js(value: &impl Serialize) -> Result<JsValue, JsError> {
    let serializer = serde_wasm_bindgen::Serializer::json_compatible();
    Ok(value.serialize(&serializer)?)
}
