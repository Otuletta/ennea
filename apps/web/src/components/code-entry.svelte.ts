export class CodeEntry {
  readonly length: number;
  readonly #oncomplete: ((code: string) => void) | undefined;

  code = $state('');
  isOpen = $state(false);
  readonly missing = $derived.by(() => this.length - this.code.length);

  constructor(length: number, oncomplete?: (code: string) => void) {
    this.length = length;
    this.#oncomplete = oncomplete;
  }

  get isComplete(): boolean {
    return this.missing === 0;
  }

  type(digit: number): void {
    this.isOpen = true;
    if (!this.isComplete) this.#write(`${this.code}${digit}`);
  }

  paste(text: string): void {
    const code = text.replace(/[^1-9]/g, '').slice(0, this.length);
    if (code) this.isOpen = true;
    if (code !== this.code) this.#write(code);
  }

  async pasteFromClipboard(): Promise<void> {
    const copied = await navigator.clipboard.readText().catch(() => '');
    if (/[1-9]/.test(copied)) this.paste(copied);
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

  #write(code: string): void {
    this.code = code;
    if (this.isComplete) this.submit();
  }
}
