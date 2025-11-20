import { isPlatformBrowser, ViewportScroller } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [],
  templateUrl: './about-us.component.html',
  styleUrl: './about-us.component.scss'
})
export class AboutUsComponent {
  private readonly isBrowser: boolean = false;

  constructor(private router: Router, private viewportScroller: ViewportScroller) {
    const platformId = inject(PLATFORM_ID);
    this.isBrowser = isPlatformBrowser(platformId);

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        if (this.isBrowser) {

          this.viewportScroller.scrollToPosition([0, 0]);
        }
      }
    });

  }


}