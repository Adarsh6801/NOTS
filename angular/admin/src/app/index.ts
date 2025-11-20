import { Component } from '@angular/core';
import { ApiService } from './service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { UserRoleService } from 'src/app/service/user-role.service';
import { Router } from '@angular/router';
@Component({
    templateUrl: './index.html',
})
export class IndexComponent {

    value: any = {}

    accessForAllOrders: Boolean = true
    accessForOpenOrders: Boolean = true
    accessForInProgres: Boolean = true
    accessForCompletedOrders: Boolean = true
    accessForFailedOrders: Boolean = true
    accessForPendingOrders: Boolean = true
    accessForuserCancelledOrders: Boolean = true
    accessForreturnedOrders: Boolean = true
    accessForInCompleteOrders: Boolean = true
    showStats: boolean = false;
    isStatsViewOnly: any;

    constructor(
        private apiService: ApiService,
        public router: Router,
        private UserRoleService: UserRoleService,
    ) {



        this.apiService.CommonApi(Apiconfig.dashBoardCount.method, Apiconfig.dashBoardCount.url, {}).subscribe(res => {

            this.value = res

        })




        this.UserRoleService.user$.subscribe(res => {

            console.log("res from administrator list", res.privileges)

            if (res && res.role == 'subadmin') {


                const dashboardPrivilege = res.privileges.find((x: any) => x.name == 'Dashboard');

                if (dashboardPrivilege?.children?.length) {
                    const stats = dashboardPrivilege.children.find((y: any) => y.name == 'Stats');

                    if (stats) {

                        const { view, add, edit, delete: del } = stats.status;
                        this.showStats = view == true;
                        this.isStatsViewOnly = view && !add && !edit && !del;

                        console.log("this.showStats:", this.showStats);
                        console.log("this.isStatsViewOnly", this.isStatsViewOnly);
                    }
                }


                res.privileges.forEach((c: any) => {

                    if (c.name == 'Order') {

                        if (c.status == true) {



                            c.children.forEach((y: any) => {

                                if (y.name == 'All Orders') {

                                    this.accessForAllOrders = y.status.view

                                }
                                if (y.name == 'Open Orders') {

                                    this.accessForOpenOrders = y.status.view

                                }
                                if (y.name == 'In Progress Orders') {

                                    this.accessForInProgres = y.status.view

                                }
                                if (y.name == 'Completed Orders') {

                                    this.accessForCompletedOrders = y.status.view

                                }
                                if (y.name == 'Failed Orders') {

                                    this.accessForFailedOrders = y.status.view

                                }
                                if (y.name == 'Cancelled Orders') {

                                    this.accessForuserCancelledOrders = y.status.view

                                }
                                if (y.name == 'Returned Orders') {

                                    this.accessForreturnedOrders = y.status.view

                                }


                            })
                        } else {

                            // this.accessForOrders = false
                            // this.Router.navigate(['/'])
                        }

                    }
                    if (c.name == 'Pending Order') {

                        if (c.status == true) {



                            c.children.forEach((y: any) => {

                                if (y.name == 'list') {

                                    this.accessForInCompleteOrders = y.status.view

                                }



                            })
                        } else {

                            // this.accessForOrders = false
                            // this.Router.navigate(['/'])
                        }

                    }


                });
            } else {
                // this.addButton = true
                // this.shoeEditbtn = true
                // this.showdeletebtn = true

            }

        })

    }

    ngOnInit() {

    }


    navigateAllOrders() {

        if (this.accessForAllOrders) {
            this.router.navigate(['/app/orders/order-list/all'])
        } else { return }
    }

    navigaeOpenOrders() {

        if (this.accessForOpenOrders) {
            this.router.navigate(['/app/orders/order-list/open-orders'])
        } else { return }
    }

    navigateInProgress() {

        if (this.accessForInProgres) {
            this.router.navigate(['/app/orders/order-list/riderassigned'])
        } else { return }
    }

    navigateCompeted() {

        if (this.accessForOpenOrders) {
            this.router.navigate(['/app/orders/order-list/completed'])
        } else { return }
    }

    navigateFailed() {

        if (this.accessForFailedOrders) {
            this.router.navigate(['/app/orders/order-list/failed'])
        } else { return }
    }

    navigateCancelled() {

        if (this.accessForuserCancelledOrders) {
            this.router.navigate(['/app/orders/order-list/cancelled'])
        } else { return }
    }

    navugateReturned() {

        if (this.accessForreturnedOrders) {
            this.router.navigate(['/app/orders/order-list/returned'])
        } else { return }
    }

    navigateInCompleteOrder() {

        if (this.accessForInCompleteOrders) {
            this.router.navigate(['/app/incomplete-order'])
        } else { return }
    }
}
