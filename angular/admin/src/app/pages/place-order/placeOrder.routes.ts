import { Routes } from "@angular/router";
import { authGuard } from "src/app/service/auth.guard";
import { PlaceOrderComponent } from "./place-order.component";


export const placeOrderRoutes: Routes = [
    {
        path: 'place-order/:id',
        component: PlaceOrderComponent,
        data: {
            title: 'Place Order'
        },

    },

]