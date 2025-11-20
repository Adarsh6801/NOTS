import { Routes } from '@angular/router';

// dashboard
import { IndexComponent } from './index';
import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';
import { LoginComponent } from './Authentication/login/login.component';
import { authGuard } from './service/auth.guard';

import { Page404Component } from './pages/error/page404/page404.component';
import { Error500Component } from './pages/error/error500/error500.component';
import { Error503Component } from './pages/error/error503/error503.component';
import { loginGuard } from './service/login.guard';

export const routes: Routes = [

    {
        path: 'app',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
            // dashboard
            { path: '', component: IndexComponent, data: { title: 'Dashboard' } },
            {
                path: 'administrators',
                loadChildren: () => import('./pages/administrators/administrators.routes').then(r => r.administratorsRoutes),
                data: { title: 'Administrators' }
            },
            {
                path: 'rider',
                loadChildren: () => import('./pages/Raider/raider.routes').then(r => r.riderRoutes),
                data: { title: 'Riders' }
            },
            {
                path: 'users',
                loadChildren: () => import('./pages/users/users.routes').then(r => r.usersRoutes),
                data: { title: 'Users' }
            },
            {
                path: 'orders',
                loadChildren: () => import('./pages/orders/orders.routes').then(r => r.ordersRoutes),
                data: { title: 'Orders' }
            },
            {
                path: 'coupons',
                loadChildren: () => import('./pages/coupons/coupon.routes').then(r => r.couponRoutes),
                data: { title: 'Coupons' }
            },
            {
                path: 'profile',
                loadChildren: () => import('./pages/profile/profile.routes').then(r => r.profileRoutes),
                data: { title: 'Profile' }
            },
            {
                path: 'incomplete-order',
                loadChildren: () => import('./pages/incomplete-orders/incompleteorder.routes').then(r => r.incompleteordersRoute),
                data: { title: 'Incomplete Orders' }
            },
            {
                path: 'product-price',
                loadChildren: () => import('./pages/product-price/product-price.routes').then(r => r.productPriceRoutes),
                data: { title: 'Product Price' }
            },
            {
                path: 'product',
                loadChildren: () => import('./pages/products/products.routes').then(r => r.productRoutes),
                data: { title: 'Products' }
            },
            {
                path: 'place-order',
                loadChildren: () => import('./pages/place-order/placeOrder.routes').then(r => r.placeOrderRoutes),
                data: { title: 'Place Order' }
            },
            {
                path: 'forms',
                loadChildren: () => import('./pages/Forms/forms.routes').then(r => r.formRoutes),
                data: { title: 'Forms' }
            }
        ],
    },
    {
        path: 'login',
        component: LoginComponent,
        canActivate: [loginGuard],
        children: [

            {
                path: 'login',
                loadChildren: () => import('./Authentication/login/login.component').then(m => m.LoginComponent),
                data: { title: 'Login' }
            },
            // dashboard

        ],
    },
    { path: '', redirectTo: 'app', pathMatch: 'full' },
    // {
    //     path: '',
    //     component: AuthLayout,
    //     children: [],
    // },
    { path: '404', component: Page404Component, data: { title: 'Page Not Found' } },
    { path: '500', component: Error500Component, data: { title: 'Page Not Found' } },
    { path: '503', component: Error503Component, data: { title: 'Page Not Found' } },

    { path: '**', redirectTo: '/404', pathMatch: 'full' },


];
