import { CanMatchFn } from '@angular/router';
import { inject } from '@angular/core';
import { IsBrowserService } from './is-browser.service';

export const browserOnlyGuard: CanMatchFn = () => {
  const isBrowserService = inject(IsBrowserService);
  return isBrowserService.isBrowser();
};