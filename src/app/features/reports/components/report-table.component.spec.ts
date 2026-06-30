import { TestBed } from '@angular/core/testing';
import { ReportTableComponent } from './report-table.component';

describe('ReportTableComponent', () => {
  it('should render report rows with typed cells', async () => {
    await TestBed.configureTestingModule({
      imports: [ReportTableComponent]
    }).compileComponents();

    const fixture = TestBed.createComponent(ReportTableComponent);
    fixture.componentRef.setInput('columns', [
      { key: 'projectCode', label: 'Code' },
      { key: 'actualCost', label: 'Actual', type: 'money' },
      { key: 'overBudget', label: 'Over', type: 'boolean' }
    ]);
    fixture.componentRef.setInput('rows', [
      { projectCode: 'PRJ-1', actualCost: 250, overBudget: true }
    ]);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('PRJ-1');
    expect(text).toContain('$250.00');
    expect(text).toContain('Yes');
  });
});
