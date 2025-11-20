import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';
import { InfiniteScrollDirective } from '../../core/directives/infinite-scroll.directive';

@Component({
  selector: 'app-model',
  standalone: true,
  imports: [CommonModule, FormsModule, InfiniteScrollDirective],
  templateUrl: './model.component.html',
  styleUrls: ['./model.component.scss']
})
export class ModelComponent implements OnInit {
  brandSlug: string = '';
  gadgetSlug: string = '';
  s3url: string = environment.s3url;

  modelList: any[] = [];
  seriesList: any[] = [];
  brandList: any[] = [];

  selectedSeries: string = '';
  selectedBrandSlug: string = '';
  searchTerm: string = '';

  brandImage: string = '';
  brandName: string = '';
  showBrandDropdown: boolean = false;
  selectedBrand: any = null;

  skip: number = 0;
  limit: number = 10;
  hasMore: boolean = true;
  loading: boolean = false;

  constructor(
    private router: Router,
    private activeRoute: ActivatedRoute,
    private apiService: ApiService,
    private breadcrumbService: BreadcrumbService
  ) {}

  ngOnInit(): void {
    this.addBreadCrums();

    this.activeRoute.paramMap.subscribe(params => {
      this.brandSlug = params.get('brandSlug') || '';
      this.gadgetSlug = params.get('gadgetSlug') || '';
      this.selectedBrandSlug = this.brandSlug;

      this.fetchBrandList();

      // Reset and fetch
      this.resetList();
      this.fetchModelData();
    });
  }

  private resetList(): void {
    this.skip = 0;
    this.modelList = [];
    this.hasMore = true;
  }

  fetchModelData(): void {
    if (this.loading || !this.hasMore) return;

    this.loading = true;

    const payload: any = {
      gadgetSlug: this.gadgetSlug,
      brandSlug: this.selectedBrandSlug,
      skip: this.skip,
      limit: this.limit,
      search: this.searchTerm || ''
    };

    if (this.selectedSeries && this.selectedSeries !== 'All') {
      payload.seriesName = this.selectedSeries;
    }

    this.apiService.commonApi(Apiconfig.getSereiesList.method, Apiconfig.getSereiesList.url, payload)
      .subscribe((res: any) => {
        const newModels = res.result || [];

        if (newModels.length < this.limit) {
          this.hasMore = false;
        }

        this.modelList = [...this.modelList, ...newModels];

        if (this.skip === 0 && this.modelList.length) {
          this.brandImage = this.modelList[0].brandData?.brandImage;
          this.brandName = this.modelList[0].brandData?.brandName;
        }

        this.seriesList = res.series || [];
        this.skip += this.limit;
        this.loading = false;
      });
  }


   fetchModelScroll(): void {
    if (this.loading || !this.hasMore) return;

    this.loading = true;

    const payload: any = {
      gadgetSlug: this.gadgetSlug,
      brandSlug: this.selectedBrandSlug,
      skip: this.skip,
      limit: this.limit,
      search: this.searchTerm || ''
    };

    if (this.selectedSeries && this.selectedSeries !== 'All') {
      payload.seriesName = this.selectedSeries;
    }

    this.apiService.commonApi(Apiconfig.getSereiesList.method, Apiconfig.getSereiesList.url, payload)
      .subscribe((res: any) => {
        const newModels = res.result || [];

        if (newModels.length < this.limit) {
          this.hasMore = false;
        }

        this.modelList = [...this.modelList, ...newModels];

        if (this.skip === 0 && this.modelList.length) {
          this.brandImage = this.modelList[0].brandData?.brandImage;
          this.brandName = this.modelList[0].brandData?.brandName;
        }

        // this.seriesList = res.series || [];
        this.skip += this.limit;
        this.loading = false;
      });
  }

  fetchBrandList(): void {
    const payload = {
      slug: this.gadgetSlug,
      skip: 0,
      limit: 50,
      search: ''
    };

    this.apiService.commonApi(Apiconfig.getBrandList.method, Apiconfig.getBrandList.url, payload)
      .subscribe((res: any) => {
        this.brandList = res.result || [];
        this.selectedBrand = this.brandList.find(
          (brand: any) => brand.slug === this.selectedBrandSlug
        );
      });
  }

  onBrandSelect(brand: any): void {
    this.selectedBrandSlug = brand.slug;
    this.selectedSeries = '';
    this.resetList();
    this.fetchModelData();
  }

  onSeriesChange(): void {
    this.searchTerm = '';
    this.resetList();
    this.fetchModelData();
  }

  onSearchChange(): void {
    this.resetList();
    this.fetchModelData();
  }

  clickModel(model: any): void {
    this.router.navigate(['brands/variant', model.modelSlug]);
  }

  toggleBrandDropdown() {
    this.showBrandDropdown = !this.showBrandDropdown;
  }

  selectBrand(brand: any): void {
    this.selectedBrandSlug = brand.slug;
    this.selectedBrand = brand;
    this.showBrandDropdown = false;

    // Navigate so URL updates and triggers paramMap subscription
    this.router.navigate(
      ['/brands/model', this.gadgetSlug, this.selectedBrandSlug],
      { replaceUrl: true }
    );
  }

  addBreadCrums() {
    const snapshot = this.activeRoute.snapshot;
    this.breadcrumbService.addBreadcrumbFromRoute(snapshot);
  }
}
