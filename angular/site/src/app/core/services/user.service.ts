import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { TransferState, makeStateKey } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

const USER_KEY = makeStateKey<any>('app_user');
const TEMP_USER_KEY = makeStateKey<any>('temp_user');

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private userSubject = new BehaviorSubject<any>(null);
  public user$ = this.userSubject.asObservable();

  private tempUserSubject = new BehaviorSubject<any>(null);
  public tempUser$ = this.tempUserSubject.asObservable();

  private resetLocationSource = new Subject<void>();
  resetLocation$ = this.resetLocationSource.asObservable();

  private locationDropdownTriggerSource = new Subject<void>();
  locationDropdownTrigger$ = this.locationDropdownTriggerSource.asObservable();

  constructor(
    private transferState: TransferState,
    @Inject(PLATFORM_ID) private platformId: Object,
    private cookieService: CookieService
  ) {
    const user = this.loadUser();
    if (user) {
      this.userSubject.next(user);
    } else {
      this.loadTempUser();
    }
  }

  private loadUser(): any {

    if (this.transferState.hasKey(USER_KEY)) {
      const data = this.transferState.get(USER_KEY, null);
      this.transferState.remove(USER_KEY);
      return data;
    }

    if (isPlatformBrowser(this.platformId)) {
      const localData = localStorage.getItem('app_user');
      if (localData) return JSON.parse(localData);

      const cookieData = this.cookieService.get('app_user');
      if (cookieData) return JSON.parse(cookieData);
    }

    return null;
  }


  private loadTempUser(): void {
    // First try TransferState (for SSR hydration)
    if (this.transferState.hasKey(TEMP_USER_KEY)) {
      const tempUser = this.transferState.get(TEMP_USER_KEY, null);

      this.tempUserSubject.next(tempUser);
      this.transferState.remove(TEMP_USER_KEY);
      return;
    }

    // Fallback for browser after hydration
    if (isPlatformBrowser(this.platformId)) {
      const tempData = localStorage.getItem('temp_user');
      if (tempData) {
        this.tempUserSubject.next(JSON.parse(tempData));
      } else {
        const uuidUser = { _id: uuidv4() };
        this.setTempUser(uuidUser); // This also sets tempUserSubject
      }
    }
  }

  triggerResetLocation() {
    this.resetLocationSource.next();
  }


  setUser(user: any) {
    this.clearTempUser()

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('app_user', JSON.stringify(user));
      this.cookieService.set('app_user', JSON.stringify(user), { secure: true });
    }

    this.userSubject.next(user);
    this.transferState.set(USER_KEY, user);
  }

  setTempUser(tempUser: any) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('temp_user', JSON.stringify(tempUser));
      this.cookieService.set('temp_user', JSON.stringify(tempUser), { secure: true });

    }
    this.tempUserSubject.next(tempUser);
    this.transferState.set(TEMP_USER_KEY, tempUser);
  }

  getUser(): any {
    return this.userSubject.value;
  }

  getTempUser(): any {
    return this.tempUserSubject.value;
  }

  clearUser() {
    if (isPlatformBrowser(this.platformId)) {
      this.cookieService.delete('app_user', '/');
      this.cookieService.delete('jwt_token', '/');
      localStorage.removeItem('app_user');
      localStorage.removeItem('jwt_token');
    }

    this.userSubject.next(null);
    this.transferState.remove(USER_KEY);
  }
  clearTempUser() {
    if (isPlatformBrowser(this.platformId)) {
      this.cookieService.delete('temp_user');
      localStorage.removeItem('temp_user');
    }

    this.tempUserSubject.next(null);
    this.transferState.remove(TEMP_USER_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.userSubject.value;
  }

  triggerLocationDropdown() {
    this.locationDropdownTriggerSource.next();
  }
}
