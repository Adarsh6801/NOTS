import { Routes } from '@angular/router';
import { title } from 'process';

export const administratorsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./administrator-list/administrator-list.component').then(m => m.AdministratorListComponent),
    data: { title: 'List' }
  },
  {
    path: 'add',
    loadComponent: () => import('./administrator-add/administrator-add.component').then(m => m.AdministratorAddComponent),
    data: { title: 'Add' }
  },
  {
    path: 'edit',
    loadComponent: () => import('./administrator-add/administrator-add.component').then(m => m.AdministratorAddComponent),
    data: { title: 'Edit' }
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./administrator-add/administrator-add.component').then(m => m.AdministratorAddComponent),
    data: { title: 'Edit' }
  },
  {
    path: 'add-subadmin',
    loadComponent: () => import('./add-sub-admin/add-sub-admin.component').then(c => c.AddSubAdminComponent),
    data: { title: 'Add Sub Admin' }
  },
  {
    path: 'edit-subadmin/:id',
    loadComponent: () => import('./add-sub-admin/add-sub-admin.component').then(c => c.AddSubAdminComponent),
    data: { title: 'Edit Sub Admin' }
  },
  {
    path: 'subadmin-list',
    loadComponent: () => import('./sub-admin-list/sub-admin-list.component').then(c => c.SubAdminListComponent),
    data: { title: 'Sub Admin List' }
  }
];

export default administratorsRoutes; // <-- this is important
