import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { Rental, RentalStatus } from '../../models/rental.model';
import { VehicleService } from '../../services/vehicle.service';
import { CustomerService } from '../../services/customer.service';
import { RentalService } from '../../services/rental.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { LoadingComponent } from '../../components/loading/loading';
import { EmptyStateComponent } from '../../components/empty-state/empty-state';

interface MetricCard {
  label:      string;
  value:      number;
  icon:       string;
  iconColor:  string;
  isCurrency?: boolean;
}

const STATUS_LABELS: Record<RentalStatus, string> = {
  ACTIVE:    'Ativo',
  CANCELLED: 'Cancelado',
};

const STATUS_CLASSES: Record<RentalStatus, string> = {
  ACTIVE:    'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

@Component({
  selector: 'app-dashboard',
  imports: [
    CurrencyPipe,
    DatePipe,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    LoadingComponent,
    EmptyStateComponent,
  ],
  templateUrl: './dashboard.html',
})
export class DashboardPage implements OnInit {
  private vehicleService  = inject(VehicleService);
  private customerService = inject(CustomerService);
  private rentalService   = inject(RentalService);
  private notification    = inject(NotificationService);
  private auth            = inject(AuthService);

  isLoading     = true;
  metrics: MetricCard[] = [];
  recentRentals: Rental[] = [];
  displayedColumns = ['customer', 'vehicle', 'period', 'totalValue', 'status'];

  ngOnInit(): void {
    const isAdmin    = this.auth.isAdmin();
    const userEmail  = this.auth.getUserEmail();

    // USER não tem acesso a /api/customers — usa of([]) para evitar erro no forkJoin
    const customers$ = isAdmin
      ? this.customerService.getAll().pipe(catchError(() => of([])))
      : of([]);

    forkJoin({
      vehicles:  this.vehicleService.getAll().pipe(catchError(() => of([]))),
      customers: customers$,
      rentals:   this.rentalService.getAll().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ vehicles, customers, rentals }) => {
        const myRentals         = isAdmin ? rentals : rentals.filter(r => r.customer.email === userEmail);
        const activeRentals     = rentals.filter(r => r.status === 'ACTIVE');
        const myActiveRentals   = myRentals.filter(r => r.status === 'ACTIVE');
        const availableVehicles = Math.max(0, vehicles.length - activeRentals.length);

        if (isAdmin) {
          this.metrics = [
            { label: 'Total de Veículos',    value: vehicles.length,       icon: 'directions_car', iconColor: 'text-blue-600'   },
            { label: 'Veículos Disponíveis', value: availableVehicles,     icon: 'check_circle',   iconColor: 'text-green-600'  },
            { label: 'Total de Clientes',    value: customers.length,      icon: 'people',         iconColor: 'text-yellow-600' },
            { label: 'Aluguéis Ativos',      value: activeRentals.length,  icon: 'key',            iconColor: 'text-indigo-600' },
          ];
        } else {
          this.metrics = [
            { label: 'Veículos Disponíveis', value: availableVehicles,      icon: 'check_circle',   iconColor: 'text-green-600'  },
            { label: 'Meus Aluguéis',        value: myRentals.length,       icon: 'receipt_long',   iconColor: 'text-blue-600'   },
            { label: 'Aluguéis Ativos',      value: myActiveRentals.length, icon: 'key',            iconColor: 'text-indigo-600' },
            { label: 'Total Gasto', value: myRentals.reduce((acc, r) => acc + r.totalValue, 0), icon: 'payments', iconColor: 'text-yellow-600', isCurrency: true },
          ];
        }

        this.recentRentals = [...myRentals]
          .sort((a, b) => b.id - a.id)
          .slice(0, 5);

        this.isLoading = false;
      },
      error: () => {
        this.notification.error('Erro ao carregar dados do dashboard');
        this.isLoading = false;
      },
    });
  }

  getStatusLabel(status: string): string { return STATUS_LABELS[status as RentalStatus] ?? status; }
  getStatusClass(status: string): string { return STATUS_CLASSES[status as RentalStatus] ?? '';    }
}
