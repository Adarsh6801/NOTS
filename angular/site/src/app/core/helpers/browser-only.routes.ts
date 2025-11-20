import { Routes } from '@angular/router';
import { BrandlistComponent } from '../../brand/brandlist/brandlist.component';
import { BrandListResolver } from '../resolvers/brand-list.resolver';
import { ModelComponent } from '../../brand/model/model.component';
import { VariantComponent } from '../../brand/variant/variant.component';


export const browserOnlyBrandRoutes: Routes = [
  {
    path: 'brandslist/:slug',
    component: BrandlistComponent,
    resolve: { brandList: BrandListResolver },
    data: { breadcrumb: 'Brand' },
  },
  {
    path: 'model/:gadgetSlug/:brandSlug',
    component: ModelComponent,
    data: { breadcrumb: 'Model' },
  },
  {
    path: 'model/:brandSlug',
    component: ModelComponent,
    data: { breadcrumb: 'Model' },
  },
  {
    path: 'variant/:modelSlug',
    component: VariantComponent,
    data: { breadcrumb: 'Variant' },
  },
];
