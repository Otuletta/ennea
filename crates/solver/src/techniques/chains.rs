use itertools::Itertools;

use crate::{Candidate, CandidateGrid, CandidateSet, Link, LinkKind, Step, Technique};

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Links {
    SameDigit,
    BivalueCells,
    Any,
}

struct Node {
    candidate: Candidate,
    parent: Option<usize>,
}

struct Chain {
    path: Vec<Candidate>,
    eliminations: CandidateSet,
}

const SHORTEST: usize = 3;

pub fn shortest(board: &CandidateGrid, technique: Technique, links: Links) -> Vec<Step> {
    let mut chains: Vec<Chain> = Vec::new();
    for start in board.all().iter() {
        let limit = chains.first().map(|chain| chain.path.len() - 1);
        let found = chains_from(board, links, start, limit);
        let is_shorter = match (found.first(), limit) {
            (Some(chain), Some(limit)) => chain.path.len() - 1 < limit,
            _ => false,
        };
        if is_shorter {
            chains.clear();
        }
        chains.extend(found);
    }

    chains
        .into_iter()
        .filter_map(|chain| {
            Step::eliminate(technique, chain.eliminations)
                .map(|step| step.linked_by(describe(&chain.path)))
        })
        .collect()
}

fn chains_from(
    board: &CandidateGrid,
    links: Links,
    start: Candidate,
    limit: Option<usize>,
) -> Vec<Chain> {
    let mut nodes = vec![Node {
        candidate: start,
        parent: None,
    }];
    let mut reached_on = CandidateSet::EMPTY;
    let mut reached_off = CandidateSet::from_iter([start]);
    let mut frontier = 0..1;
    let mut length = 0;

    while !frontier.is_empty() && limit.is_none_or(|limit| length < limit) {
        let turning_on = length % 2 == 0;
        let discovered = nodes.len();
        for parent in frontier {
            let from = nodes[parent].candidate;
            let (neighbours, reached) = if turning_on {
                (links.strong(board, from), &mut reached_on)
            } else {
                (links.weak(board, from), &mut reached_off)
            };
            let fresh = neighbours - *reached;
            *reached |= fresh;
            nodes.extend(fresh.iter().map(|candidate| Node {
                candidate,
                parent: Some(parent),
            }));
        }
        length += 1;
        frontier = discovered..nodes.len();

        if turning_on && length >= SHORTEST {
            let chains = frontier
                .clone()
                .filter_map(|end| conclude(board, links, &nodes, end))
                .collect_vec();
            if !chains.is_empty() {
                return chains;
            }
        }
    }
    Vec::new()
}

fn conclude(board: &CandidateGrid, links: Links, nodes: &[Node], end: usize) -> Option<Chain> {
    let start = nodes[0].candidate;
    let eliminations = links.weak(board, start) & links.weak(board, nodes[end].candidate);
    if eliminations.is_empty() {
        return None;
    }

    let mut path = std::iter::successors(Some(end), |&index| nodes[index].parent)
        .map(|index| nodes[index].candidate)
        .collect_vec();
    path.reverse();
    Some(Chain { path, eliminations })
}

fn describe(path: &[Candidate]) -> Vec<Link> {
    path.iter()
        .copied()
        .tuple_windows()
        .zip([LinkKind::Strong, LinkKind::Weak].into_iter().cycle())
        .map(|((from, to), kind)| Link { from, to, kind })
        .collect()
}

impl Links {
    fn strong(self, board: &CandidateGrid, from: Candidate) -> CandidateSet {
        let mut neighbours = CandidateSet::EMPTY;
        if self != Self::BivalueCells {
            for house in from.cell.houses() {
                let others = board.spots(from.digit, house).without(from.cell);
                if others.len() == 1 {
                    neighbours.insert_all(from.digit, others);
                }
            }
        }
        if self != Self::SameDigit {
            let others = board.candidates(from.cell).without(from.digit);
            if let Some(digit) = others.only() {
                neighbours.insert(Candidate {
                    cell: from.cell,
                    digit,
                });
            }
        }
        neighbours
    }

    fn weak(self, board: &CandidateGrid, from: Candidate) -> CandidateSet {
        let mut neighbours = CandidateSet::EMPTY;
        neighbours.insert_all(from.digit, board.cells_with(from.digit) & from.cell.peers());
        if self == Self::Any {
            for digit in board.candidates(from.cell).without(from.digit).iter() {
                neighbours.insert(Candidate {
                    cell: from.cell,
                    digit,
                });
            }
        }
        neighbours
    }
}
