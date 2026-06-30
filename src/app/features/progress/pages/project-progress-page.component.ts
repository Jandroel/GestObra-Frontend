import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/services/auth.service';
import { ApiErrorService } from '../../../core/error/api-error.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ToastService } from '../../../shared/services/toast.service';
import { Project } from '../../projects/models/project.models';
import { ProjectService } from '../../projects/services/project.service';
import { ProgressTimelineComponent } from '../components/progress-timeline.component';
import { ProgressEvidence, ProgressReport, ProgressReportRequest, ProgressReportStatus, ProgressTimeline } from '../models/progress.models';
import { FileUploadService } from '../services/file-upload.service';
import { ProgressEvidenceService } from '../services/progress-evidence.service';
import { ProgressReportService } from '../services/progress-report.service';

@Component({
  selector: 'app-project-progress-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, LoadingStateComponent, EmptyStateComponent, ProgressTimelineComponent],
  template: `
    <section class="page-content">
      <app-loading-state *ngIf="loading" label="Loading progress" />

      <ng-container *ngIf="!loading && project">
        <app-page-header [title]="project.name" eyebrow="Project progress" [description]="project.code">
          <a class="btn btn-secondary" [routerLink]="['/projects', project.id]"><i class="pi pi-arrow-left"></i>Back</a>
          <button class="btn btn-primary" type="button" *ngIf="canCreateProgress" (click)="startCreate()"><i class="pi pi-plus"></i>New progress</button>
        </app-page-header>

        <section class="stats">
          <article class="panel metric"><span>Progress</span><strong>{{ timeline?.currentProgressPercentage ?? project.progressPercentage }}%</strong></article>
          <article class="panel metric"><span>Reports</span><strong>{{ timeline?.reports?.length || 0 }}</strong></article>
          <article class="panel metric"><span>Evidences</span><strong>{{ evidenceCount }}</strong></article>
        </section>

        <form class="panel editor" *ngIf="canCreateProgress && editorOpen" [formGroup]="progressForm" (ngSubmit)="saveReport()">
          <div class="editor-head">
            <h2>{{ editingReport ? 'Edit progress report' : 'Create progress report' }}</h2>
            <button class="btn btn-secondary" type="button" (click)="closeEditor()">Cancel</button>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>Report date</label>
              <input type="date" formControlName="reportDate">
              <span class="field-error" *ngIf="progressForm.controls.reportDate.touched && progressForm.controls.reportDate.invalid">Report date is required.</span>
            </div>
            <div class="form-field">
              <label>Percentage</label>
              <input type="number" min="0" max="100" formControlName="percentage">
              <span class="field-error" *ngIf="progressForm.controls.percentage.touched && progressForm.controls.percentage.invalid">Use a value from 0 to 100.</span>
            </div>
            <div class="form-field">
              <label>Status</label>
              <select formControlName="status">
                <option *ngFor="let status of statuses" [value]="status">{{ status }}</option>
              </select>
            </div>
            <div class="form-field wide">
              <label>Description</label>
              <textarea rows="3" formControlName="description"></textarea>
              <span class="field-error" *ngIf="progressForm.controls.description.touched && progressForm.controls.description.invalid">Description is required.</span>
            </div>
            <div class="form-field wide">
              <label>Observations</label>
              <textarea rows="3" formControlName="observations"></textarea>
            </div>
          </div>
          <p class="field-error" *ngIf="formMessage">{{ formMessage }}</p>
          <button class="btn btn-primary" type="submit" [disabled]="saving"><i class="pi" [ngClass]="saving ? 'pi-spin pi-spinner' : 'pi-save'"></i>Save progress</button>
        </form>

        <form class="panel editor" *ngIf="canUploadEvidence && uploadOpen" [formGroup]="uploadForm" (ngSubmit)="uploadEvidence()">
          <div class="editor-head">
            <h2>Upload evidence</h2>
            <button class="btn btn-secondary" type="button" (click)="closeUpload()">Cancel</button>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>Progress report</label>
              <select formControlName="progressReportId">
                <option value="">Select report</option>
                <option *ngFor="let report of timeline?.reports || []" [value]="report.id">{{ report.reportDate }} · {{ report.percentage }}%</option>
              </select>
            </div>
            <div class="form-field">
              <label>Evidence file</label>
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" (change)="onFileSelected($event)">
            </div>
            <div class="form-field wide">
              <label>Caption</label>
              <input formControlName="caption" placeholder="Short description">
            </div>
          </div>
          <p class="field-error" *ngIf="uploadMessage">{{ uploadMessage }}</p>
          <button class="btn btn-primary" type="submit" [disabled]="uploading"><i class="pi" [ngClass]="uploading ? 'pi-spin pi-spinner' : 'pi-upload'"></i>Upload evidence</button>
        </form>

        <section class="panel timeline-panel">
          <app-empty-state *ngIf="timeline && timeline.reports.length === 0" title="No progress reports" message="Create the first progress report to build the project timeline." />
          <app-progress-timeline
            *ngIf="timeline && timeline.reports.length > 0"
            [timeline]="timeline"
            [canEdit]="canCreateProgress"
            [canUpload]="canUploadEvidence"
            [canReview]="canReviewProgress"
            [canDeleteEvidence]="canDeleteEvidence"
            (edit)="startEdit($event)"
            (upload)="startUpload($event)"
            (deleteEvidence)="deleteEvidence($event)"
            (statusChange)="updateStatus($event.report, $event.status)"
          />
        </section>
      </ng-container>

      <p class="field-error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </section>
  `,
  styles: `
    .stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .metric {
      display: grid;
      gap: 6px;
      padding: 18px;
    }

    .metric span {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .metric strong {
      font-size: 1.8rem;
    }

    .editor {
      display: grid;
      gap: 16px;
      padding: 18px;
    }

    .editor-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }

    h2 {
      margin: 0;
      font-size: 1.05rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .wide {
      grid-column: span 3;
    }

    select,
    textarea {
      width: 100%;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 10px 12px;
      background: #ffffff;
      resize: vertical;
    }

    select {
      min-height: 44px;
    }

    .timeline-panel {
      padding: 16px;
    }

    @media (max-width: 820px) {
      .stats,
      .form-grid {
        grid-template-columns: 1fr;
      }

      .wide {
        grid-column: auto;
      }
    }
  `
})
export class ProjectProgressPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly statuses: ProgressReportStatus[] = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];

  projectId = '';
  project: Project | null = null;
  timeline: ProgressTimeline | null = null;
  loading = true;
  saving = false;
  uploading = false;
  editorOpen = false;
  uploadOpen = false;
  editingReport: ProgressReport | null = null;
  selectedFile: File | null = null;
  errorMessage = '';
  formMessage = '';
  uploadMessage = '';

  readonly progressForm = this.fb.nonNullable.group({
    reportDate: [new Date().toISOString().slice(0, 10), Validators.required],
    percentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    description: ['', Validators.required],
    observations: [''],
    status: ['SUBMITTED' as ProgressReportStatus]
  });

  readonly uploadForm = this.fb.nonNullable.group({
    progressReportId: ['', Validators.required],
    caption: ['']
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly projectService: ProjectService,
    private readonly progressReportService: ProgressReportService,
    private readonly progressEvidenceService: ProgressEvidenceService,
    private readonly fileUploadService: FileUploadService,
    private readonly authService: AuthService,
    private readonly apiErrorService: ApiErrorService,
    private readonly confirmDialog: ConfirmDialogService,
    private readonly toastService: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage = 'Project id is missing.';
      this.loading = false;
      return;
    }
    this.projectId = id;
    this.load();
  }

  get canCreateProgress(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'SUPERVISOR']);
  }

  get canReviewProgress(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER']);
  }

  get canUploadEvidence(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'SUPERVISOR']);
  }

  get canDeleteEvidence(): boolean {
    return this.authService.hasAnyRole(['ADMIN', 'MANAGER', 'SUPERVISOR']);
  }

  get evidenceCount(): number {
    return this.timeline?.reports.reduce((total, report) => total + report.evidences.length, 0) ?? 0;
  }

  load(): void {
    this.loading = true;
    forkJoin({
      project: this.projectService.findById(this.projectId),
      timeline: this.progressReportService.timeline(this.projectId)
    }).subscribe({
      next: ({ project, timeline }) => {
        this.project = project.data;
        this.timeline = timeline.data;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.apiErrorService.message(error);
        this.loading = false;
      }
    });
  }

  startCreate(): void {
    this.editingReport = null;
    this.progressForm.reset({
      reportDate: new Date().toISOString().slice(0, 10),
      percentage: this.timeline?.currentProgressPercentage ?? this.project?.progressPercentage ?? 0,
      description: '',
      observations: '',
      status: 'SUBMITTED'
    });
    this.formMessage = '';
    this.editorOpen = true;
  }

  startEdit(report: ProgressReport): void {
    this.editingReport = report;
    this.progressForm.reset({
      reportDate: report.reportDate,
      percentage: report.percentage,
      description: report.description,
      observations: report.observations ?? '',
      status: report.status
    });
    this.formMessage = '';
    this.editorOpen = true;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingReport = null;
    this.formMessage = '';
  }

  saveReport(): void {
    if (this.progressForm.invalid) {
      this.progressForm.markAllAsTouched();
      return;
    }
    const value = this.progressForm.getRawValue();
    const currentProgress = this.timeline?.currentProgressPercentage ?? this.project?.progressPercentage ?? 0;
    if (!this.authService.hasAnyRole(['ADMIN']) && !this.editingReport && Number(value.percentage) < currentProgress) {
      this.formMessage = 'Progress cannot go below the current project percentage.';
      return;
    }
    const request: ProgressReportRequest = {
      ...value,
      percentage: Number(value.percentage),
      observations: value.observations || null
    };
    const wasEditing = Boolean(this.editingReport);
    const call = this.editingReport
      ? this.progressReportService.update(this.editingReport.id, request)
      : this.progressReportService.create(this.projectId, request);
    this.saving = true;
    call.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toastService.success(wasEditing ? 'Progress updated' : 'Progress created', `${request.percentage}% for ${request.reportDate}.`);
        this.closeEditor();
        this.load();
      },
      error: (error) => (this.formMessage = this.apiErrorService.message(error))
    });
  }

  startUpload(report: ProgressReport): void {
    this.uploadForm.reset({ progressReportId: report.id, caption: '' });
    this.selectedFile = null;
    this.uploadMessage = '';
    this.uploadOpen = true;
  }

  closeUpload(): void {
    this.uploadOpen = false;
    this.selectedFile = null;
    this.uploadMessage = '';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.item(0) ?? null;
    this.uploadMessage = this.fileUploadService.validateEvidenceFile(this.selectedFile);
  }

  uploadEvidence(): void {
    if (this.uploadForm.invalid) {
      this.uploadForm.markAllAsTouched();
      return;
    }
    const validation = this.fileUploadService.validateEvidenceFile(this.selectedFile);
    if (validation || !this.selectedFile) {
      this.uploadMessage = validation;
      return;
    }
    const value = this.uploadForm.getRawValue();
    this.uploading = true;
    this.progressEvidenceService.upload(value.progressReportId, this.selectedFile, value.caption || null)
      .pipe(finalize(() => (this.uploading = false)))
      .subscribe({
        next: () => {
          this.toastService.success('Evidence uploaded', this.selectedFile?.name);
          this.closeUpload();
          this.load();
        },
        error: (error) => (this.uploadMessage = this.apiErrorService.message(error))
      });
  }

  async deleteEvidence(evidence: ProgressEvidence): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete evidence',
      message: `Evidence "${evidence.originalFileName}" will be permanently removed.`,
      confirmText: 'Delete evidence',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.progressEvidenceService.delete(evidence.id).subscribe({
      next: () => {
        this.toastService.success('Evidence deleted', evidence.originalFileName);
        this.load();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }

  updateStatus(report: ProgressReport, status: ProgressReportStatus): void {
    this.progressReportService.updateStatus(report.id, status).subscribe({
      next: () => {
        this.toastService.success('Progress status updated', `${report.reportDate}: ${status}.`);
        this.load();
      },
      error: (error) => (this.errorMessage = this.apiErrorService.message(error))
    });
  }
}
