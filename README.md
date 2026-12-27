# Enneada

A sudoku engine that measures difficulty the way a person experiences it.

Most apps grade puzzles by counting clues. This one solves each puzzle with 25 human techniques, from full houses to alternating chains, and grades it by what a player has to see. Every catalog puzzle has a single solution and can be solved without guessing.

The engine is pure Rust with no I/O, clocks or global randomness, so the same rules run in a browser, on a server and on a phone.

## Layout

| Crate                              | Responsibility                                                                     |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| [`sudoku-core`](crates/core)       | Cells, houses, grids and an exact solver                                           |
| [`sudoku-solver`](crates/solver)   | Human techniques, explained steps and difficulty rating                            |
| [`sudoku-puzzles`](crates/puzzles) | Generator, symmetries, a catalog of 3,000 puzzles and the exercises of each lesson |
| [`sudoku-game`](crates/game)       | Single player sessions and multiplayer rooms                                       |
| [`sudoku-cli`](crates/cli)         | Command line tools                                                                 |
| [`sudoku-web`](crates/web)         | WebAssembly bindings for the browser                                               |
| [`sudoku-server`](crates/server)   | WebAssembly bindings for the room server                                           |

Each crate depends only on the ones above it, and the two sets of bindings never on each other.

| Package                           | Responsibility                                                                    |
| --------------------------------- | --------------------------------------------------------------------------------- |
| [`@sudoku/web`](apps/web)         | The game, in Svelte and TypeScript                                                |
| [`@sudoku/server`](apps/server)   | Rooms, challenges, accounts and friends on Node and Postgres                      |
| [`@sudoku/model`](packages/model) | Types shared by both, including the network messages and the order of the lessons |

The apps draw, animate and carry messages. Every rule comes from the engine.

The symbol and the app icon are in [`brand`](brand), as vectors.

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

## Points

Alone and in every room, a digit pays by the hardest technique its cell required at that moment.

| Technique of | Points |
| ------------ | ------ |
| Beginner     | 10     |
| Easy         | 15     |
| Medium       | 30     |
| Hard         | 60     |
| Expert       | 100    |
| Master       | 150    |

A streak multiplies them: twice after 10 correct digits in a row, three times after 25. When several sides share one board, those steps are divided between them. A mistake or a hint ends the streak, and the digit after a hint pays nothing. Each cell pays once. A team earns points and builds its streak together.

Winning adds a point for every second left out of 10, 15, 20, 30, 45 or 60 minutes, depending on the level. A room pays them to the winner, unless the rivals just left. The best win of each level is kept as the record.

## Playing alone

Before starting, the player chooses a level and how many mistakes end the game: 1, 3, 5, 10 or no limit. Three hints explain the next step. Notes are taken by hand, and any move can be undone and redone.

The daily sudoku is the same for everybody. It has three mistakes and gets harder through the week, from Easy on Monday to Master on Sunday. Solving it on consecutive days makes a streak, and the result can be shared without giving the puzzle away. Once a month, a streak of two days or more survives a missed day.

A calendar shows every month since January 2026. Past days can still be solved: they do not lengthen the streak, but they count for the medal of the month, which takes all of its days.

### Learning

Whoever has never played starts with the rules at `/how-to-play`: a few steps on a real board, where the player places the first digit and the rope comes undone at the end. On a computer, they also list the keys.

The learning path has 22 stages, one per technique, from full houses to alternating chains. Naked quads, hidden quads and jellyfish are left out, because real puzzles hardly ever need them. Each stage starts with an example that is played step by step. Then come three exercises, and only those solved with the technique, without hints or mistakes, count. Finishing a stage opens the next one.

An exercise is a position where the simplest way forward is that technique, with the notes already taken. There are 12 per technique in [`lessons`](crates/puzzles/lessons), and symmetries turn each into many.

### Challenges

Any game won alone can become a challenge: a link of twelve digits to the same board with the same rules. Whoever opens it races against the pace of the original game, once, and everybody's times share a table. A challenge is deleted after 60 days without anybody playing it.

## Multiplayer

| Mode        | Rules                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------ |
| Race        | Each team has its own board. The first to fill it wins.                                          |
| Sprint      | Three minutes, each team on its own board. Whoever solves the most cells wins.                   |
| Duel        | Two sides, one rope. Each cell pulls as many points as it pays, and pulling the whole rope wins. |
| Conquest    | One shared board. Each cell belongs to whoever solves it first, and the most points win.         |
| Tic-tac-toe | One shared board. Whoever solves most of a block keeps it, and three blocks in a line win.       |
| Survival    | Each team has its own board. Every so often, whoever is last is out.                             |
| Co-op       | Everyone solves one board together.                                                              |

A wrong digit never lands on the board. It freezes the player for 5 seconds, and 5 more for each further mistake, up to 30.

There are three ways in:

- **Finding a match.** Pick a mode and a level, and the game finds others looking for exactly the same. The match starts on its own shortly after the second player arrives.
- **A recorded race.** Whoever is waiting for others can race against a recording of the same level instead, and the game always says that it is one. The server keeps the last 200 games won in each level, without names, and disguises the board with a symmetry.
- **Opening a room.** Somebody opens a room and shares its six digit code or its link, or invites friends. The host picks the mode, the level and whether there are powers inside, and up to 16 players can pair up before starting.

Friends in a room can write to each other, and everybody can send quick reactions. Strangers only get the reactions. After a match, another one starts with the same players as soon as all of them ask for a rematch.

The host can hand the room over to another player, or kick somebody out for good. Anybody can add a player as a friend, if both have an account, or report them. A report is an email to the address in [`wire.ts`](packages/model/src/wire.ts), with the reason and the last lines that the player wrote in the chat. It needs the same keys as signing in by email.

### Powers

A room can be played with powers. Each match draws three punishments and three boosts out of all of them, and shows them during the countdown. The room explains all of them before it starts.

| Punishment | A mistake…                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------------- |
| Burn       | takes away one of your digits every 4 seconds, up to 3, until you solve a cell.                 |
| Fog        | hides a block for 10 seconds.                                                                   |
| Lock       | closes a block for 15 seconds.                                                                  |
| Blackout   | turns off the highlights and the count of each digit for 15 seconds.                            |
| Bomb       | arms a cell that can already be solved. If it is not solved in 20 seconds, 2 of your digits go. |
| Amnesia    | wipes your notes from a block.                                                                  |
| Thin ice   | makes the next freeze last twice as long, if you slip again within 20 seconds.                  |
| Debt       | leaves your next 3 cells without points. Only in the modes that points decide.                  |

| Boost         | A streak…                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------- |
| Fever         | doubles your points for 15 seconds.                                                       |
| Reveal        | solves a random cell, without points.                                                     |
| Shield        | forgives your next mistake.                                                               |
| Spotlight     | lights up the easiest cell.                                                               |
| Counterattack | sends a rival fog, a lock or a blackout. In co-op, it frees a teammate from a punishment. |
| Domino        | makes your next cell solve another one of the same block.                                 |
| Mirror        | sends the next attack back.                                                               |
| Theft         | takes the boost a rival is keeping.                                                       |
| Wildcard      | fills the cell you choose. It takes 16 correct digits in a row.                           |
| Blizzard      | freezes every rival for 3 seconds. It takes 16 correct digits in a row.                   |
| Auto notes    | writes the notes that the team is missing. It takes 16 correct digits in a row.           |

The first mistake always freezes, and so does another one within 10 seconds, so guessing never pays. Nobody suffers two punishments at once. Every 8 correct digits in a row give a boost, or every 5 to whoever is last, and only one can be kept. From time to time a golden cell shines for everybody, and whoever solves it first gets a boost too.

Closing the window or losing the network keeps the seat, and an empty room is deleted after 30 minutes.

The server checks every move and sends the result to each player, without the digits of other boards. When a match ends, everyone can replay it at the pace it was played or faster, jump to the moments that mattered, see where each team got stuck and study the step that was missing.

## Accounts

Nobody needs one to play, alone or online. An account keeps the name, the results, the records, the days of the daily sudoku and the lessons of a player on every device, and whatever was earned before signing in is added to it.

There are three ways in: Google, Apple and a six digit code sent by email. There are no passwords. The app only offers the ways whose keys are set, and accounts that share a verified email are the same account. Whoever enters for the first time chooses the name that others will see. Players can delete their account, and their results and friends go with it.

Accounts keep as little as possible: the server throws away the keys and the picture that come from Google or Apple, and stores neither the address nor the browser of a session. The privacy page at `/privacy`, written in [English](apps/web/src/text/en/privacy.ts) and [Spanish](apps/web/src/text/es/privacy.ts), tells players what is kept, so both have to change whenever that does.

Every account has a friend number of nine digits and a link that carries it. Whoever gets either can send a request, which has to be accepted. Friends see each other's name and whether they are online, never an email, and can invite each other to a room. An invitation lasts 10 minutes and shows up on whatever screen the friend is on, except inside another room.

Friends also share a weekly table, from Monday to Sunday at midnight UTC. It adds up the points of every online match and of every game won alone, and the winner of the last week stays on top until the next one ends.

[Better Auth](https://better-auth.com) handles the sessions.

## Languages

The game speaks English and Spanish. It starts in the first of the two that the browser asks for, or in English, and a button changes it at once, without interrupting a game. Addresses are translated too, and a link in either language opens the same screen. The email with the code to sign in comes in the language of whoever asks for it.

Every text lives in [`apps/web/src/text`](apps/web/src/text), with a folder for each language, and the type checker refuses a language with something missing. To add one, put its code in [`language.ts`](packages/model/src/language.ts), then write its folder, its addresses in the [router](apps/web/src/navigation/router.svelte.ts), its name in the [button](apps/web/src/components/LanguageButton.svelte) and its [letter](apps/server/src/mail/letters.ts).

## Running it

Needs Node 22.12 or later, Rust and `wasm-bindgen-cli`, whose version must match the one in `Cargo.toml`.

```sh
cargo install wasm-bindgen-cli --version 0.2.129
npm install
npm run dev
```

The game opens at `http://localhost:5173` with the room server and an in-memory database included. To try multiplayer alone, open the same room in two windows. To play from a phone on the same Wi-Fi, run `npm run dev:network` and open the network address it prints.

```sh
npm run check
npx playwright install chromium firefox webkit
npm test
npm run build
```

On your computer, emails are not sent: the terminal prints their subject, code included, and the whole text stays in `sudoku-mailbox`, in the temporary folder. Everything the server stores is lost when it stops. To try the real providers or keep the data in Postgres, copy `.env.example` to `.env`, fill in the keys you have and start again. On Neon, `DATABASE_URL` is the pooled address and `DATABASE_URL_UNPOOLED` the direct one.

Browser tests run in Chromium, Firefox and WebKit, the engine behind Safari. For a quicker pass, run `npm test --workspace @sudoku/web -- --project=chromium`.

The server tests use the in-memory database. Set `TEST_DATABASE_URL` to an empty Postgres database to run them there too, along with the ones that cut its connections.

## Rooms

Players of the same room can be connected to different server instances, so no instance owns it. Each room is a journal of actions in Postgres: an instance adds an entry only if it has seen all the previous ones, and the others hear about it through `LISTEN` and replay it. The engine is deterministic, so every copy ends up identical.

Connections have a limited life. The server announces the end of each one, and the client opens the next before letting go. Moves made while offline are sent when the connection comes back.

## Deploying to Vercel

1. Import the repository in Vercel. [`vercel.json`](vercel.json) has all the settings.
2. In the project, add a Neon database from the Storage tab, in the same region as the functions. It sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
3. Set `AUTH_SECRET` to a long random value, such as the output of `openssl rand -base64 32`. Without it the game works, but offers no accounts or friends.
4. Add the keys of the ways to sign in that you want.
5. Deploy. The build installs Rust, compiles the engine and creates the tables.

| Way    | Variables                                                               | Where they come from                                                                                                                          |
| ------ | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                              | An OAuth client for web applications in Google Cloud, with `https://<domain>/api/auth/callback/google` as redirect address                    |
| Apple  | `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | A Services ID and a key for Sign in with Apple in a paid developer account, with `https://<domain>/api/auth/callback/apple` as return address |
| Email  | `RESEND_API_KEY`, `MAIL_FROM`                                           | A Resend key and an address on a domain verified there, such as `Enneada <hola@example.com>`                                                  |

Apple does not accept `localhost`, so it can only be tried on a deployment.

Functions run in Washington, next to the database. To move them, change `regions`.

## Engine

```sh
cargo test
cargo clippy --all-targets
cargo run --release -p sudoku-cli -- generate expert --count 3
cargo run --release -p sudoku-cli -- rate <81 characters>
cargo run --release -p sudoku-cli -- explain <81 characters>
cargo run --release -p sudoku-cli -- catalog crates/puzzles/catalog
cargo run --release -p sudoku-cli -- lessons crates/puzzles/lessons
```
