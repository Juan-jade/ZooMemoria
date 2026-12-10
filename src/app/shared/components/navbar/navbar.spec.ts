import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let fixture: ComponentFixture<Navbar>;
  let router: Router;

  const authMock = {
    isAuthenticated: signal(false),
    username: signal<string | null>(null),
    logout: vi.fn<() => void>(),
  };

  const el = () => fixture.nativeElement as HTMLElement;
  const linkTexts = () =>
    Array.from(el().querySelectorAll('nav a')).map((a) => a.textContent?.trim());

  beforeEach(async () => {
    authMock.isAuthenticated.set(false);
    authMock.username.set(null);
    authMock.logout.mockReset();

    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([]), { provide: AuthService, useValue: authMock }],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Navbar);
    fixture.detectChanges();
  });

  it('should show only the login link and no logout button without session', () => {
    expect(linkTexts()).toEqual(['Iniciar sesión']);
    expect(el().querySelector('app-button')).toBeNull();
  });

  it('should show the game and contact links, the user name and the logout button with session', () => {
    // Arrange + Act
    authMock.isAuthenticated.set(true);
    authMock.username.set('demo');
    fixture.detectChanges();

    // Assert
    expect(linkTexts()).toEqual(['Juego', 'Contacto']);
    expect(el().textContent).toContain('Hola, demo');
    expect(el().querySelector('app-button')?.textContent?.trim()).toBe('Cerrar sesión');
  });

  it('should point the links to the right routes', () => {
    authMock.isAuthenticated.set(true);
    fixture.detectChanges();

    const hrefs = Array.from(el().querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/juego', '/contacto']);
  });

  it('should log out and go to /login when the logout button is clicked', () => {
    // Arrange
    authMock.isAuthenticated.set(true);
    fixture.detectChanges();
    const button = el().querySelector('app-button button') as HTMLButtonElement;

    // Act
    button.click();

    // Assert
    expect(authMock.logout).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
