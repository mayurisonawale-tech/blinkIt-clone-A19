import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * Lightweight modal built on the native <dialog> element (replaces
 * ngx-bootstrap). Drive it with the `open` input; it emits `closed` when the
 * user dismisses it with Escape or the backdrop.
 */
@Component({
  selector: 'app-modal',
  template: `
    <dialog #dialog class="app-modal" [attr.aria-label]="label()" (close)="onNativeClose()" (click)="onBackdropClick($event)">
      <ng-content />
    </dialog>
  `,
  styleUrl: './modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  readonly open = input(false);
  readonly label = input('Dialog');
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // afterRenderEffect (Angular 19): DOM work that reacts to signals, run after rendering.
    afterRenderEffect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) el.showModal();
      else if (!this.open() && el.open) el.close();
    });
  }

  protected onNativeClose(): void {
    if (this.open()) this.closed.emit();
  }

  /** A click whose target is the <dialog> itself landed on the backdrop. */
  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.dialog().nativeElement.close();
  }
}
