import type { Level, Mode, Settings } from '@sudoku/model';

import { openRoom } from './api';

interface Finding {
  code: string;
  settings: Settings;
}

class Search {
  mode = $state<Mode>('race');
  level = $state<Level>('medium');
  #latest: Finding | null = null;

  start(): Promise<string> {
    return this.find({ mode: this.mode, level: this.level, powers: false });
  }

  async find(settings: Settings): Promise<string> {
    const code = await openRoom({ access: 'world', settings });
    this.#latest = { code, settings };
    return code;
  }

  settingsOf(code: string): Settings | null {
    return this.#latest?.code === code ? this.#latest.settings : null;
  }
}

export const search = new Search();
