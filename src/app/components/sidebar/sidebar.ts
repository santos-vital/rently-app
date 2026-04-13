import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatButtonModule],
  templateUrl: './sidebar.html',
})
export class SidebarComponent {
  private auth = inject(AuthService);

  currentUser = this.auth.currentUser;

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard',      route: '/dashboard' },
    { label: 'Veículos',  icon: 'directions_car', route: '/vehicles'  },
    { label: 'Clientes',  icon: 'people',         route: '/customers' },
    { label: 'Aluguéis',  icon: 'key',            route: '/rentals'   },
  ];

  logout(): void {
    this.auth.logout();
  }
}
