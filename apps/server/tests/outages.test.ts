import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import { solve } from './solver';
import { pause, World, type Guest } from './support';

describe.skipIf(!process.env.TEST_DATABASE_URL)('when the database drops its connections', () => {
  let world: World;
  let hosts: string[];

  const cutEverything = (kind: string) =>
    world.database
      .query(
        `SELECT pg_terminate_backend(pid) FROM pg_stat_activity
         WHERE datname = current_database() AND pid <> pg_backend_pid() AND query LIKE $1`,
        [kind],
      )
      .catch(() => undefined);

  const play = async (guests: Guest[], cells: number[], answers: number[]) => {
    for (const [index, cell] of cells.entries()) {
      guests[index % guests.length]!.command({ type: 'place', cell, digit: answers[cell]! });
      await pause(15);
    }
  };

  beforeAll(async () => {
    world = await World.create();
    hosts = await Promise.all([world.instance(), world.instance()]);
  });

  afterAll(() => world.close());

  test.each(['LISTEN%', '%'])('no move is lost after cutting %s', async (kind) => {
    const { guests } = await world.start('coop', hosts);
    const answers = solve(guests[0]!.contest.board);
    const cells = guests[0]!.openCells;
    const half = Math.floor(cells.length / 2);

    await play(guests, cells.slice(0, half), answers);
    const cut = cutEverything(kind);
    await play(guests, cells.slice(half), answers);
    await cut;

    for (const guest of guests) await guest.until(() => guest.view!.stage.type === 'finished');
    expect(guests[0]!.view).toEqual(guests[1]!.view);
    expect(guests.map(({ closeCode }) => closeCode)).toEqual([null, null]);
  });
});
