import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Customer } from '../../../models/customer.model';
import { CustomerService } from '../../../services/customer.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-customer-form',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './customer-form.html',
})
export class CustomerFormComponent {
  private fb = inject(FormBuilder);
  private customerService = inject(CustomerService);
  private auth = inject(AuthService);
  private dialogRef = inject(MatDialogRef<CustomerFormComponent>);
  private data: Customer | null = inject(MAT_DIALOG_DATA);

  isEdit = !!this.data;

  private maskCpf(value: string): string {
    const d = value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 9) return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`;
    if (d.length > 6) return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6)}`;
    if (d.length > 3) return `${d.slice(0,3)}.${d.slice(3)}`;
    return d;
  }

  private maskPhone(value: string): string {
    const d = value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 10)  return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
    if (d.length > 6)   return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
    if (d.length > 2)   return `(${d.slice(0,2)}) ${d.slice(2)}`;
    if (d.length > 0)   return `(${d}`;
    return d;
  }

  form = this.fb.nonNullable.group({
    name:  [this.data?.name  ?? '', [Validators.required, Validators.minLength(3)]],
    cpf:   [{ value: this.maskCpf(this.data?.cpf ?? ''), disabled: this.isEdit }, [Validators.required, Validators.pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)]],
    email: [{ value: this.data?.email ?? '',              disabled: this.isEdit }, [Validators.required, Validators.email]],
    phone: [this.maskPhone(this.data?.phone ?? ''), [Validators.required, Validators.pattern(/^\(\d{2}\)\s\d{4,5}-\d{4}$/)]],
  });

  get name()  { return this.form.controls.name; }
  get cpf()   { return this.form.controls.cpf; }
  get email() { return this.form.controls.email; }
  get phone() { return this.form.controls.phone; }

  loading = false;

  onCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const masked = this.maskCpf(input.value);
    input.value = masked;
    this.cpf.setValue(masked, { emitEvent: false });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const masked = this.maskPhone(input.value);
    input.value = masked;
    this.phone.setValue(masked, { emitEvent: false });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      cpf:   raw.cpf.replace(/\D/g, ''),
      phone: raw.phone.replace(/\D/g, ''),
    };

    const request$ = !this.isEdit
      ? this.customerService.create(payload)
      : this.auth.isAdmin()
        ? this.customerService.update(this.data!.id, payload)
        : this.customerService.updateMe(payload);

    request$.subscribe({
      next: () => this.dialogRef.close(true),
      error: () => { this.loading = false; },
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
