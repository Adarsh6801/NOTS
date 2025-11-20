import { Routes } from '@angular/router';

export const usersRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/list.component').then(m => m.ListComponent),
    data: { title: 'List' }
  },
  {
    path: 'add',
    loadComponent: () => import('./add/add.component').then(m => m.AddComponent),
    data: { title: 'Add' }
  },
  {
    path: 'edit',
    loadComponent: () => import('./add/add.component').then(m => m.AddComponent),
    data: { title: 'Edit' }
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./add/add.component').then(m => m.AddComponent),
    data: { title: 'Edit' }
  },
  {
    path: 'view',
    loadComponent: () => import('./view/view.component').then(m => m.ViewComponent),
    data: { title: 'View' }
  }
];

export default usersRoutes; // <-- this is important
