import { Injectable, afterRender, AfterRenderRef } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class HydrationService {
  hydrated = false;

  constructor() {
    // keep a ref so we can destroy the callback after it runs once
    let ref: AfterRenderRef | undefined;

    ref = afterRender({
      // use the read phase for DOM reads (safer)
      read: () => {
        this.hydrated = true;
        // unregister so this only runs once
        ref?.destroy();
      }
    });
  }
}
