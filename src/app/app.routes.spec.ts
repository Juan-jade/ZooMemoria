import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SESSION_KEY } from './core/services/auth.service';
import { Contact } from './features/contact/contact';
import { Game } from './features/game/game';
import { Login } from './features/login/login';
import { routes } from './app.routes';

describe('app routes', () => {
  const signIn = () =>
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ username: 'demo', loggedAt: new Date().toISOString() }),
    );

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  afterEach(() => localStorage.clear());

  it('should redirect to /login with the returnUrl when opening /juego without session', async () => {
    // Arrange
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);

    // Act
    await harness.navigateByUrl('/juego');

    // Assert
    expect(router.url.startsWith('/login')).toBe(true);
    expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe('/juego');
  });

  it('should redirect to /login when opening /contacto without session', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/contacto');

    expect(TestBed.inject(Router).url.startsWith('/login')).toBe(true);
  });

  it('should show the login page without session', async () => {
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl('/login', Login);

    expect(component).toBeInstanceOf(Login);
  });

  it('should open the game with a session', async () => {
    signIn();
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl('/juego', Game);

    expect(component).toBeInstanceOf(Game);
  });

  it('should open the contact form with a session', async () => {
    signIn();
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl('/contacto', Contact);

    expect(component).toBeInstanceOf(Contact);
  });

  it('should redirect the empty path to the game (and to login without session)', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');

    expect(TestBed.inject(Router).url.startsWith('/login')).toBe(true);
  });

  it('should redirect unknown routes (404) to the game when there is a session', async () => {
    signIn();
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/esta-ruta-no-existe');

    expect(TestBed.inject(Router).url).toBe('/juego');
  });

  it('should redirect unknown routes (404) to login when there is no session', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/esta-ruta-no-existe');

    expect(TestBed.inject(Router).url.startsWith('/login')).toBe(true);
  });
});
