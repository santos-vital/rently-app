import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-empty-state',
  imports: [MatIconModule, MatButtonModule],
  templateUrl: './empty-state.html',
})
export class EmptyStateComponent {
  @Input() icon        = 'inbox';
  @Input() title       = 'Nenhum item encontrado';
  @Input() subtitle    = '';
  @Input() actionLabel = '';

  @Output() actionClick = new EventEmitter<void>();
}
