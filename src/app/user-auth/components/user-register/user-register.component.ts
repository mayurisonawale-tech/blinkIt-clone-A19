import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthStore } from '@store/auth.store';

@Component({
  selector: 'app-user-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './user-register.component.html',
  styleUrl: './user-register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserRegisterComponent {
  protected readonly auth = inject(AuthStore);

  /** Carried through from the guard so a new account lands where the visitor was headed. */
  readonly returnUrl = input<string>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    userName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    mobileNo: ['', Validators.required],
    address: ['', Validators.required],
  });

  constructor() {
    this.auth.resetStatus();
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { mobileNo, ...rest } = this.form.getRawValue();
    this.auth.register({
      ...rest,
      mobile: mobileNo,
      returnUrl: this.returnUrl() || '/catalog/categories',
    });
  }
}
