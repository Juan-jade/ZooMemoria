import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const authMock = { isAuthenticated: vi.fn<() => boolean>() };

  const runGuard = (url: string) =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );

  beforeEach(() => {
    authMock.isAuthenticated.mockReset();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authMock }],
    });
  });

  it('should allow navigation when there is a session', () => {
    // Arrange
    authMock.isAuthenticated.mockReturnValue(true);

    // Act
    const result = runGuard('/juego');

    // Assert
    expect(result).toBe(true);
  });

  it('should redirect to /login keeping the requested url when there is no session', () => {
    // Arrange
    authMock.isAuthenticated.mockReturnValue(false);
    const router = TestBed.inject(Router);

    // Act
    const result = runGuard('/contacto') as UrlTree;

    // Assert
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result).startsWith('/login')).toBe(true);
    expect(result.queryParams['returnUrl']).toBe('/contacto');
  });
});
