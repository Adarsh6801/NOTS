import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-terms-conditions',
  standalone: true,
  imports: [],
  templateUrl: './terms-conditions.component.html',
  styleUrl: './terms-conditions.component.scss'
})
export class TermsConditionsComponent {
  private readonly isBrowser: boolean = false;
 constructor(private router:Router){
    const platformId = inject(PLATFORM_ID);
    this.isBrowser = isPlatformBrowser(platformId);
    
    this.router.events.subscribe(event => {
    if (event instanceof NavigationEnd) {
      if(this.isBrowser){

        window.scrollTo(0, 0);
      }

    }
  });

  }
}
