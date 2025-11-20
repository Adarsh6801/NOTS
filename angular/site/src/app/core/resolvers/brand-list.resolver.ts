import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { TransferState, makeStateKey } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BrandListResolver implements Resolve<any[]> {
  constructor(
    private api: ApiService,
    private transferState: TransferState,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async resolve(route: ActivatedRouteSnapshot): Promise<any[]> {
    const slug = route.paramMap.get('slug') || '';
    const STATE_KEY = makeStateKey<any[]>(`brand_list_${slug}`);
        
    if (this.transferState.hasKey(STATE_KEY)) {
      const data = this.transferState.get(STATE_KEY, []);      
      this.transferState.remove(STATE_KEY);
      return data;
    }

    const payload = { slug, skip: 0, limit: 50, search: '' };

    try {

        const res = await firstValueFrom(
        this.api.commonApi<any>(Apiconfig.getBrandList.method, Apiconfig.getBrandList.url, payload)
      );

      

      const brandList = res?.result || [];

      if (isPlatformServer(this.platformId)) {
        this.transferState.set(STATE_KEY, brandList);
      }

      return brandList;
    } catch (error) {
      console.error('BrandListResolver error:', error);
      return [];
    }
  }
}
