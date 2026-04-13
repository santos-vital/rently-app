import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../services/auth.service';
import { RegisterRequest } from '../../../models/auth.model';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './register.html',
})
export class RegisterPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group({
    name:     ['', [Validators.required, Validators.minLength(3)]],
    cpf:      ['', [Validators.required, Validators.pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)]],
    phone:    ['', [Validators.required, Validators.pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/)]],
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role:     [''],
  });

  hidePassword = true;
  loading = false;
  errorMessage = '';

  get name()              { return this.form.controls.name; }
  get cpf()               { return this.form.controls.cpf; }
  get phone()             { return this.form.controls.phone; }
  get email()             { return this.form.controls.email; }
  get password()          { return this.form.controls.password; }
  get passwordInputType() { return this.hidePassword ? 'password' : 'text'; }
  get isAdmin()           { return this.auth.isAdmin(); }

  togglePassword(): void {
    this.hidePassword = !this.hidePassword;
  }

  onCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 11);
    let masked = digits;
    if (digits.length > 9) masked = `${digits.slice(0,3)}.${digits.slice(3,6)}.${digits.slice(6,9)}-${digits.slice(9)}`;
    else if (digits.length > 6) masked = `${digits.slice(0,3)}.${digits.slice(3,6)}.${digits.slice(6)}`;
    else if (digits.length > 3) masked = `${digits.slice(0,3)}.${digits.slice(3)}`;
    input.value = masked;
    this.cpf.setValue(masked, { emitEvent: false });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 11);
    let masked = digits;
    if (digits.length > 10)     masked = `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`;
    else if (digits.length > 6) masked = `(${digits.slice(0,2)}) ${digits.slice(2,6)}-${digits.slice(6)}`;
    else if (digits.length > 2) masked = `(${digits.slice(0,2)}) ${digits.slice(2)}`;
    else if (digits.length > 0) masked = `(${digits}`;
    input.value = masked;
    this.phone.setValue(masked, { emitEvent: false });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.errorMessage = '';

    const raw = this.form.getRawValue();
    const { name, email, password, role } = raw;
    const cpf   = raw.cpf.replace(/\D/g, '');
    const phone = raw.phone.replace(/\D/g, '');
    const payload: RegisterRequest = { name, cpf, phone, email, password };

    if (this.isAdmin && role) {
      payload.role = role;
    }

    this.auth.registerOnly(payload).subscribe({
      next: () => this.router.navigate(['/auth/login']),
      error: () => {
        this.errorMessage = 'Erro ao criar conta. Tente novamente.';
        this.loading = false;
      },
    });
  }
}
