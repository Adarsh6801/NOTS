import { Component, Inject, inject, makeStateKey, OnInit, PLATFORM_ID, TransferState } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from "./Layout/header/header.component";
import { FooterComponent } from "./Layout/footer/footer.component";
import { BreadCrumbsComponent } from './Layout/bread-crumbs/bread-crumbs.component';
import { Meta, Title } from '@angular/platform-browser';
import { CommonModule, DOCUMENT, isPlatformBrowser, ViewportScroller } from '@angular/common';
import { UserService } from './core/services/user.service';
import { MetaDataService } from './core/services/meta-data.service';
import { MetaApplyService } from './core/services/meta-apply.service';
import { filter } from 'rxjs';
import { RouteMeta } from './core/models/meta.model';
const USER_KEY = makeStateKey<any>('app_user');
const TEMP_USER_KEY = makeStateKey<any>('temp_user');


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, CommonModule,],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  headerLoaded: boolean = false;
  // public hideLayout = false;

  private meta = inject(Meta);
  private title = inject(Title);
  public isBrowser: boolean = false;
  private transferState = inject(TransferState);
  private userService = inject(UserService);
  private metaData = inject(MetaDataService);
  private route = inject(ActivatedRoute);

  private metaApply = inject(MetaApplyService);
  constructor(private router: Router,
    
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document,

    private viewportScroller: ViewportScroller
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }
  async ngOnInit() {
    // this.applyMetaForCurrentUrl();

    if (this.isBrowser) {
      const user = this.userService.getUser();
      const temp = this.userService.getTempUser();

      if (user) {
        this.transferState.set(USER_KEY, user);

      }
      if (temp) {
        this.transferState.set(TEMP_USER_KEY, temp);

      }




      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd) {
          const currentUrl = event.urlAfterRedirects;
          // this.updateLayoutVisibility(currentUrl);
          // this.scrollToTop();

          if (this.isBrowser) {
            this.setCanonicalTag(currentUrl);
            this.setRobotsTag(currentUrl);
          }
        }
      });

    } else {
      // this.scrollToTop()
    }
    // this.title.setTitle('Sell Used Phones, Laptops & More | Cashipe');
    // this.meta.updateTag({ name: 'description', content: 'Cashipe is India’s most trusted platform to sell used phones, laptops, tablets, and gadgets. Get instant quotes, free pickup, and cash on the spot.' });
    // this.meta.updateTag({ name: 'keywords', content: 'sell used phone, sell old phone, cash for gadgets, sell used laptop, Cashipe' });
    // this.meta.updateTag({ property: 'og:title', content: 'Sell Used Phones, Laptops & Gadgets Instantly | Cashipe' });
    // this.meta.updateTag({ property: 'og:description', content: 'Get instant quotes, free doorstep pickup, and instant payment for your old devices.' });
    // this.meta.updateTag({ property: 'og:url', content: 'https://www.cashipe.com/' });

    const defaultMeta = await this.metaData.getDefault();
    this.metaApply.apply(defaultMeta ?? null);

    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(async () => {
      const def = await this.metaData.getDefault();
      this.metaApply.apply(def ?? null);

      // Find deepest child route
      let r = this.route;
      while (r.firstChild) r = r.firstChild;
      const meta = r.snapshot.data?.['meta'] as RouteMeta | null;
      if (meta) {
        this.metaApply.apply(meta);
      }
    });
  }


  // updateLayoutVisibility(currentUrl: string): void {
  //   const hideRoutes = ['/become-a-partner', '/become-a-rider'];
  //   const isMobile = this.isBrowser && /Mobi|Android|iPhone/i.test(navigator.userAgent);

  //   this.hideLayout = isMobile && hideRoutes.includes(currentUrl.split('?')[0]);
  // }


  setCanonicalTag(url: string): void {
    const canonicalUrl = `https://www.cashipe.com${url.split('?')[0]}`;

    let link: HTMLLinkElement | null = this.document.querySelector("link[rel='canonical']");
    if (link) {
      link.setAttribute('href', canonicalUrl);
    } else {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('href', canonicalUrl);
      this.document.head.appendChild(link);
    }
  }

  //  private async applyMetaForCurrentUrl() {
  //   const urlPath = (this.router.url || '/').split('?')[0];
  //   const meta = await this.metaDataService.findByPath(urlPath);
  //   this.metaApply.apply(meta ?? null);
  // }

  setRobotsTag(url: string): void {
    const noIndexRoutes = ['/login', '/working']; // Add more if needed
    const path = url.split('?')[0];

    const hostname = this.document.location.hostname;
    const isProductionDomain = hostname === 'www.cashipe.com';

    const content = (isProductionDomain && !noIndexRoutes.includes(path)) ? 'index, follow' : 'noindex, nofollow';

    this.meta.updateTag({ name: 'robots', content });
  }



  scrollToTop(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  onHeaderReady() {
    this.headerLoaded = true;
  }


}