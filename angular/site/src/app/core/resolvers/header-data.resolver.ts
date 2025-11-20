// src/app/shared/resolvers/header-data.resolver.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { Resolve } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { TransferState, makeStateKey } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { firstValueFrom } from 'rxjs';

const HEADER_DATA_KEY = makeStateKey<any>('header_data');

@Injectable({ providedIn: 'root' })
export class HeaderDataResolver implements Resolve<any> {
  constructor(
    private api: ApiService,
    private transferState: TransferState,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async resolve(): Promise<any> {
    if (this.transferState.hasKey(HEADER_DATA_KEY)) {
      const data = this.transferState.get(HEADER_DATA_KEY, null);
      this.transferState.remove(HEADER_DATA_KEY);
      return data;
    }

    try {
      const cityData = await firstValueFrom(
        this.api.commonApi<any>(Apiconfig.getCityList.method, Apiconfig.getCityList.url, { skip: 0, limit: 50 })
      );
     
      const citylist = cityData?.result || [];

      // Optionally preload pincode for matched city (for SSR completeness)
      let pincodeList = [];
      if (citylist.length > 0) {
        const defaultCityId = citylist[0]._id;
        const pincodeData = await firstValueFrom(
          this.api.commonApi<any>(Apiconfig.getPincode.method, Apiconfig.getPincode.url, { stateId: defaultCityId })
        );
        pincodeList = pincodeData?.result || [];
      }

      const resolvedData = { citylist, pincodeList };

      if (isPlatformServer(this.platformId)) {
        this.transferState.set(HEADER_DATA_KEY, resolvedData);
      }

      return resolvedData;
    } catch (error) {
      console.error('HeaderDataResolver error:', error);
      return { citylist: [], pincodeList: [] };
    }
  }
}
