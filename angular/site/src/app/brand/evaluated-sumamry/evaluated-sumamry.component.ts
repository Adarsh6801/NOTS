import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';

@Component({
  selector: 'app-evaluated-sumamry',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './evaluated-sumamry.component.html',
  styleUrl: './evaluated-sumamry.component.scss'
})
export class EvaluatedSumamryComponent implements OnInit {
  modelSlug: string = '';
  variantSlug: string = '';
  selectedVariant: any = null;

  s3url: string = environment.s3url;
  user: any;
  userId: string = '';
  tempUser: any;
  isLoading: boolean = true;   

  constructor(
    private userService: UserService,
    private route: Router,
    private activeRoute: ActivatedRoute,
    private apiService: ApiService,
    private notification: NotificationService,
    private breadcrumbService: BreadcrumbService

  ) { }

  ngOnInit(): void {
     
    this.addBreadCrums()
    this.userService.user$.subscribe((user) => {
      this.user = user;
      if (this.user) {
        this.userId = this.user._id

      } else {
        this.userService.tempUser$.subscribe((temp)=>{
          this.tempUser = temp
        })

      }



    });
    this.activeRoute.queryParamMap.subscribe(query => {
      this.modelSlug = query.get('model') || '';
      this.variantSlug = query.get('variant') || '';
      this.getVariants();
    });
  }

  workingScreenRoute() {
    this.route.navigate(['/working']);
  }

 getVariants(): void {
  this.isLoading = true;  // Start loading

  const data = { modelSlug: this.modelSlug };

  this.apiService.commonApi(Apiconfig.getVarientList.method, Apiconfig.getVarientList.url, data)
    .subscribe({
      next: (res: any) => {
        if (res?.status && res.result?.length) {
          this.selectedVariant = res.result.find(
            (variant: any) => variant.variantSlug === this.variantSlug
          );
        } else {
          this.notification.error('No variants found.', 'Error');
        }
          
          this.isLoading = false;  // Stop loading
      
      },
      error: (err) => {
        console.error('Error fetching variants:', err);
        this.notification.error('Something went wrong while fetching variants.', 'Error');
        this.isLoading = false;  // Stop loading even on error
      }
    });
}


  addTocart() {
    const data = {
      userId: this.user._id,
      modelId: this.selectedVariant.modelId,
      selectedVariantId: this.selectedVariant._id
    };

    this.apiService.commonApi(Apiconfig.addToCart.method, Apiconfig.addToCart.url, data)
      .subscribe((res: any) => {
        if (res?.status && res.result?.length) {
          // Find the selected variant using variantSlug

        }
      });
  }


  proceedToEvaluation(): void {

    if (
      (!this.tempUser || !this.tempUser.state?.trim()) &&
      (!this.user || !this.user.state?.trim())
    ) {
      this.notification.error('Choose location to continue');
      this.userService.triggerLocationDropdown();
      return;
    }

    // Only add to cart if user is logged in
    if (this.user) {
      this.addTocart();
    }

    this.route.navigate(['/brands/estimation'], {
      queryParams: {
        model: this.modelSlug,
        variant: this.variantSlug,
        gadget: this.selectedVariant.gadgetSlug
      }
    });
  }

   addBreadCrums(){
     const snapshot = this.activeRoute.snapshot;

    this.breadcrumbService.addBreadcrumbFromRoute(snapshot);
  }


}
