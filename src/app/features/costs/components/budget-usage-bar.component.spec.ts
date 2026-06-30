import { TestBed } from '@angular/core/testing';
import { BudgetUsageBarComponent } from './budget-usage-bar.component';

describe('BudgetUsageBarComponent', () => {
  it('should clamp usage width and mark over-budget state', async () => {
    await TestBed.configureTestingModule({
      imports: [BudgetUsageBarComponent]
    }).compileComponents();

    const fixture = TestBed.createComponent(BudgetUsageBarComponent);
    fixture.componentRef.setInput('usage', 135);
    fixture.componentRef.setInput('overBudget', true);
    fixture.detectChanges();

    const bar: HTMLElement = fixture.nativeElement.querySelector('.budget-bar');
    const fill: HTMLElement = fixture.nativeElement.querySelector('.budget-bar span');

    expect(fixture.componentInstance.clampedUsage).toBe(100);
    expect(bar.classList).toContain('over');
    expect(fill.style.width).toBe('100%');
  });
});
