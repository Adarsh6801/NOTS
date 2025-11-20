import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { UserService } from '../../core/services/user.service';
import { SummaryPopupComponent } from "../../Layout/summary-popup/summary-popup/summary-popup.component";
import { BreadcrumbService } from '../../core/services/breadcrumb.service';
import { CarouselModule } from "ngx-bootstrap/carousel";

@Component({
  selector: 'app-evaluation',
  standalone: true,
  imports: [CommonModule, FormsModule, SummaryPopupComponent, CarouselModule],
  templateUrl: './evaluation.component.html',
  styleUrl: './evaluation.component.scss'
})
export class EvaluationComponent implements OnInit {
  answerId: string = '';
  coupon: string = '';
  promoCode: string = '';
  s3url: string = environment.s3url;
  promoApplied: boolean = false;


  evaluatedValue: number = 0;
  finalPrice: number = 0;
  discount: number = 0;

  variantName: string = '';
  variantStorage: string = '';
  variantImage: string = '';
  user: any;
  userId: string = '';
  tempUser: any;
  isBrowser: boolean = false;
  evaluationSummary: any[] = [];
  showSummaryModal: boolean = false;

  constructor(
    private userService: UserService,
    private route: Router,
    private apiService: ApiService,
    private activeRoute: ActivatedRoute,
    private notification: NotificationService,
    private breadcrumbService: BreadcrumbService

  ) {
    const platformId = inject(PLATFORM_ID);
    this.isBrowser = isPlatformBrowser(platformId);
  }
  ngOnInit(): void {
    this.addBreadCrums()


    this.activeRoute.queryParamMap.subscribe(query => {
      this.answerId = query.get('answerId') || '';

      if (this.isBrowser) this.getEvaluation()
    });

    this.userService.user$.subscribe((user) => {
      this.user = user;
      if (this.user) {
        this.userId = this.user._id

      } else {
        this.tempUser = this.userService.getTempUser()

      }



    });
    //  if(this.isBrowser){
    //     const saved = localStorage.getItem('evaluationCoupon');
    // if (saved) {

    //   const data = JSON.parse(saved);
    //   setTimeout(() => {
    //   this.coupon = data.coupon;
    //   this.promoApplied = data.promoApplied;
    //   this.discount = data.discount;
    //   this.finalPrice = data.finalPrice;
    //   }, 200);
      
    // }
    //  }
  
  }

  workingScreenRoute() {
    this.route.navigate(['/working']);
  }

  getEvaluation() {
    const data = { answerId: this.answerId };
    this.apiService.commonApi(Apiconfig.getAnswerEvaluation.method, Apiconfig.getAnswerEvaluation.url, data)
      .subscribe((res: any) => {
        const variant = res.variantData;
        this.variantName = variant.modelData.modelName;
        this.variantStorage = variant.name;
        this.variantImage = this.s3url + variant.modelData.modelImage;
        this.evaluatedValue = res.evaluatedValue;
        this.finalPrice = res.evaluatedValue; // initial value, before coupon
      });
  }

  applyPromo() {
    const code = this.coupon?.trim(); // Remove leading/trailing spaces

    if (!code) {
      this.notification.error('Enter the coupon code', 'Error');
      return; // Prevent further execution
    }
    this.promoCode = code
    const data = { code };

    this.apiService.commonApi(Apiconfig.appalyCoupon.method, Apiconfig.appalyCoupon.url, data)
      .subscribe((res: any) => {
        if (!res.result) {
          this.notification.error(res.message || 'Invalid coupon', 'Error');
          return;
        }

        this.notification.success('Coupon applied successfully', 'Success');
        this.discount = res.result.amount || 0;
        this.finalPrice = this.evaluatedValue + this.discount;
        this.promoApplied = true;
        // localStorage.setItem('evaluationCoupon', JSON.stringify({
        //   coupon: this.coupon,
        //   promoApplied: true,
        //   discount: this.discount,
        //   finalPrice: this.finalPrice
        // }));
      });
  }



  confirmToSell() {

    if (!this.user) {
      this.route.navigate(['/login'], { queryParams: { returnUrl: this.route.url } });
      return;
    }


    this.route.navigate(['/pickup'], {
      state: {
        answerId: this.answerId,
        finalPrice: this.finalPrice,
        evaluatedValue: this.evaluatedValue,
        discount: this.discount,
        promoCode: this.promoCode,
        isCouponApplied: this.promoApplied
      }
    });
  }


  maskAllDigits(amount: number): string {
    const formatted = amount.toLocaleString('en-IN');
    return formatted.replace(/\d/g, 'x');
  }

  get displayEvaluatedValue(): string {
    return this.user ? `${this.evaluatedValue.toFixed(2)}` : this.maskAllDigits(this.evaluatedValue);
  }

  get displayFinalPrice(): string {
    return this.user ? `${this.finalPrice.toFixed(2)}` : this.maskAllDigits(this.finalPrice);
  }



  removePromo() {
    this.promoApplied = false;
    this.discount = 0;
    this.finalPrice = this.evaluatedValue;
    this.coupon = '';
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

  addBreadCrums() {
    const snapshot = this.activeRoute.snapshot;

    this.breadcrumbService.addBreadcrumbFromRoute(snapshot);
  }


}
