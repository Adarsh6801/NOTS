import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.scss'
})
export class PrivacyPolicyComponent {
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
