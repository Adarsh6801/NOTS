import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { SeeAllGadgetsComponent } from './see-all-gadgets/see-all-gadgets.component';
import { CartComponent } from './cart/cart.component';
import { MyProfileComponent } from './my-profile/my-profile.component';
import { MyordersComponent } from './my-profile/myorders/myorders.component';
import { ManageaddressComponent } from './my-profile/manageaddress/manageaddress.component';
import { MyAccountComponent } from './my-profile/my-account/my-account.component';
import { BrandComponent } from './brand/brand.component';
import { ModelComponent } from './brand/model/model.component';
import { VariantComponent } from './brand/variant/variant.component';
import { EvaluationComponent } from './brand/evaluation/evaluation.component';
import { BrandlistComponent } from './brand/brandlist/brandlist.component';
import { EstimatePriceComponent } from './brand/estimate-price/estimate-price.component';
import { EvaluatedSumamryComponent } from './brand/evaluated-sumamry/evaluated-sumamry.component';
import { BookPickupComponent } from './book-pickup/book-pickup.component';
import { BookingsuccessComponent } from './bookingsuccess/bookingsuccess.component';
import { LoginComponent } from './login/login.component';

import { AuthGuard } from './core/guards/auth.guard';
import { AuthTokenGuard } from './core/guards/auth-token.guard';
import { WorkingScreenComponent } from './working-screen/working-screen.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { TermsConditionsComponent } from './terms-conditions/terms-conditions.component';
import { BookingPartnerComponent } from './booking-partner/booking-partner.component';
import { UserResolver } from './core/resolvers/user.resolver';
import { AboutUsComponent } from './about-us/about-us/about-us.component';
import { FaqComponent } from './faq/faq/faq.component';
import { BookingRiderComponent } from './booking-rider/booking-rider/booking-rider.component';
import { NotFoundComponent } from './404/not-foundnd/not-found.component';
import { BrandListResolver } from './core/resolvers/brand-list.resolver';
import { HeaderDataResolver } from './core/resolvers/header-data.resolver';
import { BackNavigationGuard } from './core/guards/back-navigation.guard';
import { browserOnlyBrandRoutes } from './core/helpers/browser-only.routes';
import { MetaResolver } from './core/resolvers/meta.resolver';




export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    resolve: { meta: MetaResolver },

    data: { breadcrumb: 'Home' }
  },
  {
    path: 'gadgets',
    component: SeeAllGadgetsComponent,
    resolve: { meta: MetaResolver },

    data: { breadcrumb: 'Gadgets' }

  },
  {
    path: 'brands',
    component: BrandComponent,
    children: [
      {
        path: 'brandslist',
        component: BrandlistComponent,
        resolve: {
          // headerData: HeaderDataResolver,
          meta: MetaResolver,
          brandList: BrandListResolver,

        },
        data: { breadcrumb: 'Brand' },
      },
      {
        path: 'brandslist/:slug',
        component: BrandlistComponent,
        resolve: {
          // headerData: HeaderDataResolver,
          meta: MetaResolver,
          brandList: BrandListResolver

        },
        data: { breadcrumb: 'Brand' },
      },
      {
        path: 'model/:gadgetSlug/:brandSlug',
        component: ModelComponent,
        resolve: { meta: MetaResolver },
        data: { breadcrumb: 'Model' },
      },
      {
        path: 'model/:brandSlug',
        component: ModelComponent,
        resolve: { meta: MetaResolver },
        data: { breadcrumb: 'Model' },
      },
      {
        path: 'variant/:modelSlug',
        component: VariantComponent,
        resolve: { meta: MetaResolver },
        data: { breadcrumb: 'Variant' },
      },
      {
        path: 'estimation',
        component: EstimatePriceComponent,
        // resolve: { headerData: HeaderDataResolver },

        data: { breadcrumb: 'Evaluation' },

      },
      {
        path: 'evaluation',
        component: EvaluationComponent,
        // resolve: { headerData: HeaderDataResolver },

        data: { breadcrumb: 'Evaluation' },

      },
      {
        path: 'summary',
        component: EvaluatedSumamryComponent,
        // resolve: { headerData: HeaderDataResolver },

        data: { breadcrumb: 'Estimated Price' },

      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'brandslist'
      }
    ]
  },
  {
    path: 'cart',
    component: CartComponent,
    // resolve: { headerData: HeaderDataResolver },

    canActivate: [AuthTokenGuard]
  },
  {
    path: 'working',
    component: WorkingScreenComponent,
    // resolve: { headerData: HeaderDataResolver },

  },
  {
    path: 'privacy_policy',
    component: PrivacyPolicyComponent,
    // resolve: { headerData: HeaderDataResolver },

  },
  {
    path: 'about-us',
    component: AboutUsComponent,
    // resolve: { headerData: HeaderDataResolver },

  },
  {
    path: 'faq',
    component: FaqComponent,
    // resolve: { headerData: HeaderDataResolver },

  },
  {
    path: 'terms_condition',
    component: TermsConditionsComponent,
    // resolve: { headerData: HeaderDataResolver },

  },

  {
    path: 'login',
    component: LoginComponent,
    // resolve: { headerData: HeaderDataResolver },

    canActivate: [AuthGuard]
  },
  {
    path: 'profile',
    component: MyProfileComponent,
    // resolve: { headerData: HeaderDataResolver },

    canActivate: [AuthTokenGuard],
    children: [
      {
        path: 'myAccount',
        component: MyAccountComponent,
        // resolve: { headerData: HeaderDataResolver },

      },
      {
        path: 'myOrders',
        component: MyordersComponent,
        // resolve: { headerData: HeaderDataResolver },

      },
      {
        path: 'manageAdress',
        component: ManageaddressComponent,
        // resolve: { headerData: HeaderDataResolver },

      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'myAccount'
      }
    ]
  },
  {
    path: 'pickup',
    component: BookPickupComponent,
    // resolve: { headerData: HeaderDataResolver },

    canActivate: [AuthTokenGuard , BackNavigationGuard]
  },
  {
    path: 'become-a-partner',
    component: BookingPartnerComponent,
    // resolve: { headerData: HeaderDataResolver },


  },
  {
    path: 'become-a-rider',
    component: BookingRiderComponent,
    // resolve: { headerData: HeaderDataResolver },


  },
  {
    path: 'success',
    component: BookingsuccessComponent,

    // resolve: { headerData: HeaderDataResolver },

    canActivate: [AuthTokenGuard]
  },
  {
    path: '**', component: NotFoundComponent,
    // resolve: { headerData: HeaderDataResolver },

  },
];
