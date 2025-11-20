import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { MetaDataService } from '../services/meta-data.service';
import { RouteMeta } from '../models/meta.model';

@Injectable({ providedIn: 'root' })
export class MetaResolver implements Resolve<RouteMeta | null> {
  private metaData = inject(MetaDataService);

  async resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<RouteMeta | null> {
    // state.url is the full path including params
    const meta = await this.metaData.findByPath(state.url);
    return meta ?? null;
  }
}