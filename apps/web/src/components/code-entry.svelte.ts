export class CodeEntry {
  readonly #length: number;
  readonly #oncomplete: ((code: string) => void) | undefined;

  code = $state('');
  isOpen = $state(false);
  readonly isComplete = $derived.by(() => this.code.length === this.#length);

  constructor(length: number, oncomplete?: (code: string) => void) {
    this.#length = length;
    this.#oncomplete = oncomplete;
  }

  type(digit: number): void {
    this.isOpen = true;
    this.code = `${this.code}${digit}`.slice(0, this.#length);
    if (this.isComplete) this.submit();
  }

  paste(text: string): void {
    this.code = '';
    for (const digit of text.replace(/[^1-9]/g, '').slice(0, this.#length))
      this.type(Number(digit));
  }

  submit(): void {
    this.#oncomplete?.(this.code);
  }

  erase(): void {
    this.code = this.code.slice(0, -1);
  }

  close(): void {
    this.isOpen = false;
    this.code = '';
  }
}
