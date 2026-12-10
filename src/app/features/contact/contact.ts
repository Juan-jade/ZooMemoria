import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppButton } from '../../shared/components/app-button/app-button';

export const DIFFICULTY_LEVELS = [
  { value: 'facil', label: 'Fácil' },
  { value: 'medio', label: 'Medio' },
  { value: 'dificil', label: 'Difícil' },
] as const;

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, AppButton],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly levels = DIFFICULTY_LEVELS;

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    difficulty: ['', [Validators.required]],
    comment: ['', [Validators.required, Validators.minLength(10)]],
    terms: [false, [Validators.requiredTrue]],
  });

  /** Nombre de quien envió el último comentario; null mientras no haya envío reciente. */
  readonly sentBy = signal<string | null>(null);

  constructor() {
    // Si la persona vuelve a editar el formulario, se oculta el mensaje de éxito.
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.sentBy.set(null));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name } = this.form.getRawValue();
    // Envío simulado: aquí iría la llamada a una API.
    this.form.reset();
    this.sentBy.set(name.trim());
  }

  clear(): void {
    this.form.reset();
  }
}
