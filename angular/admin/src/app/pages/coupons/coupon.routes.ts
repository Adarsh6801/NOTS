import { Routes } from '@angular/router';

export const couponRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/list.component').then(m => m.ListComponent),
    data: { title: 'List' }
  },
  {
    path: 'coupon-list',
    loadComponent: () => import('./list/list.component').then(m => m.ListComponent),
    data: { title: 'List' }
  },
  {
    path: 'add',
    loadComponent: () => import('./add/add.component').then(m => m.AddComponent),
    data: { title: 'Add' }
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./add/add.component').then(m => m.AddComponent),
    data: { title: 'Edit' }
  },
  {
    path: 'view',
    loadComponent: () => import('./add/add.component').then(m => m.AddComponent),
    data: { title: 'Edit' }
  }
];

export default couponRoutes; // <-- this is important
