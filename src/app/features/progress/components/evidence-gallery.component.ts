import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { ProgressEvidence } from '../models/progress.models';

@Component({
  selector: 'app-evidence-gallery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gallery" *ngIf="evidences.length > 0">
      <article class="evidence" *ngFor="let evidence of evidences">
        <div class="thumb">
          <img *ngIf="isImage(evidence) && thumbnailUrls.get(evidence.id)" [src]="thumbnailUrls.get(evidence.id)" [alt]="evidence.originalFileName">
          <i class="pi" *ngIf="!isImage(evidence) || !thumbnailUrls.get(evidence.id)" [ngClass]="isPdf(evidence) ? 'pi-file-pdf' : 'pi-image'"></i>
        </div>
        <div class="meta">
          <strong>{{ evidence.originalFileName }}</strong>
          <span>{{ evidence.caption || 'No caption' }}</span>
          <small>{{ evidence.uploadedAt | date:'mediumDate' }} · {{ evidence.uploadedBy?.fullName || 'System' }}</small>
        </div>
        <div class="actions">
          <button class="btn btn-secondary" type="button" (click)="openEvidence(evidence)"><i class="pi pi-external-link"></i></button>
          <button class="btn btn-danger" type="button" *ngIf="canDelete" (click)="remove.emit(evidence)"><i class="pi pi-trash"></i></button>
        </div>
      </article>
    </div>
  `,
  styles: `
    .gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px;
    }

    .evidence {
      display: grid;
      grid-template-columns: 72px minmax(0, 1fr) auto;
      gap: 10px;
      align-items: center;
      min-height: 92px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 10px;
      background: #ffffff;
    }

    .thumb {
      display: grid;
      place-items: center;
      width: 72px;
      height: 72px;
      overflow: hidden;
      border-radius: 8px;
      background: var(--color-surface);
      color: var(--color-primary);
      font-size: 1.4rem;
    }

    .thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .meta {
      display: grid;
      gap: 4px;
      min-width: 0;
    }

    .meta strong,
    .meta span,
    .meta small {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .meta span,
    .meta small {
      color: var(--color-text-muted);
      font-weight: 700;
    }

    .actions {
      display: flex;
      gap: 6px;
    }

    .actions .btn {
      width: 36px;
      min-height: 36px;
      padding: 0;
    }
  `
})
export class EvidenceGalleryComponent implements OnChanges, OnDestroy {
  @Input() evidences: ProgressEvidence[] = [];
  @Input() canDelete = false;
  @Output() remove = new EventEmitter<ProgressEvidence>();

  readonly thumbnailUrls = new Map<string, string>();

  constructor(private readonly http: HttpClient) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['evidences']) {
      this.cleanupRemovedThumbnails();
      this.evidences.filter((evidence) => this.isImage(evidence) && !this.thumbnailUrls.has(evidence.id)).forEach((evidence) => this.loadThumbnail(evidence));
    }
  }

  ngOnDestroy(): void {
    this.thumbnailUrls.forEach((url) => URL.revokeObjectURL(url));
  }

  isImage(evidence: ProgressEvidence): boolean {
    return evidence.contentType.startsWith('image/');
  }

  isPdf(evidence: ProgressEvidence): boolean {
    return evidence.contentType === 'application/pdf';
  }

  openEvidence(evidence: ProgressEvidence): void {
    this.http.get(this.apiUrl(evidence.fileUrl), { responseType: 'blob' }).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    });
  }

  private loadThumbnail(evidence: ProgressEvidence): void {
    this.http.get(this.apiUrl(evidence.fileUrl), { responseType: 'blob' }).subscribe({
      next: (blob) => this.thumbnailUrls.set(evidence.id, URL.createObjectURL(blob))
    });
  }

  private cleanupRemovedThumbnails(): void {
    const activeIds = new Set(this.evidences.map((evidence) => evidence.id));
    this.thumbnailUrls.forEach((url, id) => {
      if (!activeIds.has(id)) {
        URL.revokeObjectURL(url);
        this.thumbnailUrls.delete(id);
      }
    });
  }

  private apiUrl(fileUrl: string): string {
    if (fileUrl.startsWith('/api/v1')) {
      return `${environment.apiBaseUrl}${fileUrl.slice('/api/v1'.length)}`;
    }
    return fileUrl;
  }
}
