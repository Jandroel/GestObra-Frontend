import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ProgressEvidence, ProgressReport, ProgressReportStatus, ProgressTimeline } from '../models/progress.models';
import { EvidenceGalleryComponent } from './evidence-gallery.component';

@Component({
  selector: 'app-progress-timeline',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, EvidenceGalleryComponent],
  template: `
    <section class="timeline" *ngIf="timeline">
      <header class="progress-head">
        <div>
          <span>Current progress</span>
          <strong>{{ timeline.currentProgressPercentage }}%</strong>
        </div>
        <div class="bar"><span [style.width.%]="timeline.currentProgressPercentage"></span></div>
      </header>

      <article class="report-card" *ngFor="let report of timeline.reports">
        <div class="marker">{{ report.percentage }}%</div>
        <div class="report-body">
          <header>
            <div>
              <strong>{{ report.reportDate | date:'mediumDate' }}</strong>
              <span>{{ report.createdBy?.fullName || 'System' }}</span>
            </div>
            <div class="report-actions">
              <app-status-badge [value]="report.status" />
              <select *ngIf="canReview" [value]="report.status" (change)="onStatusChange(report, $event)">
                <option *ngFor="let status of statuses" [value]="status">{{ status }}</option>
              </select>
              <button class="btn btn-secondary" type="button" *ngIf="canEdit" (click)="edit.emit(report)"><i class="pi pi-pencil"></i></button>
              <button class="btn btn-secondary" type="button" *ngIf="canUpload" (click)="upload.emit(report)"><i class="pi pi-upload"></i></button>
            </div>
          </header>
          <p>{{ report.description }}</p>
          <small *ngIf="report.observations">{{ report.observations }}</small>
          <app-evidence-gallery [evidences]="report.evidences" [canDelete]="canDeleteEvidence" (remove)="deleteEvidence.emit($event)" />
        </div>
      </article>
    </section>
  `,
  styles: `
    .timeline {
      display: grid;
      gap: 14px;
    }

    .progress-head {
      display: grid;
      gap: 10px;
      padding: 16px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      background: #ffffff;
    }

    .progress-head div:first-child {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
    }

    .progress-head span,
    .report-body span,
    .report-body small {
      color: var(--color-text-muted);
      font-weight: 800;
    }

    .progress-head strong {
      font-size: 1.8rem;
    }

    .bar {
      height: 10px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--color-border);
    }

    .bar span {
      display: block;
      height: 100%;
      background: var(--color-primary);
    }

    .report-card {
      display: grid;
      grid-template-columns: 72px minmax(0, 1fr);
      gap: 12px;
    }

    .marker {
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      border-radius: 8px;
      background: #111827;
      color: #ffffff;
      font-weight: 900;
    }

    .report-body {
      display: grid;
      gap: 12px;
      min-width: 0;
      padding: 16px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      background: #ffffff;
    }

    .report-body header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .report-body p {
      margin: 0;
      line-height: 1.5;
    }

    .report-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    select {
      min-height: 36px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 0 10px;
      background: #ffffff;
      font-weight: 700;
    }

    .report-actions .btn {
      width: 36px;
      min-height: 36px;
      padding: 0;
    }

    @media (max-width: 680px) {
      .report-card {
        grid-template-columns: 1fr;
      }

      .marker {
        width: 100%;
        height: 42px;
      }
    }
  `
})
export class ProgressTimelineComponent {
  @Input() timeline: ProgressTimeline | null = null;
  @Input() canEdit = false;
  @Input() canUpload = false;
  @Input() canReview = false;
  @Input() canDeleteEvidence = false;
  @Output() edit = new EventEmitter<ProgressReport>();
  @Output() upload = new EventEmitter<ProgressReport>();
  @Output() deleteEvidence = new EventEmitter<ProgressEvidence>();
  @Output() statusChange = new EventEmitter<{ report: ProgressReport; status: ProgressReportStatus }>();

  readonly statuses: ProgressReportStatus[] = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];

  onStatusChange(report: ProgressReport, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as ProgressReportStatus;
    if (status !== report.status) {
      this.statusChange.emit({ report, status });
    }
  }
}
