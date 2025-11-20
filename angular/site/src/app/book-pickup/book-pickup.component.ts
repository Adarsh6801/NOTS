import { CdkAccordion, CdkAccordionItem } from '@angular/cdk/accordion';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { Apiconfig } from '../core/helpers/apiConfig';
import { environment } from '../../environments/environment';
import { UserService } from '../core/services/user.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';


import { RouterLink, RouterOutlet } from '@angular/router';
import { SummaryPopupComponent } from "../Layout/summary-popup/summary-popup/summary-popup.component";
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-book-pickup',
  standalone: true,
  imports: [CdkAccordionItem, CdkAccordion, CommonModule, FormsModule, RouterLink, SummaryPopupComponent],
  templateUrl: './book-pickup.component.html',
  styleUrl: './book-pickup.component.scss'
})
export class BookPickupComponent implements OnInit {

  answerId: string = '';
  finalPrice: number = 0
  evaluatedValue: number = 0
  discount: number = 0
  isPromoApplied: boolean = false
  promoCode: string = '';
  s3url: string = environment.s3url;
  variantName: string = '';
  variantStorage: string = '';
  variantImage: string = '';
  varientData: any;
  user: any;
  addressList: any[] = [];
  pickupSlots: string[] = [
    '10:00 AM to 1:00 PM',
    '1:00 PM to 7:00 PM',
  ];
  selectedDate: string = '';
  selectedSlot: string = '';
  pickupDates: any[] = [];
  selectedAddressId: string = '';
  selectedAddress: any = null;
  accordionStep = {
    step1: true,
    step2: true,
    step3: false
  };
  evaluationSummary: any[] = [];
  showSummaryModal: boolean = false;
  stateData: any
  isBooking: boolean = false;
  private readonly isBrowser: boolean = false;

  constructor(
    private router: Router,
    private apiService: ApiService,
    private userService: UserService,
    private notification: NotificationService,


  ) {
    const platformId = inject(PLATFORM_ID);
    this.isBrowser = isPlatformBrowser(platformId);

    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state;

    this.stateData = state
    if (state) {
      this.answerId = state['answerId'];
      this.finalPrice = state['finalPrice'];
      this.evaluatedValue = state['evaluatedValue']
      this.discount = state['discount']
      this.promoCode = state['promoCode'],
        this.isPromoApplied = state['isCouponApplied']
    }
  }

  ngOnInit(): void {
    this.user = this.userService.getUser()

    if (this.isBrowser) this.getEvaluation()
    if (this.isBrowser) this.getAddressList()
    if (this.isBrowser) this.generatePickupDates();

  }



  generatePickupDates(): void {
    const today = new Date();
    this.pickupDates = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() + i + 1);
      return date; // Return date as a Date object for better formatting
    });
  }

  workingScreenRoute() {
    this.router.navigate(['/working']);
  }

  formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return date.toLocaleDateString('en-GB', options);
  }


  onAddressSubmit(): void {
    if (this.selectedAddress) {
      this.accordionStep.step3 = true;
      setTimeout(() => {
        document.getElementById('accordion-header-2')?.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      this.notification.error("Please add address to continue")
    }
  }



bookOrder() {
  if (this.isBooking) return; // prevent multiple clicks
  this.isBooking = true;

  if (!this.selectedAddress) {
    this.notification.error("Please add address to continue");
    this.isBooking = false; // reset on validation fail
    return;
  }

  const data = {
    userId: this.user._id,
    seriesId: '',
    variant: this.varientData,
    pickUpAddress: this.selectedAddress,
    pickUpDate: this.selectedDate,
    pickUpSlot: this.selectedSlot,
    answeredId: this.answerId,
    evaluatedValue: this.evaluatedValue + this.discount,
    isCouponApplied: this.isPromoApplied,
    couponName: '',
    couponCode: this.promoCode,
    couponAmount: this.discount
  };

  this.apiService.commonApi(Apiconfig.bookOrder.method, Apiconfig.bookOrder.url, data)
    .subscribe({
      next: (res: any) => {
        if (res?.status == 1) {
          this.router.navigateByUrl('/success', { state: { bookingData: res.result } });

          if (this.isBrowser) {
            localStorage.removeItem('evaluationCoupon');
          }
        } else {
          this.notification.error(res.message || "Something went wrong");
        }
        
        this.isBooking = false; // re-enable after API response
      },
      error: () => {
        this.notification.error("Something went wrong");
        this.isBooking = false; // reset on error
      }
    });
}



  getEvaluation() {
    const data = { answerId: this.answerId };
    this.apiService.commonApi(Apiconfig.getAnswerEvaluation.method, Apiconfig.getAnswerEvaluation.url, data)
      .subscribe((res: any) => {
        const variant = res.variantData;
        this.varientData = variant
        this.variantName = variant.modelData.modelName;
        this.variantStorage = variant.name;
        this.variantImage = this.s3url + variant.modelData.modelImage;
        this.evaluatedValue = res.evaluatedValue;
        this.finalPrice = res.evaluatedValue; // initial value, before coupon
      });
  }


  getAddressList(): void {
    const data = { userId: this.user._id };
    this.apiService.commonApi(Apiconfig.getAddressList.method, Apiconfig.getAddressList.url, data)
      .subscribe((res: any) => {
        if (res && res.status) {
          this.addressList = res.result;
          if (this.addressList.length > 0) {
            this.selectedAddress = this.addressList[0];
          }
        }
      });
  }

  deleteAddress(addressId: string): void {
    const data = { addressId: addressId };
    this.apiService.commonApi(Apiconfig.deleteAddress.method, Apiconfig.deleteAddress.url, data)
      .subscribe((res: any) => {

        this.getAddressList();


      });
  }


  editAddress(addressId: any) {
    this.router.navigate([`/profile/manageAdress`], { state: { booking: true, addressId: addressId, statedata: this.stateData }, queryParams: { returnUrl: this.router.url } })
  }
  addAddress() {
    this.router.navigate([`/profile/manageAdress`], { state: { booking: true, statedata: this.stateData } })
  }

  selectPickupDate(date: string) {
    this.selectedDate = date;
    this.selectedSlot = ''; // Reset previous slot
  }
  selectSlot(slot: string) {
    this.selectedSlot = slot;
  }


  getEvaluateSummary() {
    this.apiService.commonApi(
      Apiconfig.getEvalutionSummary.method,
      Apiconfig.getEvalutionSummary.url,
      { answerId: this.answerId }
      // { answerId: "6825c06f9f1a689bd02b4a1c" }
    ).subscribe((res: any) => {
      this.evaluationSummary = res?.summary || [];
    });
  }

  openSummaryModal() {
    this.showSummaryModal = true;
    this.getEvaluateSummary();  // Fetch summary if not already loaded
  }

  closeSummaryModal() {
    this.showSummaryModal = false;
  }

}
