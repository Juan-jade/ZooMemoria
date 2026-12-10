import { TestBed } from '@angular/core/testing';
import {
  ANIMALS,
  GameService,
  MISMATCH_DELAY_MS,
  PENALTY_PER_MISS,
  POINTS_PER_MATCH,
} from './game.service';

describe('GameService', () => {
  let service: GameService;

  /** Deja el mazo en orden: ids 0-1 son pareja, 2-3 pareja, etc. */
  const useOrderedDeck = () => {
    const spy = vi.spyOn(service, 'shuffle').mockImplementation((items) => [...items]);
    service.restart();
    return spy;
  };

  const playMatch = (firstId: number) => {
    service.flip(firstId);
    service.flip(firstId + 1);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(GameService);
  });

  afterEach(() => {
    service.stopTimer();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('shuffle', () => {
    it('should return the same elements without mutating the input', () => {
      // Arrange
      const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const copy = [...input];

      // Act
      const result = service.shuffle(input);

      // Assert
      expect(input).toEqual(copy);
      expect([...result].sort((a, b) => a - b)).toEqual(copy);
    });

    it('should be deterministic for a given random source', () => {
      expect(service.shuffle([1, 2, 3, 4], () => 0)).toEqual([2, 3, 4, 1]);
    });

    it('should keep the order when the random source always picks the last index', () => {
      expect(service.shuffle([1, 2, 3, 4], () => 0.999)).toEqual([1, 2, 3, 4]);
    });
  });

  describe('restart', () => {
    it('should create a face-down deck with two cards per animal', () => {
      // Arrange + Act
      service.restart();
      const cards = service.cards();

      // Assert
      expect(cards).toHaveLength(ANIMALS.length * 2);
      expect(cards.every((c) => !c.flipped && !c.matched)).toBe(true);
      expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
      for (const animal of ANIMALS) {
        expect(cards.filter((c) => c.symbol === animal.symbol)).toHaveLength(2);
      }
    });

    it('should shuffle the deck on every restart', () => {
      // Arrange
      const spy = vi.spyOn(service, 'shuffle');

      // Act
      service.restart();
      service.restart();

      // Assert
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should reset attempts, matches, score and time', () => {
      // Arrange
      useOrderedDeck();
      playMatch(0);
      vi.advanceTimersByTime(3000);

      // Act
      service.restart();

      // Assert
      expect(service.attempts()).toBe(0);
      expect(service.matches()).toBe(0);
      expect(service.score()).toBe(0);
      expect(service.seconds()).toBe(0);
      expect(service.won()).toBe(false);
    });

    it('should stop the timer', () => {
      useOrderedDeck();
      service.flip(0);
      service.restart();

      vi.advanceTimersByTime(5000);

      expect(service.seconds()).toBe(0);
    });

    it('should cancel a pending mismatch and leave the board playable', () => {
      // Arrange
      useOrderedDeck();
      service.flip(0);
      service.flip(2);

      // Act
      service.restart();
      vi.advanceTimersByTime(MISMATCH_DELAY_MS);
      service.flip(0);

      // Assert
      expect(service.cards()[0].flipped).toBe(true);
    });
  });

  describe('flip', () => {
    beforeEach(() => {
      useOrderedDeck();
    });

    it('should turn a card face up', () => {
      service.flip(0);

      expect(service.cards()[0].flipped).toBe(true);
      expect(service.attempts()).toBe(0);
    });

    it('should ignore unknown ids and already flipped cards', () => {
      service.flip(0);
      service.flip(0);
      service.flip(999);

      expect(service.cards().filter((c) => c.flipped)).toHaveLength(1);
      expect(service.attempts()).toBe(0);
    });

    it('should match a pair, count the attempt and award points', () => {
      // Act
      playMatch(0);

      // Assert
      expect(service.cards()[0].matched).toBe(true);
      expect(service.cards()[1].matched).toBe(true);
      expect(service.attempts()).toBe(1);
      expect(service.matches()).toBe(1);
      expect(service.score()).toBe(POINTS_PER_MATCH);
    });

    it('should keep a mismatch face up, lock the board and then hide both cards', () => {
      // Act
      service.flip(0);
      service.flip(2);
      service.flip(4); // bloqueado mientras se muestran las dos cartas

      // Assert: antes del retardo
      expect(service.attempts()).toBe(1);
      expect(service.matches()).toBe(0);
      expect(service.cards()[0].flipped).toBe(true);
      expect(service.cards()[2].flipped).toBe(true);
      expect(service.cards()[4].flipped).toBe(false);

      // Act: pasa el retardo
      vi.advanceTimersByTime(MISMATCH_DELAY_MS);

      // Assert: después del retardo
      expect(service.cards().some((c) => c.flipped)).toBe(false);
      service.flip(4);
      expect(service.cards()[4].flipped).toBe(true);
    });

    it('should subtract points for failed attempts but never go below zero', () => {
      // Arrange + Act: un fallo sin aciertos
      service.flip(0);
      service.flip(2);
      vi.advanceTimersByTime(MISMATCH_DELAY_MS);

      // Assert
      expect(service.score()).toBe(0);

      // Act: un acierto después del fallo
      playMatch(0);

      // Assert
      expect(service.score()).toBe(POINTS_PER_MATCH - PENALTY_PER_MISS);
    });

    it('should win after matching every pair and stop the timer', () => {
      // Arrange
      service.flip(0);
      vi.advanceTimersByTime(2000);
      service.flip(1);

      // Act
      for (let id = 2; id < service.cards().length; id += 2) {
        playMatch(id);
      }
      const timeAtWin = service.seconds();
      vi.advanceTimersByTime(5000);

      // Assert
      expect(service.won()).toBe(true);
      expect(service.matches()).toBe(service.totalPairs);
      expect(service.attempts()).toBe(service.totalPairs);
      expect(service.seconds()).toBe(timeAtWin);
    });

    it('should ignore flips once the game is won', () => {
      for (let id = 0; id < service.cards().length; id += 2) {
        playMatch(id);
      }
      const attempts = service.attempts();

      service.flip(0);

      expect(service.attempts()).toBe(attempts);
    });
  });

  describe('timer', () => {
    beforeEach(() => {
      useOrderedDeck();
    });

    it('should not run before the first flip', () => {
      vi.advanceTimersByTime(5000);

      expect(service.seconds()).toBe(0);
      expect(service.formattedTime()).toBe('00:00');
    });

    it('should start on the first flip and format minutes and seconds', () => {
      // Act
      service.flip(0);
      vi.advanceTimersByTime(65_000);

      // Assert
      expect(service.seconds()).toBe(65);
      expect(service.formattedTime()).toBe('01:05');
    });

    it('should stop when stopTimer is called', () => {
      service.flip(0);
      vi.advanceTimersByTime(2000);

      service.stopTimer();
      vi.advanceTimersByTime(5000);

      expect(service.seconds()).toBe(2);
    });
  });
});
