import { Component, inject, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Customer } from '../../models/customer.model';
import { CustomerService } from '../../services/customer.service';
import { CustomerFormComponent } from './customer-form/customer-form';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog';
import { LoadingComponent } from '../../components/loading/loading';
import { AuthService } from '../../services/auth.service';
import { CpfMaskPipe, PhoneMaskPipe } from '../../pipes/mask.pipe';

@Component({
  selector: 'app-customers',
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatDialogModule,
    LoadingComponent,
    CpfMaskPipe,
    PhoneMaskPipe,
  ],
  templateUrl: './customers.html',
})
export class CustomersPage implements OnInit, AfterViewInit {
  private customerService = inject(CustomerService);
  private notification    = inject(NotificationService);
  private dialog          = inject(MatDialog);
  private auth            = inject(AuthService);

  get isAdmin(): boolean { return this.auth.isAdmin(); }

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<Customer>();
  displayedColumns = ['name', 'cpf', 'email', 'phone', 'actions'];
  searchControl = new FormControl('');
  isLoading = false;

  ngOnInit(): void {
    this.loadCustomers();

    this.dataSource.filterPredicate = (c: Customer, filter: string) =>
      [c.name, c.cpf, c.email, c.phone].some(f => f.toLowerCase().includes(filter));

    this.searchControl.valueChanges.subscribe(value =>
      this.dataSource.filter = (value ?? '').trim().toLowerCase()
    );
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  loadCustomers(): void {
    this.isLoading = true;

    if (this.isAdmin) {
      this.customerService.getAll().subscribe({
        next:  data => { this.dataSource.data = data; this.isLoading = false; },
        error: ()   => { this.notification.error('Erro ao carregar clientes'); this.isLoading = false; },
      });
    } else {
      this.customerService.getMe().subscribe({
        next:  data => { this.dataSource.data = [data]; this.isLoading = false; },
        error: ()   => { this.notification.error('Erro ao carregar seus dados'); this.isLoading = false; },
      });
    }
  }

  openForm(customer?: Customer): void {
    this.dialog
      .open(CustomerFormComponent, { width: '520px', data: customer ?? null })
      .afterClosed()
      .subscribe(saved => { if (saved) this.loadCustomers(); });
  }

  deleteCustomer(customer: Customer): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          title: 'Excluir cliente',
          message: `Deseja excluir o cliente <strong>${customer.name}</strong>? Esta ação não pode ser desfeita.`,
        },
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.customerService.delete(customer.id).subscribe({
          next:  () => { this.notification.success('Cliente excluído com sucesso'); this.loadCustomers(); },
          error: () => this.notification.error('Erro ao excluir cliente'),
        });
      });
  }
}
