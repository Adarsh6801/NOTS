import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import { BreadCrumbsComponent } from "../Layout/bread-crumbs/bread-crumbs.component";
import { CommonModule, isPlatformBrowser, ViewportScroller } from '@angular/common';
@Component({
  selector: 'app-brand',
  standalone: true,
  imports: [RouterOutlet, BreadCrumbsComponent,CommonModule],
  templateUrl: './brand.component.html',
  styleUrl: './brand.component.scss'
})
export class BrandComponent {
  public isBrowser: boolean = false;

  constructor(
    private router: Router,
    private viewportScroller: ViewportScroller,
   @Inject(PLATFORM_ID) private platformId: Object,

  ) {
  this.isBrowser = isPlatformBrowser(this.platformId);

  }

  ngOnInit() {

  }

  brandRoute() {
    this.router.navigate(['/brands/model'])
  }

  scrollToTop(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

}
