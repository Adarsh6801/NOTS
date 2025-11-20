import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingRiderComponent } from './booking-rider.component';

describe('BookingRiderComponent', () => {
  let component: BookingRiderComponent;
  let fixture: ComponentFixture<BookingRiderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingRiderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingRiderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
