import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookPickupComponent } from './book-pickup.component';

describe('BookPickupComponent', () => {
  let component: BookPickupComponent;
  let fixture: ComponentFixture<BookPickupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookPickupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BookPickupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
