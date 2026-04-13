import { Component, inject, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { provideNativeDateAdapter } from '@angular/material/core';
import { Rental, RentalStatus } from '../../models/rental.model';
import { RentalService } from '../../services/rental.service';
import { RentalFormComponent } from './rental-form/rental-form';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog';
import { LoadingComponent } from '../../components/loading/loading';
import { AuthService } from '../../services/auth.service';

const STATUS_LABELS: Record<RentalStatus, string> = {
  ACTIVE:    'Ativo',
  CANCELLED: 'Cancelado',
};

const STATUS_CLASSES: Record<RentalStatus, string> = {
  ACTIVE:    'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

@Component({
  selector: 'app-rentals',
  providers: [provideNativeDateAdapter()],
  imports: [
    CurrencyPipe,
    DatePipe,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatCardModule,
    MatDialogModule,
    LoadingComponent,
  ],
  templateUrl: './rentals.html',
})
export class RentalsPage implements OnInit, AfterViewInit {
  private rentalService = inject(RentalService);
  private notification  = inject(NotificationService);
  private dialog        = inject(MatDialog);
  private auth          = inject(AuthService);

  get isAdmin(): boolean { return this.auth.isAdmin(); }

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private allRentals: Rental[] = [];
  dataSource = new MatTableDataSource<Rental>();
  displayedColumns = ['customer', 'vehicle', 'plate', 'period', 'days', 'totalValue', 'status', 'actions'];
  isLoading = false;

  statusFilter  = new FormControl<'all' | RentalStatus>('all');
  startDateCtrl = new FormControl<Date | null>(null);
  endDateCtrl   = new FormControl<Date | null>(null);

  ngOnInit(): void {
    this.loadRentals();

    this.statusFilter.valueChanges.subscribe(() => this.applyFilters());
    this.startDateCtrl.valueChanges.subscribe(() => this.applyFilters());
    this.endDateCtrl.valueChanges.subscribe(() => this.applyFilters());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  loadRentals(): void {
    this.isLoading = true;
    this.rentalService.getAll().subscribe({
      next: data => {
        const email = this.auth.getUserEmail();
        this.allRentals = this.isAdmin
          ? data
          : data.filter(r => r.customer.email === email);
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => { this.notification.error('Erro ao carregar aluguéis'); this.isLoading = false; },
    });
  }

  applyFilters(): void {
    const status = this.statusFilter.value;
    const start  = this.startDateCtrl.value;
    const end    = this.endDateCtrl.value;

    const toLocalStr = (d: Date): string => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const startStr = start ? toLocalStr(start) : null;
    const endStr   = end   ? toLocalStr(end)   : null;

    this.dataSource.data = this.allRentals.filter(r => {
      if (status && status !== 'all' && r.status !== status) return false;
      if (startStr && r.startDate < startStr) return false;
      if (endStr   && r.endDate   > endStr)   return false;
      return true;
    });
  }

  openForm(): void {
    this.dialog
      .open(RentalFormComponent, { width: '680px', maxWidth: '100vw', data: null })
      .afterClosed()
      .subscribe(saved => { if (saved) this.loadRentals(); });
  }

  cancelRental(rental: Rental): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title: 'Cancelar aluguel',
          message: `Deseja cancelar o aluguel de <strong>${rental.customer.name}</strong>? Esta ação não pode ser desfeita.`,
        },
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.rentalService.cancelRental(rental.id).subscribe({
          next:  () => { this.notification.success('Aluguel cancelado com sucesso'); this.loadRentals(); },
          error: () => this.notification.error('Erro ao cancelar aluguel'),
        });
      });
  }

  getDays(rental: Rental): number {
    const diff = new Date(rental.endDate).getTime() - new Date(rental.startDate).getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  getStatusLabel(status: string): string  { return STATUS_LABELS[status as RentalStatus] ?? status; }
  getStatusClass(status: string): string  { return STATUS_CLASSES[status as RentalStatus] ?? ''; }
}
