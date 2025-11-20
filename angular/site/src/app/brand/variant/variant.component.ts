import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';

@Component({
  selector: 'app-variant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './variant.component.html',
  styleUrl: './variant.component.scss'
})
export class VariantComponent implements OnInit {
  modelSlug: string = '';
  variants: any[] = [];
  selectedVariantSlug: string = '';
  modelImage: string = '';
  modelName: string = '';
  s3url: string = environment.s3url;
  selectvariant: any;

  constructor(
    private route: Router,
    private activeRoute: ActivatedRoute,
    private apiService: ApiService,
    private notification: NotificationService,
    private breadcrumbService: BreadcrumbService
  ) { }

  ngOnInit(): void {
      this.addBreadCrums()

    this.activeRoute.paramMap.subscribe(params => {
      this.modelSlug = params.get('modelSlug') || '';
      this.getVariants();
    });
  }

  getVariants(): void {
    const data = { modelSlug: this.modelSlug };
    this.apiService.commonApi(Apiconfig.getVarientList.method, Apiconfig.getVarientList.url, data)
      .subscribe((res: any) => {
        if (res?.status && res.result?.length) {
          this.variants = res.result;
          this.modelName = this.variants[0].modelName;
          this.modelImage = this.s3url + this.variants[0].modelImage;
          // this.selectedVariantSlug = this.variants[0].variantSlug;
          // this.selectvariant = this.variants[0]
        }
      });
  }

  selectVariant(variant: any) {
    this.selectvariant = variant
    this.selectedVariantSlug = variant.variantSlug;
  }

  estimation() {
    if (!this.selectedVariantSlug) {
      this.notification.error('Please select a variant to continue.', 'Variant Required');
      return;
    }

    this.route.navigate(['/brands/summary'], {
      queryParams: { variant: this.selectedVariantSlug, model: this.modelSlug }
    });
  }

   addBreadCrums(){
     const snapshot = this.activeRoute.snapshot;

    this.breadcrumbService.addBreadcrumbFromRoute(snapshot);
  }

}
