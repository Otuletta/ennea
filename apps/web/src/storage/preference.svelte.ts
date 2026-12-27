export class Preference<Value> {
  readonly #key: string;
  #current = $state() as Value;

  constructor(key: string, options: readonly Value[], first: Value) {
    const saved = options.map(String).indexOf(localStorage.getItem(key) ?? '');
    this.#key = key;
    this.#current = saved < 0 ? first : options[saved]!;
  }

  get current(): Value {
    return this.#current;
  }

  set current(value: Value) {
    this.#current = value;
    localStorage.setItem(this.#key, String(value));
  }
}
