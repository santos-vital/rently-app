import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Vehicle } from '../../../models/vehicle.model';
import { VehicleService } from '../../../services/vehicle.service';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-vehicle-form',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './vehicle-form.html',
})
export class VehicleFormComponent {
  private fb             = inject(FormBuilder);
  private vehicleService = inject(VehicleService);
  private notification   = inject(NotificationService);
  private dialogRef      = inject(MatDialogRef<VehicleFormComponent>);
  private data: Vehicle | null = inject(MAT_DIALOG_DATA);

  isEdit = !!this.data;

  form = this.fb.nonNullable.group({
    brand:     [this.data?.brand     ?? '', [Validators.required]],
    model:     [this.data?.model     ?? '', [Validators.required]],
    plate:     [this.data?.plate     ?? '', [Validators.required, Validators.pattern(/^[A-Z]{3}-?\d[A-Z0-9]\d{2}$/i)]],
    year:      [this.data?.year      ?? new Date().getFullYear(), [Validators.required, Validators.min(1900), Validators.max(new Date().getFullYear() + 1)]],
    dailyRate: [this.data?.dailyRate ?? 0, [Validators.required, Validators.min(0.01)]],
  });

  get brand()     { return this.form.controls.brand; }
  get model()     { return this.form.controls.model; }
  get plate()     { return this.form.controls.plate; }
  get year()      { return this.form.controls.year; }
  get dailyRate() { return this.form.controls.dailyRate; }

  loading = false;

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const payload = this.form.getRawValue();

    const request$ = this.isEdit
      ? this.vehicleService.update(this.data!.id, payload)
      : this.vehicleService.create(payload);

    request$.subscribe({
      next: () => {
        this.notification.success(
          this.isEdit ? 'Veículo atualizado com sucesso' : 'Veículo cadastrado com sucesso'
        );
        this.dialogRef.close(true);
      },
      error: () => {
        this.notification.error('Erro ao salvar veículo. Tente novamente.');
        this.loading = false;
      },
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
