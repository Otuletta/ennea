import type { Award } from '@sudoku/model';

export interface Spark {
  id: number;
  kind: 'glint' | 'award' | 'ping';
  cell: number;
  tint: string;
  award?: Award;
  multiplier?: number;
}

export class Sparks {
  #count = 0;

  list = $state.raw<Spark[]>([]);

  add(spark: Omit<Spark, 'id'>): void {
    this.#count += 1;
    this.list = [...this.list, { id: this.#count, ...spark }];
  }

  end(id: number): void {
    this.list = this.list.filter((spark) => spark.id !== id);
  }

  clear(): void {
    this.list = [];
  }
}
