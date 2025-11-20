import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { RouteMeta } from '../models/meta.model';

@Injectable({ providedIn: 'root' })
export class MetaApplyService {
  private title = inject(Title);
  private meta = inject(Meta);

  apply(metaData: RouteMeta | null): void {
    if (!metaData) return;

    // Title
    this.title.setTitle(metaData.metaTitle);

    // Standard meta
    this.meta.updateTag({ name: 'description', content: metaData.metaDescription });
    if (metaData.metaKeywords) {
      this.meta.updateTag({ name: 'keywords', content: metaData.metaKeywords });
    }
    if (metaData.robots) {
      this.meta.updateTag({ name: 'robots', content: metaData.robots });
    }

    // Open Graph
    const ogTitle = metaData.ogTitle ?? metaData.metaTitle;
    const ogDesc = metaData.ogDescription ?? metaData.metaDescription;

    this.meta.updateTag({ property: 'og:title', content: ogTitle });
    this.meta.updateTag({ property: 'og:description', content: ogDesc });
    if (metaData.ogImage) {
      this.meta.updateTag({ property: 'og:image', content: metaData.ogImage });
    }

    // Twitter
    if (metaData.twitterCard) {
      this.meta.updateTag({ name: 'twitter:card', content: metaData.twitterCard });
    }
    this.meta.updateTag({ name: 'twitter:title', content: ogTitle });
    this.meta.updateTag({ name: 'twitter:description', content: ogDesc });

    // Canonical (optional)
    if (metaData.canonical) {
      let link: HTMLLinkElement | null = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', metaData.canonical);
    }
  }
}