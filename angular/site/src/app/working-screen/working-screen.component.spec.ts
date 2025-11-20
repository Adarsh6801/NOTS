import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkingScreenComponent } from './working-screen.component';

describe('WorkingScreenComponent', () => {
  let component: WorkingScreenComponent;
  let fixture: ComponentFixture<WorkingScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkingScreenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkingScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
