import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { environment } from '../../../environments/environment';
import { Subject, takeUntil } from 'rxjs'; // Import Subject and takeUntil for proper subscription management
import { UserService } from '../../core/services/user.service';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';
import { MetaApplyService } from '../../core/services/meta-apply.service';
import { RouteMeta } from '../../core/models/meta.model';

@Component({
  selector: 'app-brandlist',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './brandlist.component.html',
  styleUrl: './brandlist.component.scss',
})
export class BrandlistComponent implements OnInit {
  // Converted to signals
  brandList = signal<any[]>([]);
  filteredBrands = signal<any[]>([]);
  slug = signal<string>('');
  searchTerm = signal<string>(''); // searchTerm is now a signal
  s3url: string = environment.s3url;
  user: any = {};
  userId: string = '';
  tempUser: any = {};
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private destroy$ = new Subject<void>(); // Subject to manage subscriptions
 private metaApply = inject(MetaApplyService);
  constructor(
    private userService: UserService,
    private router: Router,
    private route: ActivatedRoute,
    private ApiService: ApiService,
    private breadcrumbService: BreadcrumbService
  ) { }

 ngOnInit(): void {
  //  this.userService.user$.subscribe((user) => {
  //   this.user = user;
  //   this.userId = user?._id || '';
  //   if (!user) this.tempUser = this.userService.getTempUser();
  // });

   const meta = this.route.snapshot.data?.['meta'] as RouteMeta | null;
    this.metaApply.apply(meta ?? null);
  const snapshot = this.route.snapshot;

  this.breadcrumbService.addBreadcrumbFromRoute(snapshot);

  const initialSlug = snapshot.paramMap.get('slug') || '';
  
  this.slug.set(initialSlug);

  const resolvedBrands = snapshot.data['brandList'] || [];
  // console.log(resolvedBrands,"resolvedBrands");
  
  this.brandList.set(resolvedBrands);
  this.filteredBrands.set([...resolvedBrands]);

  if (this.isBrowser) {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const newSlug = params.get('slug') || '';
      if (newSlug !== this.slug()) {
        this.slug.set(newSlug);
        // this.fetchBrandList(); // 🔁 REMOVE this
      }
    });
  }

 
}



  // Ensure to unsubscribe to prevent memory leaks
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetchBrandList(): void {
    try {

      const currentSlug = this.slug() || '';
      const term = this.searchTerm()?.trim().toLowerCase(); // Use current search term
      const payload = { slug: currentSlug, skip: 0, limit: 50, search: term };

      this.ApiService.commonApi(Apiconfig.getBrandList.method, Apiconfig.getBrandList.url, payload)
        .pipe(takeUntil(this.destroy$)) // Unsubscribe when component is destroyed
        .subscribe({
          next: (res: any) => {
            try {

              const result = Array.isArray(res.result) ? res.result : [];
              this.brandList.set(result);
              this.filteredBrands.set([...result]);

            } catch (innerErr) {
              console.error('Error processing brand list response:', innerErr);
              this.brandList.set([]);
              this.filteredBrands.set([]);
            }
          },
          error: (err) => {
            console.error('Error fetching brand list (API failure):', err);
            this.brandList.set([]);
            this.filteredBrands.set([]);
          },
        });
    } catch (outerErr) {
      console.error('Unexpected error in fetchBrandList():', outerErr);
      this.brandList.set([]);
      this.filteredBrands.set([]);
    }
  }


  onSearchChange(): void {
    // When search term changes, simply re-fetch the list with the new term
    this.fetchBrandList();
  }

  goToModelPage(brandSlug: string): void {
    const currentSlug = this.slug() || '';
    this.router.navigate([`/brands/model/${currentSlug}/${brandSlug}`]);
  }

  trackByBrandSlug(index: number, brand: any): string {
    return brand?.slug; // Assuming slug is unique for each brand
  }
}
