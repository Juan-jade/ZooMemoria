import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Card, GameService } from '../../core/services/game.service';
import { Game } from './game';

const makeCards = (): Card[] => [
  { id: 0, symbol: '🦁', name: 'León', flipped: false, matched: false },
  { id: 1, symbol: '🦁', name: 'León', flipped: true, matched: false },
  { id: 2, symbol: '🐘', name: 'Elefante', flipped: false, matched: true },
  { id: 3, symbol: '🐘', name: 'Elefante', flipped: false, matched: true },
];

describe('Game', () => {
  let fixture: ComponentFixture<Game>;

  const gameMock = {
    cards: signal<Card[]>([]),
    attempts: signal(0),
    matches: signal(0),
    seconds: signal(0),
    score: signal(0),
    won: signal(false),
    formattedTime: signal('00:00'),
    totalPairs: 8,
    flip: vi.fn<(id: number) => void>(),
    restart: vi.fn<() => void>(),
    stopTimer: vi.fn<() => void>(),
  };

  const el = () => fixture.nativeElement as HTMLElement;
  const cardButtons = () => Array.from(el().querySelectorAll<HTMLButtonElement>('button.card'));
  const text = (testId: string) =>
    el().querySelector(`[data-testid="${testId}"]`)?.textContent?.trim();

  beforeEach(async () => {
    gameMock.cards.set(makeCards());
    gameMock.attempts.set(3);
    gameMock.matches.set(1);
    gameMock.score.set(90);
    gameMock.won.set(false);
    gameMock.formattedTime.set('00:12');
    gameMock.flip.mockReset();
    gameMock.restart.mockReset();
    gameMock.stopTimer.mockReset();

    await TestBed.configureTestingModule({
      imports: [Game],
      providers: [{ provide: GameService, useValue: gameMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(Game);
    fixture.detectChanges();
  });

  it('should start a new game when the component is created', () => {
    expect(gameMock.restart).toHaveBeenCalledTimes(1);
  });

  it('should render one button per card', () => {
    expect(cardButtons()).toHaveLength(4);
  });

  it('should show the counters', () => {
    expect(text('attempts')).toBe('3');
    expect(text('time')).toBe('00:12');
    expect(text('matches')).toBe('1 de 8');
    expect(text('score')).toBe('90');
  });

  it('should hide the animal of face-down cards and describe face-up ones', () => {
    const [faceDown, flipped, matched] = cardButtons();

    expect(faceDown.getAttribute('aria-label')).toBe('Carta boca abajo');
    expect(faceDown.classList).not.toContain('card--up');
    expect(flipped.getAttribute('aria-label')).toBe('León');
    expect(flipped.classList).toContain('card--up');
    expect(matched.classList).toContain('card--matched');
  });

  it('should ask the service to flip the clicked card', () => {
    // Act
    cardButtons()[2].click();

    // Assert
    expect(gameMock.flip).toHaveBeenCalledTimes(1);
    expect(gameMock.flip).toHaveBeenCalledWith(2);
  });

  it('should not show the victory message while playing', () => {
    expect(text('victory')).toBeUndefined();
  });

  it('should show the victory message with the final stats when the game is won', () => {
    // Arrange + Act
    gameMock.won.set(true);
    fixture.detectChanges();

    // Assert
    const victory = text('victory');
    expect(victory).toContain('¡Lo lograste!');
    expect(victory).toContain('3 intentos');
    expect(victory).toContain('00:12');
    expect(victory).toContain('90 puntos');
  });

  it('should restart the game when "Reiniciar" is clicked', () => {
    // Arrange
    gameMock.restart.mockClear();
    const restartButton = el().querySelector('app-button button') as HTMLButtonElement;

    // Act
    restartButton.click();

    // Assert
    expect(restartButton.textContent?.trim()).toBe('Reiniciar');
    expect(gameMock.restart).toHaveBeenCalledTimes(1);
  });

  it('should stop the timer when the component is destroyed', () => {
    fixture.destroy();

    expect(gameMock.stopTimer).toHaveBeenCalledTimes(1);
  });
});
