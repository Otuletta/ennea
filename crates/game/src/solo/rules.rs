use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Feedback {
    Instant,
    WhenFilled,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Rules {
    pub feedback: Feedback,
    pub mistake_limit: Option<u32>,
    pub hint_limit: Option<u32>,
    pub tidy_notes: bool,
}

impl Default for Rules {
    fn default() -> Self {
        Self {
            feedback: Feedback::Instant,
            mistake_limit: Some(3),
            hint_limit: Some(3),
            tidy_notes: true,
        }
    }
}
