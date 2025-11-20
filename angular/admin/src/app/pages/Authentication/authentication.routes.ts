import { Routes } from "@angular/router";


export const authenticationRoutes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./login/login.component').then(c => c.LoginComponent),
        data: { title: 'login' }
    },
    // {
    //     path: 'add',
    //     loadComponent: () => import('./administrator-add/administrator-add.component').then(m => m.AdministratorAddComponent),
    //     data: { title: 'Add' }
    // }
]