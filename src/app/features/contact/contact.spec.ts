import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Contact } from './contact';

describe('Contact', () => {
  let fixture: ComponentFixture<Contact>;
  let component: Contact;

  const el = () => fixture.nativeElement as HTMLElement;
  const submitButton = () => el().querySelector('button[type="submit"]') as HTMLButtonElement;
  const field = (id: string) => el().querySelector(`#${id}`) as HTMLInputElement;

  const validValues = {
    name: 'Ana Pérez',
    email: 'ana@example.com',
    difficulty: 'medio',
    comment: 'Me encantó el juego, muy divertido.',
    terms: true,
  };

  const touch = (id: string) => {
    field(id).dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  };

  const type = (id: string, value: string) => {
    field(id).value = value;
    field(id).dispatchEvent(new Event('input'));
    touch(id);
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Contact] }).compileComponents();
    fixture = TestBed.createComponent(Contact);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render every field of the form', () => {
    for (const id of ['name', 'email', 'difficulty', 'comment', 'terms']) {
      expect(field(id)).not.toBeNull();
    }
    expect(el().querySelectorAll('#difficulty option:not([disabled])')).toHaveLength(3);
  });

  it('should keep the submit button disabled while the form is invalid', () => {
    expect(component.form.invalid).toBe(true);
    expect(submitButton().disabled).toBe(true);
  });

  it('should enable the submit button when every field is valid', () => {
    // Act
    component.form.setValue(validValues);
    fixture.detectChanges();

    // Assert
    expect(component.form.valid).toBe(true);
    expect(submitButton().disabled).toBe(false);
  });

  it('should show required errors after touching empty fields', () => {
    // Act
    for (const id of ['name', 'email', 'difficulty', 'comment', 'terms']) {
      touch(id);
    }

    // Assert
    const text = el().textContent;
    expect(text).toContain('Escribe tu nombre.');
    expect(text).toContain('Escribe tu correo.');
    expect(text).toContain('Elige el nivel de dificultad que jugaste.');
    expect(text).toContain('Escribe tu comentario.');
    expect(text).toContain('Debes aceptar los términos para enviar.');
  });

  it('should validate the minimum length of name and comment', () => {
    // Act
    type('name', 'Al');
    type('comment', 'corto');

    // Assert
    expect(el().textContent).toContain('El nombre debe tener al menos 3 caracteres.');
    expect(el().textContent).toContain('El comentario debe tener al menos 10 caracteres.');
  });

  it('should validate the email format', () => {
    // Act
    type('email', 'esto-no-es-un-correo');

    // Assert
    expect(component.form.controls.email.hasError('email')).toBe(true);
    expect(el().textContent).toContain('Escribe un correo válido');
  });

  it('should show a success message and reset the form after a valid submit', () => {
    // Arrange
    component.form.setValue(validValues);
    fixture.detectChanges();

    // Act
    submitButton().click();
    fixture.detectChanges();

    // Assert
    expect(el().querySelector('[data-testid="success"]')?.textContent).toContain(
      '¡Gracias, Ana Pérez! Recibimos tu comentario.',
    );
    expect(component.form.getRawValue()).toEqual({
      name: '',
      email: '',
      difficulty: '',
      comment: '',
      terms: false,
    });
    expect(submitButton().disabled).toBe(true);
  });

  it('should not send an invalid form', () => {
    // Act
    component.submit();
    fixture.detectChanges();

    // Assert
    expect(el().querySelector('[data-testid="success"]')).toBeNull();
    expect(component.form.controls.name.touched).toBe(true);
  });

  it('should hide the success message when the user edits the form again', () => {
    // Arrange
    component.form.setValue(validValues);
    component.submit();
    fixture.detectChanges();
    expect(component.sentBy()).toBe('Ana Pérez');

    // Act
    type('name', 'Luis');

    // Assert
    expect(component.sentBy()).toBeNull();
    expect(el().querySelector('[data-testid="success"]')).toBeNull();
  });

  it('should clear the form with the "Limpiar" button', () => {
    // Arrange
    component.form.setValue(validValues);
    fixture.detectChanges();
    const buttons = el().querySelectorAll<HTMLButtonElement>('app-button button');
    const clearButton = buttons[1];

    // Act
    clearButton.click();

    // Assert
    expect(clearButton.textContent?.trim()).toBe('Limpiar');
    expect(component.form.controls.name.value).toBe('');
    expect(component.form.controls.terms.value).toBe(false);
  });
});
