use serde::Serialize;
use sudoku_game::Millis;
use sudoku_game::multiplayer::{self, PlayerId, PlayerName};
use wasm_bindgen::prelude::*;

use crate::delivery::Outcome;

#[wasm_bindgen]
pub struct Room(multiplayer::Room);

#[wasm_bindgen]
impl Room {
    pub fn open(settings: JsValue, access: JsValue, seed: u64) -> Result<Self, JsError> {
        let settings = serde_wasm_bindgen::from_value(settings)?;
        let access = serde_wasm_bindgen::from_value(access)?;
        Ok(Self(multiplayer::Room::new(settings, access, seed)))
    }

    pub fn restore(saved: &str) -> Result<Self, JsError> {
        Ok(Self(serde_json::from_str(saved)?))
    }

    pub fn save(&self) -> Result<String, JsError> {
        Ok(serde_json::to_string(&self.0)?)
    }

    pub fn join(&mut self, player: u32, name: String, now: u64) -> Result<JsValue, JsError> {
        let name = PlayerName::try_from(name)?;
        let result = self.0.join(PlayerId(player), name, Millis(now));
        to_js(&Outcome::new(&self.0, result))
    }

    pub fn disconnect(&mut self, player: u32, now: u64) -> Result<JsValue, JsError> {
        let result = self.0.disconnect(PlayerId(player), Millis(now));
        to_js(&Outcome::new(&self.0, result))
    }

    pub fn handle(&mut self, player: u32, command: JsValue, now: u64) -> Result<JsValue, JsError> {
        let command = serde_wasm_bindgen::from_value(command)?;
        let result = self.0.handle(PlayerId(player), command, Millis(now));
        to_js(&Outcome::new(&self.0, result))
    }

    pub fn tick(&mut self, now: u64) -> Result<JsValue, JsError> {
        let result = self.0.tick(Millis(now));
        to_js(&Outcome::new(&self.0, result))
    }

    #[wasm_bindgen(js_name = nextTick)]
    pub fn next_tick(&self) -> Option<u64> {
        self.0.next_tick().map(|due| due.0)
    }

    pub fn openings(&self) -> usize {
        self.0.openings()
    }

    pub fn view(&self, player: u32) -> Result<JsValue, JsError> {
        to_js(&self.0.view(PlayerId(player)).ok())
    }

    pub fn chat(&self) -> Result<JsValue, JsError> {
        to_js(&self.0.chat().collect::<Vec<_>>())
    }

    pub fn recap(&self) -> Result<JsValue, JsError> {
        to_js(&self.0.recap().ok())
    }
}

fn to_js(value: &impl Serialize) -> Result<JsValue, JsError> {
    let serializer = serde_wasm_bindgen::Serializer::json_compatible();
    Ok(value.serialize(&serializer)?)
}
