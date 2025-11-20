export interface RouteMeta {
  routePattern: string;            // e.g., "/brands/brandslist/phone"
  focusKeyword?: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords?: string;
  altText?: string;
  robots?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: string;            // e.g., "summary_large_image"
}