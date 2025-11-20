import { Routes } from "@angular/router";
import { GadgetsListComponent } from "./gadgets-list/gadgets-list.component";
import { GadgetsAddEditComponent } from "./gadgets-add-edit/gadgets-add-edit.component";



export const productRoutes: Routes = [
    {
        path: 'gadget-list',
        component: GadgetsListComponent,
        data: {
            title: 'Gadget List'
        },

    },
    {
        path: 'add-gadget',
        component: GadgetsAddEditComponent,
        data: {
            title: 'Add Gadget'
        },

    },
    {
        path: 'edit-gadget/:id',
        component: GadgetsAddEditComponent,
        data: {
            title: 'Edit Gadget'
        },

    },

]