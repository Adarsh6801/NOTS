import {
  Component, EventEmitter, inject, OnDestroy, OnInit,
  Output, ViewChild, PLATFORM_ID,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, NavigationEnd, Event as NavigationEvent, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { environment } from '../../../environments/environment';
import { SidebarOffcanvasComponent } from '../sidebar-offcanvas/sidebar-offcanvas/sidebar-offcanvas.component';
import { LogoutPopupComponent } from "../logout-popup/logout-popup/logout-popup.component";
import { UserService } from '../../core/services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { filter, Subscription } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

// const tempUserId = uuidv4();

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, SidebarOffcanvasComponent, LogoutPopupComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit, OnDestroy {
  showLogout = false;

  @ViewChild('sidebar') sidebar!: SidebarOffcanvasComponent;

  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private apiService = inject(ApiService);
  private notification = inject(NotificationService);
  private platformId = inject(PLATFORM_ID);
  public isBrowser = isPlatformBrowser(this.platformId);

  user: any = null;
  tempUser: any = null;

  citylist: any[] = [];
  pincodeList: any[] = [];

  selectedCity: any = null;
  selectedPincode: any = null;

  searchPincode: string = '';
  logoUrl: string = 'assets/images/logo_white.webp';
  textColor: boolean = true;

  isDropdownOpen: boolean = false;
  deviceDropdown: boolean = false;
  moreDropdown: boolean = false;
  locationDropdown: boolean = false;

  s3url: string = environment.s3url;
  private subscriptions = new Subscription();

  constructor(private cd: ChangeDetectorRef) {


  }

  ngOnInit(): void {
    this.getCity();

    if (this.isBrowser) {

      document.addEventListener('click', this.handleClickOutside);

    }

    this.subscriptions.add(
      this.userService.user$.subscribe(user => this.user = user)
    );

    this.subscriptions.add(
      this.userService.tempUser$.subscribe(temp => this.tempUser = temp)
    );
    this.subscriptions.add(
      this.userService.locationDropdownTrigger$.subscribe(() => {

        console.log("droppopppp");
        setTimeout(() => {
          this.toggleLocationDropdown();
          this.cd.detectChanges();
        }, 400);
      })
    );



    this.subscriptions.add(
      this.router.events.pipe(
        filter((event: NavigationEvent): event is NavigationEnd => event instanceof NavigationEnd)
      ).subscribe((event: NavigationEnd) => {
        const currentUrl = event.urlAfterRedirects || event.url;
        this.logoUrl = currentUrl === '/' ? 'assets/images/logo_white.webp' : 'assets/images/logo_black.webp';
        this.textColor = currentUrl === '/';
        this.closeAllDropdowns();
      })
    );

    this.subscriptions.add(
      this.userService.resetLocation$.subscribe(() => this.clearLocation())
    );


  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.isBrowser) {
      document.removeEventListener('click', this.handleClickOutside);
    }
  }

  handleClickOutside = (event: MouseEvent) => {
    const headerElement = document.querySelector('header');
    if (headerElement && !headerElement.contains(event.target as Node)) {
      this.closeAllDropdowns();
    }
  };

  closeAllDropdowns(skip: 'user' | 'device' | 'more' | 'location' | null = null) {
    if (skip !== 'user') this.isDropdownOpen = false;
    if (skip !== 'device') this.deviceDropdown = false;
    if (skip !== 'more') this.moreDropdown = false;
    if (skip !== 'location') this.locationDropdown = false;
  }

  clearLocation() {
    this.selectedCity = null;
    this.selectedPincode = null;
    this.searchPincode = '';
    this.pincodeList = [];
  }

  getCity(): void {
    const data = { skip: 0, limit: 50 };
    this.apiService.commonApi(Apiconfig.getCityList.method, Apiconfig.getCityList.url, data)
      .subscribe((res: any) => {
        this.citylist = res.result;

        const user = this.userService.getUser();
        const temp = this.userService.getTempUser();
        if (user || temp) {
          const matched = res.result.find((c: any) => c._id === (user?.stateId || temp?.stateId));
          if (matched) {
            this.selectedCity = matched;

            this.getPincode(matched._id, user?.pincodeId || temp?.pincodeId);

          }
        }

      });
  }

  getPincode(stateId: string, autoSelectPincodeId?: string) {
    const data = { stateId };
    this.apiService.commonApi(Apiconfig.getPincode.method, Apiconfig.getPincode.url, data)
      .subscribe((res: any) => {

        this.pincodeList = res.result || [];
        if (autoSelectPincodeId) {
          const match = this.pincodeList.find((p: any) => p._id === autoSelectPincodeId);

          if (match) this.selectedPincode = match;

        }
      });
  }

  updateLocation() {
    const city = this.selectedCity;
    const pincode = this.selectedPincode;
    if (!city || !pincode) return;

    if (this.userService.isLoggedIn()) {
      const currentUser = this.userService.getUser();
      const payload = {
        userId: currentUser._id,
        pincode: pincode.code,
        pincodeId: pincode._id,
        stateId: city._id,
        state: city.name,
        pinCodeName: pincode.name,
      };
      this.apiService.commonApi(Apiconfig.updateUserLocation.method, Apiconfig.updateUserLocation.url, payload)
        .subscribe((res: any) => {
          if (res?.status) {
            this.userService.setUser(res.userdata.result || res.userdata);
          }
        });
    } else {
      const tempUser = this.userService.getTempUser();
      const updatedTempUser = {
        ...tempUser,
        pincode: pincode.code,
        pincodeId: pincode._id,
        stateId: city._id,
        state: city.name,
        pinCodeName: pincode.name,
      };
      this.userService.setTempUser(updatedTempUser);
    }
  }

  toggleDropdown() {
    this.closeAllDropdowns('user');
    this.isDropdownOpen = !this.isDropdownOpen;
  }
  hideDropdown() {
    setTimeout(() => this.isDropdownOpen = false, 150);
  }

  toggleDeviceDropdown() {
    this.closeAllDropdowns('device');
    this.deviceDropdown = !this.deviceDropdown;
  }
  hideDeviceDropdown() {
    setTimeout(() => this.deviceDropdown = false, 150);
  }

  toggleMoreDropdown() {
    this.closeAllDropdowns('more');
    this.moreDropdown = !this.moreDropdown;
  }
  hideMoreDropdown() {
    setTimeout(() => this.moreDropdown = false, 150);
  }

  toggleLocationDropdown() {
    this.closeAllDropdowns('location');
    this.locationDropdown = !this.locationDropdown;
  }
  hideLocationDropdown() {
    setTimeout(() => this.locationDropdown = false, 150);
  }

  logout() {
    this.userService.clearUser();
    this.showLogout = false;
    this.clearLocation();
    this.notification.success('Logged Out Successfully');
    this.router.navigate(['/']);
  }

  navigate(path: string) {
    this.closeAllDropdowns();
    this.router.navigate([path]);
  }

  onPincodeSearch(event: Event) {
    this.searchPincode = (event.target as HTMLInputElement).value;
  }

  selectCity(city: any) {
    this.selectedCity = city;
    this.selectedPincode = null;
    this.getPincode(city._id);
  }

  selectPincode(pin: any) {
    this.selectedPincode = pin;
    this.searchPincode = '';
    this.hideLocationDropdown();
    this.updateLocation();
  }

  get username(): string {
    const user = this.user;

    return user ? `${user.firstName} ${user.lastName || ''}` : '';
  }

  get locationText(): string {
    const city = this.selectedCity;
    const pincode = this.selectedPincode;

    if (!city || !pincode || !city.name || !pincode.name) return 'Select Location';
    return `${pincode.name}, ${city.name}`;
  }

  get filteredPincodes(): any[] {
    if (!this.searchPincode) return this.pincodeList;
    const keyword = this.searchPincode.toLowerCase().trim();
    return this.pincodeList.filter(p => {
      const code = (p?.code || '').toString().toLowerCase();
      const name = (p?.name || '').toString().toLowerCase();
      return code.includes(keyword) || name.includes(keyword);
    });
  }

  trackByCity(index: number, city: any): string {
    return city?._id;
  }

  trackByPincode(index: number, pin: any): string {
    return pin?._id;
  }

  openSidebar() {
    this.sidebar.open();
  }
  closeSidebar() {
    this.sidebar.close();
  }
}
