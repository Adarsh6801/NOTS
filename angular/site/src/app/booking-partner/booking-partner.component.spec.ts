import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingPartnerComponent } from './booking-partner.component';

describe('BookingPartnerComponent', () => {
  let component: BookingPartnerComponent;
  let fixture: ComponentFixture<BookingPartnerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingPartnerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingPartnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
