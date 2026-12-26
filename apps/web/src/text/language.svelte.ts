import { LANGUAGES, preferredLanguage, type Language } from '@sudoku/model';

import { transition } from '../theme/transition';

const KEY = 'sudoku.language';

class SpokenLanguage {
  current = $state<Language>(kept() ?? preferredLanguage(navigator.languages));

  readonly other = $derived(LANGUAGES.find((language) => language !== this.current)!);

  constructor() {
    addEventListener('storage', ({ key }) => {
      if (key === KEY) this.current = kept() ?? this.current;
    });
  }

  choose(language: Language): void {
    localStorage.setItem(KEY, language);
    void transition('screen', () => (this.current = language));
  }
}

function kept(): Language | null {
  const language = localStorage.getItem(KEY);
  return LANGUAGES.find((known) => known === language) ?? null;
}

export const language = new SpokenLanguage();
