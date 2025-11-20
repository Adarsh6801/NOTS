import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { provideServerRendering } from '@angular/platform-server';

bootstrapApplication(AppComponent, {
  ...appConfig,
  providers: [
     provideClientHydration(),
  //   //  provideServerRendering(),
    ...appConfig.providers || []
  ]
}).catch((err:any) => console.error(err));

  