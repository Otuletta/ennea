# Sudoku

A sudoku engine that measures difficulty the way a person experiences it.

Most apps grade puzzles by counting clues. This one solves each puzzle with 25 human techniques, from full houses to alternating chains, and grades it by what a player has to see. Every catalog puzzle has a single solution and can be solved without guessing.

The engine is pure Rust with no I/O, clocks or global randomness, so the same rules run in a browser, on a server and on a phone.

## Layout

| Crate                              | Responsibility                                          |
| ---------------------------------- | ------------------------------------------------------- |
| [`sudoku-core`](crates/core)       | Cells, houses, grids and an exact solver                |
| [`sudoku-solver`](crates/solver)   | Human techniques, explained steps and difficulty rating |
| [`sudoku-puzzles`](crates/puzzles) | Generator, symmetries and a catalog of 3,000 puzzles    |
| [`sudoku-game`](crates/game)       | Single player sessions and multiplayer rooms            |
| [`sudoku-cli`](crates/cli)         | Command line tools                                      |
| [`sudoku-web`](crates/web)         | WebAssembly bindings for the browser                    |
| [`sudoku-server`](crates/server)   | WebAssembly bindings for the room server                |

Each crate depends only on the ones above it, and the two sets of bindings never on each other.

| Package                           | Responsibility                                                       |
| --------------------------------- | -------------------------------------------------------------------- |
| [`@sudoku/web`](apps/web)         | The game, in Svelte and TypeScript                                   |
| [`@sudoku/server`](apps/server)   | Multiplayer rooms on Cloudflare Workers, one Durable Object per room |
| [`@sudoku/model`](packages/model) | Types shared by both, including the network messages                 |

The apps draw, animate and carry messages. Every rule comes from the engine.

## Difficulty

A puzzle is solved in rounds. Each round uses the simplest technique available and applies everything it reveals. The hardest technique sets the level, and the effort of all rounds adds up to the score. A puzzle with one narrow path takes more rounds, so it scores higher than one with many openings.

| Level    | Hardest technique                           | Score   |
| -------- | ------------------------------------------- | ------- |
| Beginner | Hidden singles in blocks                    | 10–28   |
| Easy     | Hidden singles in lines, naked singles      | 32–54   |
| Medium   | Locked candidates, pairs, naked triples     | 60–100  |
| Hard     | X-Wing, skyscraper, XY-Wing, quads          | 105–190 |
| Expert   | Swordfish, unique rectangles, simple chains | 200–380 |
| Master   | Alternating inference chains                | 400–900 |

From medium up, the techniques that define the level are needed in at least two rounds.

Rotating, reflecting or relabelling a puzzle never changes its rating, so every catalog entry yields many fresh boards of identical difficulty.

## Multiplayer

| Mode     | Rules                                                                                                 |
| -------- | ----------------------------------------------------------------------------------------------------- |
| Race     | Each team has its own board. The first to fill it wins.                                               |
| Conquest | One shared board. Each cell belongs to whoever solves it first and pays by the technique it required. |
| Co-op    | Everyone solves one board together.                                                                   |

A wrong digit never lands on the board. It freezes the player for 5 seconds, and 5 more for each further mistake, up to 30.

Up to 16 players share a room. They enter with a six digit code and can pair up before starting. Closing the window or losing the network keeps the seat, and an empty room is deleted after 30 minutes.

The server checks every move and sends the result to each player, without the digits of other boards. When a match ends, everyone can replay it, see where each team got stuck and study the step that was missing.

## Running it

Needs Node 22.12 or later, Rust and `wasm-bindgen-cli`, whose version must match the one in `Cargo.toml`.

```sh
cargo install wasm-bindgen-cli --version 0.2.129
npm install
npm run dev
```

The game opens at `http://localhost:5173` with the room server included. To try multiplayer alone, open the same room in two windows.

```sh
npm run check
npx playwright install chromium firefox webkit
npm test
npm run build
```

Browser tests run in Chromium, Firefox and WebKit, the engine behind Safari. Add `-- --project=chromium` to `npm test` for a quicker pass.

## Engine

```sh
cargo test
cargo clippy --all-targets
cargo run --release -p sudoku-cli -- generate expert --count 3
cargo run --release -p sudoku-cli -- rate <81 characters>
cargo run --release -p sudoku-cli -- explain <81 characters>
cargo run --release -p sudoku-cli -- catalog crates/puzzles/catalog
```
