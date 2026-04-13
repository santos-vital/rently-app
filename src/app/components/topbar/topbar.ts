import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

interface RouteData {
  title?: string;
}

@Component({
  selector: 'app-topbar',
  imports: [],
  templateUrl: './topbar.html',
})
export class TopbarComponent {
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  private routeData = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let route = this.activatedRoute;
        while (route.firstChild) route = route.firstChild;
        return (route.snapshot?.data ?? {}) as RouteData;
      })
    ),
    { initialValue: {} as RouteData }
  );

  get pageTitle(): string  { return this.routeData()?.title ?? ''; }
  get breadcrumb(): string { return this.pageTitle ? `Rently / ${this.pageTitle}` : 'Rently'; }
}
