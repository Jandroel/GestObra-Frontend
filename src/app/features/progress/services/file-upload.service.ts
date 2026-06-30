import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FileUploadService {
  readonly allowedEvidenceTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  readonly maxEvidenceSizeBytes = 8 * 1024 * 1024;

  validateEvidenceFile(file: File | null): string {
    if (!file) {
      return 'Select a file to upload.';
    }
    if (!this.allowedEvidenceTypes.includes(file.type)) {
      return 'Only JPG, PNG, WebP or PDF evidences are allowed.';
    }
    if (file.size > this.maxEvidenceSizeBytes) {
      return 'Evidence file must be 8 MB or smaller.';
    }
    return '';
  }

  buildEvidenceFormData(file: File, caption?: string | null): FormData {
    const formData = new FormData();
    formData.append('file', file);
    if (caption?.trim()) {
      formData.append('caption', caption.trim());
    }
    return formData;
  }
}
