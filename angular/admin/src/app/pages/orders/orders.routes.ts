import { Routes } from "@angular/router";
import { OrdersComponent } from "./orders.component";
import { authGuard } from "src/app/service/auth.guard";
import { AssignRiderComponent } from "../assign-rider/assign-rider.component";


export const ordersRoutes: Routes = [
    {
        path: 'order-list/:status',
        component: OrdersComponent,
        data: {
            title: 'Orders List'
        },

    },
    {
        path: 'assign-riders/:id',
        component: AssignRiderComponent,
        data: {
            title: 'Assign Rider'
        },

    }
]