use crate::board::{Board, Edit};
use sudoku_core::CellSet;

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct History {
    done: Vec<Vec<Edit>>,
    undone: Vec<Vec<Edit>>,
}

impl History {
    pub fn record(&mut self, edits: Vec<Edit>) {
        self.done.push(edits);
        self.undone.clear();
    }

    pub fn can_undo(&self) -> bool {
        !self.done.is_empty()
    }

    pub fn can_redo(&self) -> bool {
        !self.undone.is_empty()
    }

    pub fn undo(&mut self, board: &mut Board) -> Option<CellSet> {
        let edits = self.done.pop()?;
        for edit in edits.iter().rev() {
            board.set(edit.cell, edit.before);
        }
        let cells = touched(&edits);
        self.undone.push(edits);
        Some(cells)
    }

    pub fn redo(&mut self, board: &mut Board) -> Option<CellSet> {
        let edits = self.undone.pop()?;
        for edit in &edits {
            board.set(edit.cell, edit.after);
        }
        let cells = touched(&edits);
        self.done.push(edits);
        Some(cells)
    }
}

pub fn touched(edits: &[Edit]) -> CellSet {
    edits.iter().map(|edit| edit.cell).collect()
}
