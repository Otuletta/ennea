import { expect, test as base } from '@playwright/test';

import { listenTo } from './ear';
import { Party, watch } from './party';
import { Table } from './table';

export const test = base.extend<{ table: Table; party: Party }>({
  context: async ({ context }, use) => {
    await listenTo(context);
    await use(context);
  },
  table: async ({ page }, use) => {
    const problems: string[] = [];
    watch(page, problems);
    await use(new Table(page));
    expect(problems).toEqual([]);
  },
  party: async ({ browser, baseURL }, use) => {
    const problems: string[] = [];
    const party = new Party(browser, baseURL!, problems);
    await use(party);
    party.dismiss();
    expect(problems).toEqual([]);
  },
});

export { expect };
