use proptest::prelude::*;
use sudoku_core::{Cell, CellSet, Digit, DigitSet, Grid, House, ParseGridError};

const SOLVED: &str =
    "534678912672195348198342567859761423426853791713924856961537284287419635345286179";

fn cell(row: u8, column: u8) -> Cell {
    Cell::at(row, column).unwrap()
}

fn digit(value: u8) -> Digit {
    Digit::new(value).unwrap()
}

#[test]
fn every_cell_has_twenty_symmetric_peers() {
    for cell in Cell::all() {
        assert_eq!(cell.peers().len(), 20);
        assert!(!cell.sees(cell));
        assert!(cell.peers().iter().all(|peer| peer.sees(cell)));
    }
}

#[test]
fn each_kind_of_house_covers_the_board() {
    for houses in [
        House::rows().collect::<Vec<_>>(),
        House::columns().collect(),
        House::blocks().collect(),
    ] {
        let covered = houses
            .iter()
            .fold(CellSet::EMPTY, |cells, house| cells | house.cells());
        assert_eq!(covered, CellSet::ALL);
        assert!(houses.iter().all(|house| house.cells().len() == 9));
    }
}

#[test]
fn cells_belong_to_the_houses_they_report() {
    for cell in Cell::all() {
        assert!(
            cell.houses()
                .iter()
                .all(|house| house.cells().contains(cell))
        );
    }
}

#[test]
fn out_of_range_values_are_rejected() {
    assert!(Digit::new(0).is_none());
    assert!(Digit::new(10).is_none());
    assert!(Cell::new(81).is_none());
    assert!(Cell::at(9, 0).is_none());
    assert!(serde_json::from_str::<Digit>("0").is_err());
    assert!(serde_json::from_str::<Cell>("81").is_err());
}

#[test]
fn grid_parsing_reports_what_is_wrong() {
    assert_eq!("123".parse::<Grid>(), Err(ParseGridError::WrongLength(3)));
    assert_eq!(
        "x".parse::<Grid>(),
        Err(ParseGridError::UnexpectedCharacter('x'))
    );
}

#[test]
fn a_solved_grid_has_no_conflicts() {
    let grid: Grid = SOLVED.parse().unwrap();
    assert!(grid.is_solved());
    assert!(grid.conflicts().is_empty());
}

#[test]
fn conflicts_include_every_clashing_cell() {
    let mut grid = Grid::EMPTY;
    grid.set(cell(0, 0), Some(digit(5)));
    grid.set(cell(0, 8), Some(digit(5)));
    grid.set(cell(4, 4), Some(digit(5)));

    let expected: CellSet = [cell(0, 0), cell(0, 8)].into_iter().collect();
    assert_eq!(grid.conflicts(), expected);
}

#[test]
fn candidates_exclude_digits_seen_by_the_cell() {
    let mut grid = Grid::EMPTY;
    grid.set(cell(0, 5), Some(digit(1)));
    grid.set(cell(5, 0), Some(digit(2)));
    grid.set(cell(1, 1), Some(digit(3)));

    let seen: DigitSet = [digit(1), digit(2), digit(3)].into_iter().collect();
    assert_eq!(grid.candidates(cell(0, 0)), DigitSet::ALL - seen);
    assert!(grid.candidates(cell(0, 5)).is_empty());
}

#[test]
fn subsets_are_enumerated_once() {
    let digits: DigitSet = (1..=5).map(digit).collect();
    assert_eq!(digits.subsets(2).count(), 10);
    assert!(digits.subsets(3).all(|subset| subset.is_subset(digits)));
}

proptest! {
    #[test]
    fn grids_survive_a_round_trip(text in "[1-9.]{81}") {
        let grid: Grid = text.parse().unwrap();
        prop_assert_eq!(grid.to_string(), text);

        let json = serde_json::to_string(&grid).unwrap();
        prop_assert_eq!(serde_json::from_str::<Grid>(&json).unwrap(), grid);
    }

    #[test]
    fn cell_sets_behave_like_sets(
        left in prop::collection::hash_set(0u8..81, 0..81),
        right in prop::collection::hash_set(0u8..81, 0..81),
    ) {
        let to_set = |indices: &std::collections::HashSet<u8>| -> CellSet {
            indices.iter().filter_map(|&index| Cell::new(index)).collect()
        };
        let (a, b) = (to_set(&left), to_set(&right));

        prop_assert_eq!((a | b).len(), left.union(&right).count());
        prop_assert_eq!((a & b).len(), left.intersection(&right).count());
        prop_assert_eq!((a - b).len(), left.difference(&right).count());
        prop_assert_eq!(a.iter().count(), left.len());
        prop_assert_eq!(a.is_disjoint(b), left.is_disjoint(&right));
    }
}
