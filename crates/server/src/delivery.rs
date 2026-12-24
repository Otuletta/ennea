use std::collections::BTreeMap;

use serde::Serialize;
use sudoku_game::multiplayer::{Event, PlayerId, Rejection, Room, RoomView, Update};

#[derive(Serialize)]
pub struct Delivery {
    to: PlayerId,
    events: Vec<Event>,
    view: Option<RoomView>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase", tag = "type")]
pub enum Outcome {
    Accepted { deliveries: Vec<Delivery> },
    Rejected { rejection: Rejection },
}

impl Outcome {
    pub fn new(room: &Room, result: Result<Update, Rejection>) -> Self {
        match result {
            Ok(update) => Self::Accepted {
                deliveries: deliveries(room, &update),
            },
            Err(rejection) => Self::Rejected { rejection },
        }
    }
}

fn deliveries(room: &Room, update: &Update) -> Vec<Delivery> {
    let mut inboxes: BTreeMap<PlayerId, Vec<Event>> = BTreeMap::new();
    for message in &update.messages {
        for player in room.recipients(message.to) {
            inboxes
                .entry(player)
                .or_default()
                .push(message.event.clone());
        }
    }

    inboxes
        .into_iter()
        .map(|(to, events)| Delivery {
            to,
            view: if events.iter().all(Event::is_fleeting) {
                None
            } else {
                room.view(to).ok()
            },
            events,
        })
        .collect()
}
