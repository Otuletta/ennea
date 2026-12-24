# Sudoku

A sudoku engine that measures difficulty the way a person experiences it.

Most apps grade puzzles by counting clues. This one solves each puzzle with 25 human techniques, from full houses to alternating chains, and grades it by what a player has to see. Every catalog puzzle has a single solution and can be solved without guessing.

The engine is pure Rust with no I/O, clocks or global randomness, so the same rules run in a browser, on a server and on a phone.

## Layout

| Crate | Responsibility |
| --- | --- |
| [`sudoku-core`](crates/core) | Cells, houses, grids and an exact solver |
| [`sudoku-solver`](crates/solver) | Human techniques, explained steps and difficulty rating |
| [`sudoku-puzzles`](crates/puzzles) | Generator, symmetries and a catalog of 3,000 puzzles |
| [`sudoku-game`](crates/game) | Single player sessions and multiplayer rooms |
| [`sudoku-cli`](crates/cli) | Command line tools |
| [`sudoku-web`](crates/web) | WebAssembly bindings for the browser |

Each crate depends only on the ones above it.

The web app lives in [`apps/web`](apps/web), written in Svelte and TypeScript. It draws the board and plays animations. Every rule comes from the engine.

## Difficulty

A puzzle is solved in rounds. Each round uses the simplest technique available and applies everything it reveals. The hardest technique sets the level, and the effort of all rounds adds up to the score. A puzzle with one narrow path takes more rounds, so it scores higher than one with many openings.

| Level | Hardest technique | Score |
| --- | --- | --- |
| Beginner | Hidden singles in blocks | 10–28 |
| Easy | Hidden singles in lines, naked singles | 32–54 |
| Medium | Locked candidates, pairs, naked triples | 60–100 |
| Hard | X-Wing, skyscraper, XY-Wing, quads | 105–190 |
| Expert | Swordfish, unique rectangles, simple chains | 200–380 |
| Master | Alternating inference chains | 400–900 |

From medium up, the techniques that define the level are needed in at least two rounds.

Rotating, reflecting or relabelling a puzzle never changes its rating, so every catalog entry yields many fresh boards of identical difficulty.

## Multiplayer

| Mode | Rules |
| --- | --- |
| Race | Each team has its own board. The first to fill it wins. |
| Conquest | One shared board. Each cell belongs to whoever solves it first and pays by the technique it required. |
| Co-op | Everyone solves one board together. |

A wrong digit never lands on the board. It freezes the player for 5 seconds, and 5 more for each further mistake, up to 30.

## Web app

Needs Node 22.12 or later and `wasm-bindgen-cli`, whose version must match the one in `Cargo.toml`.

```sh
cargo install wasm-bindgen-cli --version 0.2.129
cd apps/web
npm install
npm run dev
npm run check
npm test
```

## Engine

```sh
cargo test
cargo clippy --all-targets
cargo run --release -p sudoku-cli -- generate expert --count 3
cargo run --release -p sudoku-cli -- rate <81 characters>
cargo run --release -p sudoku-cli -- explain <81 characters>
cargo run --release -p sudoku-cli -- catalog crates/puzzles/catalog
```
