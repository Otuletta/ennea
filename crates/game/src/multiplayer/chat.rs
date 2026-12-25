use std::collections::VecDeque;

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::{Player, PlayerId, PlayerName, Rejection};
use crate::Millis;

const MOST_LINES: usize = 60;
const BURST: usize = 6;
const BURST_TIME: Millis = Millis::from_secs(10);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Error)]
#[error("a chat line has between 1 and {} characters", ChatText::LONGEST)]
pub struct InvalidChatText;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(try_from = "String", into = "String")]
pub struct ChatText(String);

impl ChatText {
    pub const LONGEST: usize = 160;

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl TryFrom<String> for ChatText {
    type Error = InvalidChatText;

    fn try_from(text: String) -> Result<Self, Self::Error> {
        let text = text.trim();
        let is_valid =
            (1..=Self::LONGEST).contains(&text.chars().count()) && !text.contains(char::is_control);
        is_valid
            .then(|| Self(text.to_owned()))
            .ok_or(InvalidChatText)
    }
}

impl From<ChatText> for String {
    fn from(text: ChatText) -> Self {
        text.0
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ChatLine {
    pub id: u32,
    pub at: Millis,
    pub player: PlayerId,
    pub name: PlayerName,
    pub text: ChatText,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Reaction {
    Clap,
    Fire,
    Laugh,
    Wow,
    Cry,
    Hurry,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct Chat {
    said: u32,
    lines: VecDeque<ChatLine>,
}

impl Chat {
    pub fn said(&self) -> u32 {
        self.said
    }

    pub fn lines(&self) -> impl Iterator<Item = &ChatLine> {
        self.lines.iter()
    }

    pub fn say(
        &mut self,
        speaker: &Player,
        text: ChatText,
        now: Millis,
    ) -> Result<ChatLine, Rejection> {
        let is_recent =
            |line: &&ChatLine| line.player == speaker.id && now.since(line.at) < BURST_TIME;
        if self.lines().filter(is_recent).count() >= BURST {
            return Err(Rejection::TooFast);
        }
        self.said += 1;
        let line = ChatLine {
            id: self.said,
            at: now,
            player: speaker.id,
            name: speaker.name.clone(),
            text,
        };
        self.lines.push_back(line.clone());
        if self.lines.len() > MOST_LINES {
            self.lines.pop_front();
        }
        Ok(line)
    }
}
