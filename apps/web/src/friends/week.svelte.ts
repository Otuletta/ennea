import type { WeekView } from '@sudoku/model';

import { request } from '../network/request';

export class Week {
  view = $state.raw<WeekView | null>(null);
  hasFailed = $state(false);

  async load(): Promise<void> {
    try {
      this.view = await request<WeekView>('week');
      this.hasFailed = false;
    } catch {
      this.hasFailed = this.view === null;
    }
  }
}
