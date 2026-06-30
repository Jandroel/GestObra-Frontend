import { TestBed } from '@angular/core/testing';
import { FileUploadService } from './file-upload.service';

describe('FileUploadService', () => {
  let service: FileUploadService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FileUploadService);
  });

  it('should accept allowed evidence files', () => {
    const file = new File(['image'], 'progress.webp', { type: 'image/webp' });

    expect(service.validateEvidenceFile(file)).toBe('');
  });

  it('should reject unsupported evidence file types', () => {
    const file = new File(['text'], 'notes.txt', { type: 'text/plain' });

    expect(service.validateEvidenceFile(file)).toContain('Only JPG');
  });

  it('should reject evidence files over the maximum size', () => {
    const file = new File([new Uint8Array(service.maxEvidenceSizeBytes + 1)], 'large.png', { type: 'image/png' });

    expect(service.validateEvidenceFile(file)).toContain('8 MB');
  });
});
