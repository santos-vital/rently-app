import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  // Auth routes — acessíveis apenas para não autenticados
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./pages/auth/login/login').then(m => m.LoginPage),
      },
      {
        path: 'register',
        loadComponent: () => import('./pages/auth/register/register').then(m => m.RegisterPage),
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },

  // Rotas protegidas — shell layout (sidebar + topbar)
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./components/shell/shell').then(m => m.ShellComponent),
    children: [
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardPage),
      },
      {
        path: 'vehicles',
        data: { title: 'Veículos' },
        loadComponent: () => import('./pages/vehicles/vehicles').then(m => m.VehiclesPage),
      },
      {
        path: 'customers',
        data: { title: 'Clientes' },
        loadComponent: () => import('./pages/customers/customers').then(m => m.CustomersPage),
      },
      {
        path: 'rentals',
        data: { title: 'Aluguéis' },
        loadComponent: () => import('./pages/rentals/rentals').then(m => m.RentalsPage),
      },
    ],
  },

  { path: '**', redirectTo: 'dashboard' },
];
