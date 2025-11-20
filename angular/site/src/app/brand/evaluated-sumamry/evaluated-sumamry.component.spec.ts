import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluatedSumamryComponent } from './evaluated-sumamry.component';

describe('EvaluatedSumamryComponent', () => {
  let component: EvaluatedSumamryComponent;
  let fixture: ComponentFixture<EvaluatedSumamryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EvaluatedSumamryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EvaluatedSumamryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
