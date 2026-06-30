import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { Project } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';
import { ProjectWorkersPanelComponent } from '../components/project-workers-panel.component';

@Component({
  selector: 'app-project-workers-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, LoadingStateComponent, ProjectWorkersPanelComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading project team" />

      <ng-container *ngIf="!loading && project">
        <app-page-header [title]="project.name" eyebrow="Project workers" [description]="project.code">
          <a class="btn btn-secondary" [routerLink]="['/projects', project.id]"><i class="pi pi-arrow-left"></i>Back</a>
        </app-page-header>

        <app-project-workers-panel [projectId]="project.id" />
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `
})
export class ProjectWorkersPageComponent implements OnInit {
  project: Project | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly projectService: ProjectService,
    private readonly apiErrorService: ApiErrorService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Project id is missing.';
      this.loading = false;
      return;
    }
    this.projectService.findById(id).subscribe({
      next: (response) => {
        this.project = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }
}
