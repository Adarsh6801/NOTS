import { Routes } from '@angular/router';

export const profileRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./profile-edit/profile-edit.component').then(m => m.ProfileEditComponent),
    data: { title: 'Profile' }
  },
];

export default profileRoutes; // <-- this is important
