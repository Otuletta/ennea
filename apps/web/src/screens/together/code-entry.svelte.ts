import { CODE_LENGTH } from '@sudoku/model';

import { router } from '../../navigation/router.svelte';

export class CodeEntry {
  code = $state('');
  isOpen = $state(false);

  type(digit: number): void {
    this.isOpen = true;
    this.code = `${this.code}${digit}`.slice(0, CODE_LENGTH);
    if (this.code.length === CODE_LENGTH) this.submit(this.code);
  }

  erase(): void {
    this.code = this.code.slice(0, -1);
  }

  close(): void {
    this.isOpen = false;
    this.code = '';
  }

  submit(code: string): void {
    router.go({ screen: 'room', code });
  }
}
