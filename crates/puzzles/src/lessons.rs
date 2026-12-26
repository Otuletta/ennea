use rand::prelude::*;
use rand_pcg::Pcg64Mcg;
use sudoku_core::Grid;
use sudoku_solver::{CandidateGrid, CandidateSet, Level, Technique, path_to_placement};

use crate::{Puzzle, Symmetry};

const ATTEMPTS: usize = 64;

pub const TAUGHT: [Technique; 22] = [
    Technique::FullHouse,
    Technique::HiddenSingleInBlock,
    Technique::HiddenSingleInLine,
    Technique::NakedSingle,
    Technique::Pointing,
    Technique::Claiming,
    Technique::NakedPair,
    Technique::HiddenPair,
    Technique::NakedTriple,
    Technique::HiddenTriple,
    Technique::XWing,
    Technique::Skyscraper,
    Technique::TwoStringKite,
    Technique::XyWing,
    Technique::UniqueRectangle,
    Technique::WWing,
    Technique::XyzWing,
    Technique::BugPlusOne,
    Technique::Swordfish,
    Technique::XChain,
    Technique::XyChain,
    Technique::AlternatingChain,
];

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Exercise {
    pub technique: Technique,
    pub effort: u32,
    pub notes: CandidateSet,
}

impl Exercise {
    pub fn find(position: &Grid) -> Option<Self> {
        let mut board = CandidateGrid::new(position);
        let path = path_to_placement(&board);
        let (last, earlier) = path.split_last()?;
        last.placement()?;

        let (key, earlier) = match earlier.split_last() {
            Some((key, before)) if is_basic(last.technique) => (key, before),
            _ => (last, earlier),
        };
        let is_hardest = path
            .iter()
            .all(|step| step.technique.weight() <= key.technique.weight());

        for step in earlier {
            step.apply(&mut board);
        }
        is_hardest.then(|| Self {
            technique: key.technique,
            effort: key.effort(),
            notes: if is_basic(key.technique) {
                CandidateSet::EMPTY
            } else {
                board.all()
            },
        })
    }
}

pub fn pick(technique: Technique, seed: u64) -> Option<(Puzzle, Exercise)> {
    let mut rng = Pcg64Mcg::seed_from_u64(seed);
    let grids: Vec<Grid> = grids(technique).collect();
    let grid = grids.get(seed as usize % grids.len().max(1))?;

    (0..ATTEMPTS)
        .map(|_| Symmetry::random(&mut rng).apply(grid))
        .chain([*grid])
        .find_map(|position| {
            let exercise = Exercise::find(&position)?;
            let puzzle = Puzzle::new(position, technique.level()).ok()?;
            (exercise.technique == technique).then_some((puzzle, exercise))
        })
}

pub fn grids(technique: Technique) -> impl Iterator<Item = Grid> {
    source(technique)
        .lines()
        .filter_map(|line| line.parse().ok())
}

fn is_basic(technique: Technique) -> bool {
    technique.level() <= Level::Easy
}

fn source(technique: Technique) -> &'static str {
    match technique {
        Technique::FullHouse => include_str!("../lessons/full-house.txt"),
        Technique::HiddenSingleInBlock => include_str!("../lessons/hidden-single-in-block.txt"),
        Technique::HiddenSingleInLine => include_str!("../lessons/hidden-single-in-line.txt"),
        Technique::NakedSingle => include_str!("../lessons/naked-single.txt"),
        Technique::Pointing => include_str!("../lessons/pointing.txt"),
        Technique::Claiming => include_str!("../lessons/claiming.txt"),
        Technique::NakedPair => include_str!("../lessons/naked-pair.txt"),
        Technique::HiddenPair => include_str!("../lessons/hidden-pair.txt"),
        Technique::NakedTriple => include_str!("../lessons/naked-triple.txt"),
        Technique::HiddenTriple => include_str!("../lessons/hidden-triple.txt"),
        Technique::XWing => include_str!("../lessons/x-wing.txt"),
        Technique::Skyscraper => include_str!("../lessons/skyscraper.txt"),
        Technique::TwoStringKite => include_str!("../lessons/two-string-kite.txt"),
        Technique::XyWing => include_str!("../lessons/xy-wing.txt"),
        Technique::UniqueRectangle => include_str!("../lessons/unique-rectangle.txt"),
        Technique::WWing => include_str!("../lessons/w-wing.txt"),
        Technique::XyzWing => include_str!("../lessons/xyz-wing.txt"),
        Technique::BugPlusOne => include_str!("../lessons/bug+1.txt"),
        Technique::Swordfish => include_str!("../lessons/swordfish.txt"),
        Technique::XChain => include_str!("../lessons/x-chain.txt"),
        Technique::XyChain => include_str!("../lessons/xy-chain.txt"),
        Technique::AlternatingChain => include_str!("../lessons/alternating-chain.txt"),
        Technique::NakedQuad | Technique::HiddenQuad | Technique::Jellyfish => "",
    }
}
