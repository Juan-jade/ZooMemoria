import { Injectable, computed, signal } from '@angular/core';

export interface Card {
  id: number;
  symbol: string;
  name: string;
  flipped: boolean;
  matched: boolean;
}

export interface Animal {
  symbol: string;
  name: string;
}

export const ANIMALS: readonly Animal[] = [
  { symbol: '🦁', name: 'León' },
  { symbol: '🐘', name: 'Elefante' },
  { symbol: '🦊', name: 'Zorro' },
  { symbol: '🐼', name: 'Panda' },
  { symbol: '🐸', name: 'Rana' },
  { symbol: '🦉', name: 'Búho' },
  { symbol: '🐙', name: 'Pulpo' },
  { symbol: '🐢', name: 'Tortuga' },
];

export const POINTS_PER_MATCH = 100;
export const PENALTY_PER_MISS = 10;
export const MISMATCH_DELAY_MS = 800;

/** Toda la lógica del juego de memoria; los componentes solo la consumen. */
@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly _cards = signal<Card[]>([]);
  private readonly _attempts = signal(0);
  private readonly _matches = signal(0);
  private readonly _seconds = signal(0);

  private selectedIds: number[] = [];
  private locked = false;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private mismatchTimeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly cards = this._cards.asReadonly();
  readonly attempts = this._attempts.asReadonly();
  readonly matches = this._matches.asReadonly();
  readonly seconds = this._seconds.asReadonly();
  readonly totalPairs = ANIMALS.length;

  readonly won = computed(() => this._matches() === this.totalPairs);

  /** 100 puntos por pareja, -10 por cada intento fallido (mínimo 0). */
  readonly score = computed(() => {
    const misses = this._attempts() - this._matches();
    return Math.max(0, this._matches() * POINTS_PER_MATCH - misses * PENALTY_PER_MISS);
  });

  readonly formattedTime = computed(() => {
    const total = this._seconds();
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  });

  constructor() {
    this.restart();
  }

  /** Fisher-Yates sobre una copia; `random` es inyectable para poder probarlo. */
  shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /** Empieza una partida nueva con cartas barajadas y contadores en cero. */
  restart(): void {
    this.stopTimer();
    this.clearMismatchTimeout();
    this.selectedIds = [];
    this.locked = false;

    const pairs = ANIMALS.flatMap((animal) => [animal, animal]);
    this._cards.set(
      this.shuffle(pairs).map((animal, index) => ({
        id: index,
        symbol: animal.symbol,
        name: animal.name,
        flipped: false,
        matched: false,
      })),
    );
    this._attempts.set(0);
    this._matches.set(0);
    this._seconds.set(0);
  }

  /** Voltea una carta; al voltear la segunda compara la pareja. */
  flip(cardId: number): void {
    if (this.locked || this.won()) {
      return;
    }

    const card = this._cards().find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) {
      return;
    }

    this.startTimer();
    this.updateCards([cardId], { flipped: true });
    this.selectedIds = [...this.selectedIds, cardId];

    if (this.selectedIds.length === 2) {
      this.resolvePair(this.selectedIds[0], this.selectedIds[1]);
    }
  }

  stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private resolvePair(firstId: number, secondId: number): void {
    this._attempts.update((n) => n + 1);

    const cards = this._cards();
    const first = cards.find((c) => c.id === firstId);
    const second = cards.find((c) => c.id === secondId);

    if (first && second && first.symbol === second.symbol) {
      this.updateCards([firstId, secondId], { matched: true });
      this._matches.update((n) => n + 1);
      this.selectedIds = [];
      if (this.won()) {
        this.stopTimer();
      }
      return;
    }

    // Sin pareja: se bloquea el tablero y las cartas se vuelven a ocultar.
    this.locked = true;
    this.mismatchTimeoutId = setTimeout(() => {
      this.updateCards([firstId, secondId], { flipped: false });
      this.selectedIds = [];
      this.locked = false;
      this.mismatchTimeoutId = null;
    }, MISMATCH_DELAY_MS);
  }

  private updateCards(ids: number[], changes: Partial<Card>): void {
    this._cards.update((cards) =>
      cards.map((card) => (ids.includes(card.id) ? { ...card, ...changes } : card)),
    );
  }

  private startTimer(): void {
    if (this.timerId === null) {
      this.timerId = setInterval(() => this._seconds.update((s) => s + 1), 1000);
    }
  }

  private clearMismatchTimeout(): void {
    if (this.mismatchTimeoutId !== null) {
      clearTimeout(this.mismatchTimeoutId);
      this.mismatchTimeoutId = null;
    }
  }
}
