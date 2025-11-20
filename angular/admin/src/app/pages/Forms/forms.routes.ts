import { Routes } from "@angular/router";


export const formRoutes: Routes = [

    {
        path: '',
        loadComponent: () => import('./become-partner/become-partner.component').then(m => m.BecomePartnerComponent),
        data: { title: 'Become Partner' }
    },
    {
        path: 'become-partner',
        loadComponent: () => import('./become-partner/become-partner.component').then(m => m.BecomePartnerComponent),
        data: { title: 'Become Partner' }
    },
    {
        path: 'become-rider',
        loadComponent: () => import('./become-rider/become-rider.component').then(m => m.BecomeRiderComponent),
        data: { title: 'Become Rider' }
    },

]
export default formRoutes;