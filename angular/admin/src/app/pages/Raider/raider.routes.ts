import { Routes } from "@angular/router";


export const riderRoutes: Routes = [
    {

        path: 'add-rider',
        loadComponent: () => import('./add-edit-rider/add-edit-rider.component').then(c => c.AddEditRiderComponent),
        data: { title: 'Add Rider' }

    },
    {

        path: 'edit-rider/:id',
        loadComponent: () => import('./add-edit-rider/add-edit-rider.component').then(c => c.AddEditRiderComponent),
        data: { title: 'Edit Rider' }

    },
    {

        path: 'rider-list',
        loadComponent: () => import('./rider-list/rider-list.component').then(c => c.RiderListComponent),
        data: { title: 'Rider List' }

    },
    {

        path: '',
        loadComponent: () => import('./rider-list/rider-list.component').then(c => c.RiderListComponent),
        data: { title: 'Rider List' }

    }
] 