use sudoku_core::{Cell, CellSet, Digit, Grid};

use super::Contest;
use crate::Millis;
use crate::insight::easiest_cells;
use crate::multiplayer::powers::Golden;
use crate::multiplayer::{Event, Message};

impl Contest {
    pub(super) fn move_golden(&mut self, now: Millis) -> Message {
        let is_hidden = self.golden().and_then(Golden::cell).is_none();
        let cell = if is_hidden {
            self.choose_golden()
        } else {
            None
        };
        if let Some(powers) = &mut self.powers {
            powers.golden = match cell {
                Some(cell) => Golden::shine(cell, now),
                None => Golden::hide(now, &mut powers.dice),
            };
        }
        Message::to_everyone(Event::GoldenMoved { cell })
    }

    fn choose_golden(&mut self) -> Option<Cell> {
        let boards = || self.sides.values().filter(|side| side.is_playing());
        let known_to_all = |cell: Cell| -> Option<Digit> {
            let digit = self.puzzle.solution().get(cell)?;
            boards()
                .all(|side| side.board.digit(cell).is_some())
                .then_some(digit)
        };
        let mut common = Grid::EMPTY;
        for cell in Cell::all() {
            common.set(cell, known_to_all(cell));
        }
        let open = boards().fold(CellSet::ALL, |open, side| open & side.board.open());
        let easy = easiest_cells(&common) & open;
        let choices = if easy.is_empty() { open } else { easy };
        self.pick(choices.iter())
    }
}
