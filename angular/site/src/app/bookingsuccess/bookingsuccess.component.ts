import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { DatePipe } from '@angular/common';
import { environment } from '../../environments/environment';
import { Subscription, SubscriptionLike } from 'rxjs';

@Component({
  selector: 'app-bookingsuccess',
  standalone: true,
  imports: [CommonModule],
  providers: [DatePipe],
  templateUrl: './bookingsuccess.component.html',
  styleUrl: './bookingsuccess.component.scss'
})
export class BookingsuccessComponent implements OnInit, OnDestroy {
  bookingData: any = null;
  scheduledDate: string = '';
  scheduledSlot: string = '';
  deviceName: string = '';
  deviceStorage: string = '';
  deviceImage: string = '';
  s3url: string = environment.s3url;

private locationSub: SubscriptionLike = new Subscription();

  constructor(
    private router: Router,
    private datePipe: DatePipe,
    private location: Location
  ) {
    const nav = this.router.getCurrentNavigation();
    this.bookingData = nav?.extras?.state?.['bookingData'] || null;
  }

  ngOnInit(): void {
    if (!this.bookingData) {
      this.router.navigate(['/']);
      return;
    }

    const variant = this.bookingData.variant?.modelData;
    this.deviceName = variant?.modelName || 'Device';
    this.deviceStorage = this.bookingData.variant?.name || '';
    this.deviceImage = variant?.modelImage
      ? this.s3url + variant.modelImage
      : '../../../assets/images/large-mobile.webp';

    this.scheduledDate = this.datePipe.transform(this.bookingData.pickUpDate, 'dd MMM, yyyy') || '';
    this.scheduledSlot = this.bookingData.pickUpSlot || '';

    // ✅ Listen to back navigation
    this.locationSub = this.location.subscribe(event => {
      this.router.navigate(['/'], { replaceUrl: true });
    });
  }

  ngOnDestroy(): void {
    // 🔁 Clean up subscription to avoid memory leaks
    if (this.locationSub) {
      this.locationSub.unsubscribe();
    }
  }

  redirect(): void {
    this.router.navigate(['/']);
  }
}
