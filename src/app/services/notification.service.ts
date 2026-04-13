import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private snackBar = inject(MatSnackBar);

  private open(message: string, panelClass: string): void {
    this.snackBar.open(message, '✕', {
      duration:          3000,
      horizontalPosition: 'right',
      verticalPosition:   'top',
      panelClass:        [panelClass],
    });
  }

  success(message: string): void { this.open(message, 'snack-success'); }
  error(message: string):   void { this.open(message, 'snack-error');   }
  warning(message: string): void { this.open(message, 'snack-warning'); }
}
