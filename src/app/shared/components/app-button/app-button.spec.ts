import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AppButton, ButtonType, ButtonVariant } from './app-button';

@Component({
  imports: [AppButton],
  template: `
    <app-button
      [variant]="variant()"
      [type]="type()"
      [disabled]="disabled()"
      (clicked)="onClicked($event)"
    >
      Guardar
    </app-button>
  `,
})
class HostComponent {
  readonly variant = signal<ButtonVariant>('primary');
  readonly type = signal<ButtonType>('button');
  readonly disabled = signal(false);
  readonly onClicked = vi.fn<(event: MouseEvent) => void>();
}

describe('AppButton', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  const nativeButton = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render the projected label inside a native button', () => {
    expect(nativeButton().textContent?.trim()).toBe('Guardar');
  });

  it('should use the primary variant and type "button" by default', () => {
    expect(nativeButton().classList).toContain('btn--primary');
    expect(nativeButton().type).toBe('button');
    expect(nativeButton().disabled).toBe(false);
  });

  it.each<ButtonVariant>(['primary', 'secondary', 'danger'])(
    'should apply the %s variant class',
    (variant) => {
      // Arrange + Act
      host.variant.set(variant);
      fixture.detectChanges();

      // Assert
      expect(nativeButton().classList).toContain(`btn--${variant}`);
    },
  );

  it('should pass the type to the native button', () => {
    host.type.set('submit');
    fixture.detectChanges();

    expect(nativeButton().type).toBe('submit');
  });

  it('should emit "clicked" with the mouse event when enabled', () => {
    // Act
    nativeButton().click();

    // Assert
    expect(host.onClicked).toHaveBeenCalledTimes(1);
    expect(host.onClicked.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
  });

  it('should disable the native button and not emit when disabled', () => {
    // Arrange
    host.disabled.set(true);
    fixture.detectChanges();

    // Act
    nativeButton().click();

    // Assert
    expect(nativeButton().disabled).toBe(true);
    expect(host.onClicked).not.toHaveBeenCalled();
  });

  it('should ignore and cancel a click that reaches onClick while disabled', () => {
    // Arrange
    const button = fixture.debugElement.query(By.directive(AppButton))
      .componentInstance as AppButton;
    const emitSpy = vi.spyOn(button.clicked, 'emit');
    const event = new MouseEvent('click', { cancelable: true });
    button.disabled = true;

    // Act
    button.onClick(event);

    // Assert
    expect(emitSpy).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });
});
