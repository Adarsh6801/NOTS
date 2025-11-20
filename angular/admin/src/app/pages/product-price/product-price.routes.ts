import { Routes } from "@angular/router";
import { ProductPriceListComponent } from "./product-price-list/product-price-list.component";
import { ProductThresholdComponent } from "./product-threshold/product-threshold.component";


export const productPriceRoutes: Routes = [
    {
        path: 'product-price-list',
        component: ProductPriceListComponent,
        data: {
            title: 'Product Price List'
        },

    },
    {
        path: 'product-threshold',
        component: ProductThresholdComponent,
        data: {
            title: 'Product Threshold'
        },

    },
    // {
    //     path: 'assign-riders/:id',
    //     component: AssignRiderComponent,
    //     data: {
    //         title: 'Assign Rider'
    //     },

    // }
]