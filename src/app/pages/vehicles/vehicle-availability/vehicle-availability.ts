import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { Vehicle } from '../../../models/vehicle.model';
import { NotificationService } from '../../../services/notification.service';
import { RentalFormComponent } from '../../rentals/rental-form/rental-form';

@Component({
  selector: 'app-vehicle-availability',
  providers: [provideNativeDateAdapter()],
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
  ],
  templateUrl: './vehicle-availability.html',
})
export class VehicleAvailabilityComponent {
  private fb           = inject(FormBuilder);
  private http         = inject(HttpClient);
  private notification = inject(NotificationService);
  private dialog       = inject(MatDialog);

  form = this.fb.nonNullable.group({
    startDate: [null as unknown as Date, [Validators.required]],
    endDate:   [null as unknown as Date, [Validators.required]],
  });

  get startDate() { return this.form.controls.startDate; }
  get endDate()   { return this.form.controls.endDate; }

  availableVehicles = signal<Vehicle[]>([]);
  searched = signal(false);
  loading  = signal(false);

  checkAvailability(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    const { startDate, endDate } = this.form.getRawValue();
    const start = (startDate as Date).toISOString().split('T')[0];
    const end   = (endDate   as Date).toISOString().split('T')[0];

    this.http.get<Vehicle[]>('/api/vehicles/available', { params: { startDate: start, endDate: end } })
      .subscribe({
        next: vehicles => {
          this.availableVehicles.set(vehicles);
          this.searched.set(true);
          this.loading.set(false);
        },
        error: () => {
          this.notification.error('Erro ao verificar disponibilidade');
          this.availableVehicles.set([]);
          this.searched.set(true);
          this.loading.set(false);
        },
      });
  }

  rent(vehicle: Vehicle): void {
    const { startDate, endDate } = this.form.getRawValue();
    this.dialog
      .open(RentalFormComponent, {
        width: '680px',
        maxWidth: '100vw',
        data: { vehicle, startDate, endDate },
      })
      .afterClosed()
      .subscribe(saved => {
        if (saved) {
          this.notification.success('Aluguel registrado com sucesso!');
          this.availableVehicles.set(
            this.availableVehicles().filter(v => v.id !== vehicle.id)
          );
        }
      });
  }
}
