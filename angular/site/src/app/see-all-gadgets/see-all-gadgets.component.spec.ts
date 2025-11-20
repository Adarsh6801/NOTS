import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeeAllGadgetsComponent } from './see-all-gadgets.component';

describe('SeeAllGadgetsComponent', () => {
  let component: SeeAllGadgetsComponent;
  let fixture: ComponentFixture<SeeAllGadgetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeeAllGadgetsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SeeAllGadgetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
