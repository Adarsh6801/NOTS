import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core'; // Import signal
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { Apiconfig } from '../core/helpers/apiConfig';
import { environment } from '../../environments/environment';
@Component({
  selector: 'app-see-all-gadgets',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './see-all-gadgets.component.html',
  styleUrl: './see-all-gadgets.component.scss'
})
export class SeeAllGadgetsComponent implements OnInit {
  // Converted to signals
  gadgetsList = signal<any[]>([]);
  filteredGadgets = signal<any[]>([]);
  slug = signal<string>('');
  searchTerm = signal<string>(''); // searchTerm is now a signal
  s3url: string = environment.s3url;
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private ApiService: ApiService
  ) { }

  ngOnInit(): void {

    this.route?.paramMap?.subscribe(params => {
      this.slug.set(params.get('slug') || ''); // Update slug signal
      this.fetchGadgetList();
    });
  }

  fetchGadgetList(): void {
    // Access signal value with .value or .get() (though () is preferred for direct use)
    const currentSlug = this.slug() || ''
    const payload = { slug: currentSlug, skip: 0, limit: 50, search: '' };
    this.ApiService.commonApi(
      Apiconfig.getGadgetsList.method,
      Apiconfig.getGadgetsList.url,
      payload
    ).subscribe((res: any) => {
      this.gadgetsList.set(res.result); // Set brandList signal
      this.filteredGadgets.set([...res.result]); // Set filteredBrands signal
    });
  }

  // No longer needs an event argument because ngModel handles it
  // onSearchChange(): void {
  //   const term = this.searchTerm().trim().toLowerCase(); // Get current searchTerm signal value
  //    const currentSlug =  this.slug() || ''
  //   const payload = { slug: currentSlug, skip: 0, limit: 50, search: term };
  //   this.ApiService.commonApi(
  //     Apiconfig.getGadgetsList.method,
  //     Apiconfig.getGadgetsList.url,
  //     payload
  //   ).subscribe((res: any) => {
  //     this.gadgetsList.set(res.result); // Update brandList signal
  //     this.filteredGadgets.set([...res.result]); // Update filteredBrands signal
  //   });
  // }

  onSearchChange(): void {
    const term = this.searchTerm().trim().toLowerCase();
    const gadgets = this.gadgetsList();  // ✅ Get the actual array from the signal

    const filtered = gadgets.filter((gadget: any) =>
      gadget.gadgetName.toLowerCase().includes(term)
    );

    this.filteredGadgets.set(filtered);  // ✅ Set the filtered result back to the signal
  }



  navigateToBrands(gadgetSlug: string) {
    this.router.navigate(['/brands/brandslist', gadgetSlug]);
  }
}
