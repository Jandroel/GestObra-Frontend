import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StockBadgeComponent } from './stock-badge.component';

describe('StockBadgeComponent', () => {
  let fixture: ComponentFixture<StockBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockBadgeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(StockBadgeComponent);
  });

  it('should render low stock label and warning icon', () => {
    const component = fixture.componentInstance;
    component.value = 'LOW_STOCK';
    fixture.detectChanges();

    expect(component.label).toBe('LOW STOCK');
    expect(component.icon).toBe('pi-exclamation-triangle');
    expect(fixture.nativeElement.textContent).toContain('LOW STOCK');
  });
});
