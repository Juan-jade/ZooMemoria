import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let router: Router;

  const authMock = { login: vi.fn<(user: string, pass: string) => boolean>() };

  const el = () => fixture.nativeElement as HTMLElement;
  const input = (id: string) => el().querySelector(`#${id}`) as HTMLInputElement;

  const type = (id: string, value: string) => {
    const field = input(id);
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };

  const submit = () => {
    (el().querySelector('button[type="submit"]') as HTMLButtonElement).click();
    fixture.detectChanges();
  };

  const setup = async (queryParams: Record<string, string> = {}) => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authMock },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
  };

  beforeEach(() => {
    authMock.login.mockReset();
  });

  it('should render the form with user, password and an "Entrar" app-button', async () => {
    await setup();

    expect(input('username')).not.toBeNull();
    expect(input('password').type).toBe('password');
    expect(el().querySelector('app-button')?.textContent?.trim()).toBe('Entrar');
  });

  it('should show required errors and not call the service when submitting an empty form', async () => {
    // Arrange
    await setup();

    // Act
    submit();

    // Assert
    expect(authMock.login).not.toHaveBeenCalled();
    expect(el().textContent).toContain('Escribe tu usuario.');
    expect(el().textContent).toContain('Escribe tu contraseña.');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should show minlength errors for short values', async () => {
    // Arrange
    await setup();
    type('username', 'ab');
    type('password', '12');

    // Act
    submit();

    // Assert
    expect(el().textContent).toContain('El usuario debe tener al menos 3 caracteres.');
    expect(el().textContent).toContain('La contraseña debe tener al menos 4 caracteres.');
    expect(authMock.login).not.toHaveBeenCalled();
  });

  it('should log in and go to /juego when the credentials are valid', async () => {
    // Arrange
    await setup();
    authMock.login.mockReturnValue(true);
    type('username', 'demo');
    type('password', '1234');

    // Act
    submit();

    // Assert
    expect(authMock.login).toHaveBeenCalledWith('demo', '1234');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/juego');
  });

  it('should go back to the returnUrl after logging in', async () => {
    await setup({ returnUrl: '/contacto' });
    authMock.login.mockReturnValue(true);
    type('username', 'demo');
    type('password', '1234');

    submit();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/contacto');
  });

  it.each(['//evil.example.com', 'https://evil.example.com', 'javascript:alert(1)'])(
    'should ignore the external returnUrl %s',
    async (returnUrl) => {
      await setup({ returnUrl });
      authMock.login.mockReturnValue(true);
      type('username', 'demo');
      type('password', '1234');

      submit();

      expect(router.navigateByUrl).toHaveBeenCalledWith('/juego');
    },
  );

  it('should show an error and stay on the page when the credentials are wrong', async () => {
    // Arrange
    await setup();
    authMock.login.mockReturnValue(false);
    type('username', 'demo');
    type('password', '9999');

    // Act
    submit();

    // Assert
    expect(authMock.login).toHaveBeenCalledWith('demo', '9999');
    expect(el().querySelector('.alert--error')?.textContent).toContain(
      'Usuario o contraseña incorrectos.',
    );
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
