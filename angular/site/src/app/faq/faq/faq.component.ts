import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CdkAccordion, CdkAccordionItem } from "@angular/cdk/accordion";
import { NavigationEnd, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { isPlatformBrowser } from '@angular/common';
import { Apiconfig } from '../../core/helpers/apiConfig';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CdkAccordion, CdkAccordionItem],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss'
})
export class FaqComponent implements OnInit {
  faqList: any;
    isBrowser:boolean = false;

constructor(
    private router: Router,
    private ApiService: ApiService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    this.isBrowser = isPlatformBrowser(this.platformId);

  }
  ngOnInit(): void {
  
      this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        if(this.isBrowser){
  
          window.scrollTo(0, 0);
        }
      }
    })
    
  this.getFaq()
  }

   getFaq() {
        this.ApiService.commonApi(Apiconfig.getFAQList.method, Apiconfig.getFAQList.url, {})
          .subscribe((res: any) => {
            if (res && res.result) {
  
              this.faqList = res.result;
            }
          });
      }
}
