import { TestBed } from '@angular/core/testing';
import { TaskStatusBadgeComponent } from './task-status-badge.component';

describe('TaskStatusBadgeComponent', () => {
  it('should render status text and class', async () => {
    await TestBed.configureTestingModule({
      imports: [TaskStatusBadgeComponent]
    }).compileComponents();

    const fixture = TestBed.createComponent(TaskStatusBadgeComponent);
    fixture.componentRef.setInput('value', 'BLOCKED');
    fixture.detectChanges();

    const badge: HTMLElement = fixture.nativeElement.querySelector('.status-badge');
    expect(badge.textContent?.trim()).toBe('BLOCKED');
    expect(badge.classList).toContain('status-blocked');
  });
});
