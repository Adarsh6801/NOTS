import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { Resolve } from '@angular/router';
import { TransferState, makeStateKey } from '@angular/core';
import { UserService } from '../services/user.service';
import { isPlatformBrowser } from '@angular/common';

const USER_KEY = makeStateKey<any>('app_user');
const TEMP_USER_KEY = makeStateKey<any>('temp_user');

@Injectable({ providedIn: 'root' })
export class UserResolver implements Resolve<boolean> {
  constructor(
    private userService: UserService,
    private transferState: TransferState,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  resolve(): boolean {
    const user = this.userService.getUser();
    const tempUser = this.userService.getTempUser();

    if (!isPlatformBrowser(this.platformId)) {
      if (user) {
        this.transferState.set(USER_KEY, user);
      }

      if (tempUser) {
        this.transferState.set(TEMP_USER_KEY, tempUser);
      }
    }

    return true; // return value is not used; it's just to satisfy Resolve<boolean>
  }
}
