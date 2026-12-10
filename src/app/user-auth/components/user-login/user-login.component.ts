import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthStore } from '@store/auth.store';

@Component({
  selector: 'app-user-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './user-login.component.html',
  styleUrl: './user-login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserLoginComponent {
  protected readonly auth = inject(AuthStore);

  /** `?returnUrl=` query param, bound by withComponentInputBinding(): where the guard turned the visitor away. */
  readonly returnUrl = input<string>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  constructor() {
    this.auth.resetStatus();
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, password } = this.form.getRawValue();
    this.auth.login({
      userName: username,
      password,
      returnUrl: this.returnUrl() || '/catalog/categories',
    });
  }
}
