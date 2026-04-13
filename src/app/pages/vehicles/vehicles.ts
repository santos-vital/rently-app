import { Component, inject, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { Vehicle } from '../../models/vehicle.model';
import { VehicleService } from '../../services/vehicle.service';
import { NotificationService } from '../../services/notification.service';
import { VehicleFormComponent } from './vehicle-form/vehicle-form';
import { VehicleAvailabilityComponent } from './vehicle-availability/vehicle-availability';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog';
import { LoadingComponent } from '../../components/loading/loading';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-vehicles',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatDialogModule,
    MatTabsModule,
    VehicleAvailabilityComponent,
    LoadingComponent,
  ],
  templateUrl: './vehicles.html',
})
export class VehiclesPage implements OnInit, AfterViewInit {
  private vehicleService = inject(VehicleService);
  private dialog         = inject(MatDialog);
  private notification   = inject(NotificationService);
  private auth           = inject(AuthService);

  get isAdmin(): boolean { return this.auth.isAdmin(); }

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<Vehicle>();
  displayedColumns = ['brand', 'model', 'plate', 'year', 'dailyRate', 'actions'];
  searchControl = new FormControl('');
  isLoading = false;

  ngOnInit(): void {
    this.loadVehicles();

    this.dataSource.filterPredicate = (v: Vehicle, filter: string) =>
      [v.brand, v.model, v.plate].some(f => f.toLowerCase().includes(filter));

    this.searchControl.valueChanges.subscribe(value =>
      this.dataSource.filter = (value ?? '').trim().toLowerCase()
    );
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  loadVehicles(): void {
    this.isLoading = true;
    this.vehicleService.getAll().subscribe({
      next: data => {
        this.dataSource.data = data;
        this.isLoading = false;
      },
      error: () => {
        this.notification.error('Erro ao carregar veículos');
        this.isLoading = false;
      },
    });
  }

  openForm(vehicle?: Vehicle): void {
    this.dialog
      .open(VehicleFormComponent, { width: '520px', data: vehicle ?? null })
      .afterClosed()
      .subscribe(saved => { if (saved) this.loadVehicles(); });
  }

  deleteVehicle(vehicle: Vehicle): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title:   'Excluir veículo',
          message: `Deseja excluir ${vehicle.brand} ${vehicle.model} (${vehicle.plate})? Esta ação não pode ser desfeita.`,
        },
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.vehicleService.delete(vehicle.id).subscribe({
          next:  () => {
            this.notification.success('Veículo excluído com sucesso');
            this.loadVehicles();
          },
          error: () => this.notification.error('Erro ao excluir veículo'),
        });
      });
  }
}
