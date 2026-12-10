import { TestBed } from '@angular/core/testing';
import { AuthService, SESSION_KEY } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should start without session when storage is empty', () => {
    // Arrange + Act
    const service = TestBed.inject(AuthService);

    // Assert
    expect(service.isAuthenticated()).toBe(false);
    expect(service.username()).toBeNull();
  });

  it('should log in with the demo credentials and persist the session', () => {
    // Arrange
    const service = TestBed.inject(AuthService);

    // Act
    const result = service.login('demo', '1234');

    // Assert
    expect(result).toBe(true);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.username()).toBe('demo');
    const stored = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
    expect(stored.username).toBe('demo');
  });

  it('should ignore surrounding spaces in the username', () => {
    const service = TestBed.inject(AuthService);

    expect(service.login('  demo  ', '1234')).toBe(true);
    expect(service.username()).toBe('demo');
  });

  it.each([
    ['demo', '0000'],
    ['otro', '1234'],
    ['', ''],
    ['DEMO', '1234'],
  ])('should reject invalid credentials (%j, %j) and not store a session', (user, pass) => {
    // Arrange
    const service = TestBed.inject(AuthService);

    // Act
    const result = service.login(user, pass);

    // Assert
    expect(result).toBe(false);
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('should clear the session and the storage on logout', () => {
    // Arrange
    const service = TestBed.inject(AuthService);
    service.login('demo', '1234');

    // Act
    service.logout();

    // Assert
    expect(service.isAuthenticated()).toBe(false);
    expect(service.session()).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('should restore a persisted session when the service is created', () => {
    // Arrange
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ username: 'demo', loggedAt: '2026-12-01T10:00:00.000Z' }),
    );

    // Act
    const service = TestBed.inject(AuthService);

    // Assert
    expect(service.isAuthenticated()).toBe(true);
    expect(service.username()).toBe('demo');
  });

  it.each([['not-json'], ['{"foo":1}'], ['null']])(
    'should ignore a corrupt stored session (%s)',
    (raw) => {
      localStorage.setItem(SESSION_KEY, raw);

      const service = TestBed.inject(AuthService);

      expect(service.isAuthenticated()).toBe(false);
    },
  );

  it('should keep the session in memory when storage is unavailable', () => {
    // Arrange
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const service = TestBed.inject(AuthService);

    // Act
    const result = service.login('demo', '1234');

    // Assert
    expect(result).toBe(true);
    expect(service.isAuthenticated()).toBe(true);
  });

  it('should log out even when removing from storage fails', () => {
    const service = TestBed.inject(AuthService);
    service.login('demo', '1234');
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
  });
});
