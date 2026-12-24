import { expect, test as base } from '@playwright/test';

import { Party, watch } from './party';
import { Table } from './table';

export const test = base.extend<{ table: Table; party: Party }>({
  table: async ({ page }, use) => {
    const problems: string[] = [];
    watch(page, problems);
    await use(new Table(page));
    expect(problems).toEqual([]);
  },
  party: async ({ browser, baseURL }, use) => {
    const problems: string[] = [];
    await use(new Party(browser, baseURL!, problems));
    expect(problems).toEqual([]);
  },
});

export { expect };
