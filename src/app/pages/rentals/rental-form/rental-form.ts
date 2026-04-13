import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatStepperModule } from '@angular/material/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatListModule, MatSelectionListChange } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { provideNativeDateAdapter } from '@angular/material/core';
import { Customer } from '../../../models/customer.model';
import { Vehicle } from '../../../models/vehicle.model';
import { CustomerService } from '../../../services/customer.service';
import { RentalService } from '../../../services/rental.service';
import { AuthService } from '../../../services/auth.service';

export interface RentalFormInitData {
  vehicle:   Vehicle;
  startDate: Date;
  endDate:   Date;
}

@Component({
  selector: 'app-rental-form',
  providers: [provideNativeDateAdapter()],
  imports: [
    CurrencyPipe,
    UpperCasePipe,
    ReactiveFormsModule,
    MatDialogModule,
    MatStepperModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatListModule,
    MatCardModule,
  ],
  templateUrl: './rental-form.html',
})
export class RentalFormComponent implements OnInit {
  private fb              = inject(FormBuilder);
  private http            = inject(HttpClient);
  private customerService = inject(CustomerService);
  private rentalService   = inject(RentalService);
  private auth            = inject(AuthService);
  private dialogRef       = inject(MatDialogRef<RentalFormComponent>);
  private initData: RentalFormInitData | null = inject(MAT_DIALOG_DATA);

  get isAdmin(): boolean { return this.auth.isAdmin(); }

  // ── Step 1: Selecionar Cliente ────────────────────────────────
  step1Form = this.fb.group({
    customerId: [null as number | null, Validators.required],
  });

  customers: Customer[]         = [];
  filteredCustomers: Customer[] = [];
  customerSearch = new FormControl('');
  selectedCustomer: Customer | null = null;

  // ── Step 2: Veículo e Período ─────────────────────────────────
  step2Form = this.fb.group({
    startDate: [null as Date | null, Validators.required],
    endDate:   [null as Date | null, Validators.required],
    vehicleId: [null as number | null, Validators.required],
  });

  availableVehicles: Vehicle[]  = [];
  selectedVehicle: Vehicle | null = null;
  loadingVehicles = false;
  vehiclesChecked = false;

  // ── Computed ──────────────────────────────────────────────────
  get days(): number {
    const { startDate, endDate } = this.step2Form.value;
    if (!startDate || !endDate) return 0;
    const diff = (endDate as Date).getTime() - (startDate as Date).getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  get totalValue(): number {
    return this.days * (this.selectedVehicle?.dailyRate ?? 0);
  }

  loading = false;

  ngOnInit(): void {
    if (this.isAdmin) {
      this.customerService.getAll().subscribe(data => {
        this.customers         = data;
        this.filteredCustomers = data;
      });
    } else {
      // USER: carrega apenas o próprio registro via /api/customers/me
      this.customerService.getMe().subscribe(customer => {
        this.customers         = [customer];
        this.filteredCustomers = [customer];
        this.selectedCustomer  = customer;
        this.step1Form.patchValue({ customerId: customer.id });
      });
    }

    // Pré-preenchimento quando aberto a partir da disponibilidade
    const init = this.initData;
    if (init) {
      this.selectedVehicle   = init.vehicle;
      this.availableVehicles = [init.vehicle];
      this.vehiclesChecked   = true;
      this.step2Form.patchValue({
        startDate: init.startDate,
        endDate:   init.endDate,
        vehicleId: init.vehicle.id,
      });
    }

    this.customerSearch.valueChanges.subscribe(term => {
      const q = (term ?? '').toLowerCase();
      this.filteredCustomers = this.customers.filter(
        c => c.name.toLowerCase().includes(q) || c.cpf.includes(q)
      );
    });
  }

  onCustomerSelect(event: MatSelectionListChange): void {
    const customer = event.options.find(o => o.selected)?.value as Customer | undefined;
    if (customer) {
      this.selectedCustomer = customer;
      this.step1Form.patchValue({ customerId: customer.id });
    }
  }

  checkAvailability(): void {
    const { startDate, endDate } = this.step2Form.value;
    if (!startDate || !endDate) return;

    this.selectedVehicle = null;
    this.step2Form.patchValue({ vehicleId: null });
    this.loadingVehicles = true;
    this.vehiclesChecked = false;

    const start = (startDate as Date).toISOString().split('T')[0];
    const end   = (endDate   as Date).toISOString().split('T')[0];

    this.http
      .get<Vehicle[]>('/api/vehicles/available', { params: { startDate: start, endDate: end } })
      .subscribe({
        next: vehicles => {
          this.availableVehicles = vehicles;
          this.loadingVehicles   = false;
          this.vehiclesChecked   = true;
        },
        error: () => {
          this.availableVehicles = [];
          this.loadingVehicles   = false;
          this.vehiclesChecked   = true;
        },
      });
  }

  selectVehicle(vehicle: Vehicle): void {
    this.selectedVehicle = vehicle;
    this.step2Form.patchValue({ vehicleId: vehicle.id });
  }

  onSubmit(): void {
    if (!this.selectedCustomer || !this.selectedVehicle) return;
    this.loading = true;

    const { startDate, endDate } = this.step2Form.value;

    this.rentalService.create({
      customerId: this.selectedCustomer.id,
      vehicleId:  this.selectedVehicle.id,
      startDate:  (startDate as Date).toISOString().split('T')[0],
      endDate:    (endDate   as Date).toISOString().split('T')[0],
    }).subscribe({
      next:  () => this.dialogRef.close(true),
      error: () => { this.loading = false; },
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  formatDate(date: Date | null): string {
    if (!date) return '—';
    return date.toLocaleDateString('pt-BR');
  }
}
