import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { Project } from '../../projects/models/project.models';
import { Client } from '../models/client.models';
import { ClientService } from '../services/client.service';

@Component({
  selector: 'app-client-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, StatusBadgeComponent, LoadingStateComponent, EmptyStateComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading client" />

      <ng-container *ngIf="!loading && client">
        <app-page-header [title]="client.name" eyebrow="Client detail" description="Contact information and linked projects.">
          <a class="btn btn-secondary" routerLink="/clients"><i class="pi pi-arrow-left"></i>Back</a>
        </app-page-header>

        <section class="detail-grid">
          <article class="panel info-panel">
            <h2>Contact</h2>
            <dl>
              <dt>Document</dt><dd>{{ client.documentNumber || 'Not set' }}</dd>
              <dt>Email</dt><dd>{{ client.email || 'Not set' }}</dd>
              <dt>Phone</dt><dd>{{ client.phone || 'Not set' }}</dd>
              <dt>Contact</dt><dd>{{ client.contactName || 'Not set' }}</dd>
              <dt>Address</dt><dd>{{ client.address || 'Not set' }}</dd>
              <dt>Status</dt><dd><app-status-badge [value]="client.status" /></dd>
            </dl>
          </article>

          <article class="panel info-panel">
            <h2>Activity</h2>
            <div class="stats">
              <span><strong>{{ client.activeProjectCount }}</strong> Active projects</span>
              <span><strong>{{ client.projectCount }}</strong> Total projects</span>
            </div>
          </article>
        </section>

        <section class="panel table-panel">
          <h2>Projects</h2>
          <app-empty-state *ngIf="projects.length === 0" title="No linked projects" message="Projects created for this client will appear here." />
          <div class="table-scroll" *ngIf="projects.length > 0">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let project of projects">
                  <td>{{ project.code }}</td>
                  <td>{{ project.name }}</td>
                  <td><app-status-badge [value]="project.status" /></td>
                  <td>{{ project.progressPercentage }}%</td>
                  <td><a class="btn btn-secondary" [routerLink]="['/projects', project.id]"><i class="pi pi-eye"></i></a></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .detail-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 16px;
    }

    .info-panel,
    .table-panel {
      padding: 18px;
    }

    h2 {
      margin: 0 0 14px;
      font-size: 1rem;
    }

    dl {
      display: grid;
      grid-template-columns: 120px 1fr;
      gap: 10px;
      margin: 0;
    }

    dt {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    dd {
      margin: 0;
    }

    .stats {
      display: grid;
      gap: 12px;
    }

    .stats span {
      display: grid;
      gap: 4px;
    }

    .stats strong {
      font-size: 1.8rem;
    }

    .table-scroll {
      overflow-x: auto;
    }

    @media (max-width: 820px) {
      .detail-grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class ClientDetailPageComponent implements OnInit {
  client: Client | null = null;
  projects: Project[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly clientService: ClientService,
    private readonly apiErrorService: ApiErrorService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Client id is missing.';
      this.loading = false;
      return;
    }
    this.clientService.findById(id).subscribe({
      next: (response) => {
        this.client = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
    this.clientService.findProjects(id).subscribe({
      next: (response) => (this.projects = response.data.content),
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
