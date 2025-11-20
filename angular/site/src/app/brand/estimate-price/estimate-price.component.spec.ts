import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimatePriceComponent } from './estimate-price.component';

describe('EstimatePriceComponent', () => {
  let component: EstimatePriceComponent;
  let fixture: ComponentFixture<EstimatePriceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstimatePriceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EstimatePriceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
