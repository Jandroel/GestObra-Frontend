import { Component } from '@angular/core';

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  template: '<nav class="breadcrumbs"></nav>',
  styles: `
    .breadcrumbs {
      min-height: 1px;
    }
  `
})
export class BreadcrumbsComponent {}
