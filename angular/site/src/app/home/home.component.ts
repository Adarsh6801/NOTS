import { Component, HostListener, inject, Inject, PLATFORM_ID } from '@angular/core';
import { CarouselModule } from 'ngx-bootstrap/carousel';
import { CdkAccordionModule } from '@angular/cdk/accordion';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { UserService } from '../core/services/user.service';
import { Apiconfig } from '../core/helpers/apiConfig';
import { environment } from '../../environments/environment';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { WorkingScreenComponent } from '../working-screen/working-screen.component';
import { BreadcrumbService } from '../core/services/breadcrumb.service';
import { RouteMeta } from '../core/models/meta.model';
import { MetaApplyService } from '../core/services/meta-apply.service';

@Component({
  standalone: true,
  imports: [CdkAccordionModule, CarouselModule, CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

  items = ['Where can I turn in old phones for cash?', 'How can I sell my old cell phone?', 'What do you do with my old phone?', 'Item 4', 'Item 5'];
  expandedIndex = 0;
  s3url: string = environment.s3url;
  gadgetsList: any[] = [];
  isBrowser: boolean = false;
  faqList: any;
  itemsPerSlide = 3;
  slideInterval = 2500
  searchKeyword: string = '';
  modelSearchResults: any[] = [];
  showSearchDropdown: boolean = false;
  searchTimeout: any;
  private metaApply = inject(MetaApplyService);

  constructor(
    private router: Router,
    private ApiService: ApiService,
    private userService: UserService,
    private route: ActivatedRoute,
    private breadcrumbService: BreadcrumbService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    this.isBrowser = isPlatformBrowser(this.platformId);

  }
  @HostListener('window:resize')
  onResize() {
    this.updateItemsPerSlide();
  }


  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.banner-but')) {
      this.showSearchDropdown = false;
    }
  }
  updateItemsPerSlide() {
    const width = window.innerWidth;
    this.itemsPerSlide = width < 768 ? 1 : 3;
  }
  ngOnInit() {
    const meta = this.route.snapshot.data?.['meta'] as RouteMeta | null;
    this.metaApply.apply(meta ?? null);

    if (this.isBrowser) {
      this.breadcrumbService.clear()
      this.updateItemsPerSlide();
    }
    this.getGadgets()
    this.getFaq()
  }

  workingScreenRoute() {
    this.router.navigate(['/working']);
  }

  brandRoute() {
    this.router.navigate(['/brands/brandslist'])
  }
  brandsRoute(slug: string) {
    this.router.navigate(['/brands/model/', slug])
  }


  gadgetsRoute() {
    this.router.navigate(['/gadgets'])
  }

  getFaq() {
    this.ApiService.commonApi(Apiconfig.getFAQList.method, Apiconfig.getFAQList.url, {})
      .subscribe((res: any) => {
        if (res && res.result) {

          this.faqList = res.result;
        }
      });
  }


  getGadgets() {
    const data = { skip: 0, limit: 6 };
    this.ApiService.commonApi(Apiconfig.getGadgetsList.method, Apiconfig.getGadgetsList.url, data)
      .subscribe((res: any) => {
        if (res && res.result) {
          this.gadgetsList = res.result;
        }
      });
  }

  modelSearch() {
    if (!this.searchKeyword.trim()) {
      this.modelSearchResults = [];
      this.showSearchDropdown = false;
      return;
    }

    clearTimeout(this.searchTimeout);

    // Debounce: Wait 300ms after typing stops
    this.searchTimeout = setTimeout(() => {
      const data = { search: this.searchKeyword.trim(), skip: 0, limit: 10 };
      this.ApiService.commonApi(Apiconfig.getModelSearch.method, Apiconfig.getModelSearch.url, data)
        .subscribe((res: any) => {
          if (res && res.result) {
            this.modelSearchResults = res.result;
            this.showSearchDropdown = true;
          } else {
            this.modelSearchResults = [];
            this.showSearchDropdown = false;
          }
        });
    }, 300);
  }


  navigateToModel(model: any) {
    this.showSearchDropdown = false;
    this.searchKeyword = '';
    const gadgetSlug = model?.gadgetData?.slug || '';
    const modelSlug = model?.modelSlug || '';
    const variantSlug = model?.seriesData?.seriesSlug || '';

    this.router.navigate(['/brands/variant', modelSlug], {
      // queryParams: { model: modelSlug, variant: variantSlug }
    });
  }

  navigateToBrands(gadgetSlug: string) {
    this.router.navigate(['/brands/brandslist', gadgetSlug], { state: { slug: gadgetSlug } });

  }

}

