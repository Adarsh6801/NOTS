import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, filter } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

export interface Breadcrumb {
  label: string;
  url: string;
  queryParams?: any;
  extras?: any;
  stateData?: any;
}


const LS_KEY = 'custom-breadcrumbs';

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private isBrowser: boolean = false;
  private breadcrumbsSubject = new BehaviorSubject<Breadcrumb[]>([]);
  breadcrumbs$ = this.breadcrumbsSubject.asObservable();

  constructor(private router: Router) {
    const platformId = inject(PLATFORM_ID);
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      // Subscribe only in browser
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe(() => {
        const stored = localStorage.getItem(LS_KEY);
        const list: Breadcrumb[] = stored ? JSON.parse(stored) : [];
        this.breadcrumbsSubject.next(list);
      });
    }
  }

  /**
   * Add breadcrumb manually
   */
  addBreadcrumb(label: string, url: string, stateData?: any) {
    if (!this.isBrowser) return;
   
    const current = this.breadcrumbsSubject.value;
 
    const existingIndex = current.findIndex(bc => bc.url === url);
    const updated = existingIndex !== -1
      ? current.slice(0, existingIndex + 1)
      : [...current, { label, url, stateData }];

    this.breadcrumbsSubject.next(updated);
    localStorage.setItem(LS_KEY, JSON.stringify(updated));
  }

  /**
   * Clear breadcrumbs
   */
  clear() {
    if (!this.isBrowser) return;

    this.breadcrumbsSubject.next([]);
    localStorage.removeItem(LS_KEY);
  }

  /**
   * Add breadcrumb from a route snapshot
   */
 addBreadcrumbFromRoute(snapshot: ActivatedRouteSnapshot) {
  if (!this.isBrowser) return;

  const label = snapshot.data?.['breadcrumb'];
  const url = this.router.url.split('?')[0]; 
  const queryParams = this.collectQueryParams(snapshot);
  const extras = this.collectRouteData(snapshot);

  if (label) {
    this.addBreadcrumb(label, url, { queryParams, extras });
  }
}


private collectQueryParams(snapshot: ActivatedRouteSnapshot): any {
  let params: any = {};
  let current: ActivatedRouteSnapshot | null = snapshot;
  while (current) {
    params = { ...params, ...current.queryParams };
    current = current.firstChild!;
  }
  return params;
}

private collectRouteData(snapshot: ActivatedRouteSnapshot): any {
  let data: any = {};
  let current: ActivatedRouteSnapshot | null = snapshot;
  while (current) {
    data = { ...data, ...current.data };
    current = current.firstChild!;
  }
  return data;
}

}
