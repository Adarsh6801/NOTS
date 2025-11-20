import { Component, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { slideDownUp } from '../shared/animations';
import { Subscription } from 'rxjs';
import { UserRoleService } from '../service/user-role.service';

@Component({
    moduleId: module.id,
    selector: 'sidebar',
    templateUrl: './sidebar.html',
    styleUrls: ['./sidebar.scss'],
    animations: [slideDownUp],
})
export class SidebarComponent implements OnDestroy {
    active = false;
    store: any;
    activeDropdown: string[] = [];
    parentDropdown: string = '';
    userData: any
    private routeSubscription: Subscription | undefined;

    // Map routes to their parent accordion names
    private routeToAccordionMap: { [key: string]: string } = {
        '/app': 'dashboard',
        '/app/administrators': 'administrators',
        '/app/rider/add-rider': 'rider',
        '/app/rider/rider-list': 'rider',
        '/app/orders/order-list/all': 'orders',
        '/app/orders/order-list/open-orders': 'orders',
        '/app/orders/order-list/riderassigned': 'orders',
        '/app/orders/order-list/completed': 'orders',
        '/app/orders/order-list/returned': 'orders',
        '/app/orders/order-list/cancelled': 'orders',
        '/app/orders/order-list/failed': 'orders',
        '/app/forms/become-partner': 'forms',
        '/app/forms/become-rider': 'forms',
        '/app/users': 'users',
        '/app/incomplete-order': 'incompleteorders',
        '/app/product-price/product-price-list': 'productPrice',
        '/app/product-price/product-threshold': 'productThreshold',
        '/app/product/gadget-list': 'products',


    };
    showStats: any = true;
    showAdminList: any = true;
    showSubAdminList: any = true;
    showRiderList: any = true;
    showRiderAdd: any = true;
    showAllOrders: any = true;
    showOpenOrders: any = true;
    showInProgressOrders: any = true;
    showCompletedOrders: any = true;
    showCancelledOrders: any = true;
    showFailedOrders: any = true;
    showReturnedOrders: any = true;
    showPendingOrdersList: any = true;
    showProductPriceList: any = true;
    showProductThresholdList: any = true;
    showUsersList: any = true;
    showCouponsList: any = true;
    showBecomePartnerList: any = true;
    showBecomeRiderList: any = true;
    showGadgetList: any = true;

    constructor(
        public translate: TranslateService,
        public storeData: Store<any>,
        public router: Router,
        private UserRoleService: UserRoleService
    ) {
        this.initStore();
        this.subscribeToRouteChanges();

        this.UserRoleService.user$.subscribe(res => {
            // console.log("res of state", res)

            this.userData = res


            // this.userData.privileges.some((x: any) => { return (x.name == 'Dashboard' && x.status == true) })

            // console.log("valueCheck", this.userData.privileges, valueCheck)

        })
    }

    async initStore() {
        this.storeData
            .select((d) => d.index)
            .subscribe((d) => {
                this.store = d;

                console.log("store", this.store)
            });
    }

    ngOnInit() {
        this.setActiveDropdown();
        // Ensure the current route's accordion is open on init
        this.updateActiveDropdownForRoute(window.location.pathname);
    }

    ngOnDestroy() {
        // Unsubscribe from route changes to prevent memory leaks
        if (this.routeSubscription) {
            this.routeSubscription.unsubscribe();
        }
    }

    setActiveDropdown() {
        const selector = document.querySelector('.sidebar ul a[routerLink="' + window.location.pathname + '"]');
        if (selector) {
            selector.classList.add('active');
            const ul: any = selector.closest('ul.sub-menu');
            if (ul) {
                let ele: any = ul.closest('li.menu').querySelectorAll('.nav-link') || [];
                if (ele.length) {
                    ele = ele[0];
                    setTimeout(() => {
                        ele.click();
                    });
                }
            }
        }
    }

    toggleMobileMenu() {
        if (window.innerWidth < 1024) {
            this.storeData.dispatch({ type: 'toggleSidebar' });
        }
    }

    toggleAccordion(name: string, parent?: string) {
        // Toggle the clicked accordion independently
        if (this.activeDropdown.includes(name)) {
            this.activeDropdown = this.activeDropdown.filter((d) => d !== name);
        } else {
            this.activeDropdown.push(name);
        }
    }

    private subscribeToRouteChanges() {
        // Subscribe to router events to detect route changes
        this.routeSubscription = this.router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
                // When route changes, update the active dropdown based on the new route
                this.updateActiveDropdownForRoute(event.urlAfterRedirects);
            }
        });
    }

    private updateActiveDropdownForRoute(currentRoute: string) {
        // Clear all open accordions
        this.activeDropdown = [];
        // Find the accordion corresponding to the current route
        const accordion = this.routeToAccordionMap[currentRoute];
        if (accordion) {
            // Open the accordion for the current route
            this.activeDropdown = [accordion];
        }
        // Re-run setActiveDropdown to highlight the active link
        this.setActiveDropdown();
    }

    accessDashBoard() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Dashboard' && x.status == true)) {
            this.showStats = this.userData.privileges.filter((x: any) => (x.name == 'Dashboard')).some((y: any) => y.children.some((z: any) => (z.name == 'Stats' && z.status.view)))

            // console.log("this.showStats", this.userData.privileges)
            return true
        }


        // .filter((x.children: any) => x.name == 'Stats' && )


        return false
    }
    accessAdministrator() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Administrator' && x.status == true)) {


            this.showAdminList = this.userData.privileges.filter((x: any) => (x.name == 'Administrator')).some((y: any) => y.children.some((z: any) => (z.name == 'Admin List' && z.status.view)))
            this.showSubAdminList = this.userData.privileges.filter((x: any) => (x.name == 'Administrator')).some((y: any) => y.children.some((z: any) => (z.name == 'Sub Admin List' && z.status.view)))


            return true
        }



        return false
    }
    accessRider() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Rider' && x.status == true)) {

            this.showRiderList = this.userData.privileges.filter((x: any) => (x.name == 'Rider')).some((y: any) => y.children.some((z: any) => (z.name == 'Rider List' && z.status.view)))
            this.showRiderAdd = this.userData.privileges.filter((x: any) => (x.name == 'Rider')).some((y: any) => y.children.some((z: any) => (z.name == 'Rider Add' && z.status.view)))
            return true
        }

        return false
    }
    accessOrder() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Order' && x.status == true)) {



            this.showAllOrders = this.userData.privileges.filter((x: any) => (x.name == 'Order')).some((y: any) => y.children.some((z: any) => (z.name == 'All Orders' && z.status.view)))
            this.showOpenOrders = this.userData.privileges.filter((x: any) => (x.name == 'Order')).some((y: any) => y.children.some((z: any) => (z.name == 'Open Orders' && z.status.view)))
            this.showInProgressOrders = this.userData.privileges.filter((x: any) => (x.name == 'Order')).some((y: any) => y.children.some((z: any) => (z.name == 'In Progress Orders' && z.status.view)))
            this.showCompletedOrders = this.userData.privileges.filter((x: any) => (x.name == 'Order')).some((y: any) => y.children.some((z: any) => (z.name == 'Completed Orders' && z.status.view)))
            this.showFailedOrders = this.userData.privileges.filter((x: any) => (x.name == 'Order')).some((y: any) => y.children.some((z: any) => (z.name == 'Failed Orders' && z.status.view)))
            this.showCancelledOrders = this.userData.privileges.filter((x: any) => (x.name == 'Order')).some((y: any) => y.children.some((z: any) => (z.name == 'Cancelled Orders' && z.status.view)))
            this.showReturnedOrders = this.userData.privileges.filter((x: any) => (x.name == 'Order')).some((y: any) => y.children.some((z: any) => (z.name == 'Returned Orders' && z.status.view)))
            return true
        }
        return false
    }
    accessPendingOrder() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Pending Order' && x.status == true)) {


            this.showPendingOrdersList = this.userData.privileges.filter((x: any) => (x.name == 'Pending Order')).some((y: any) => y.children.some((z: any) => (z.name == 'list' && z.status.view)))


            return true
        }



        return false
    }
    accessProductPrice() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Product Price' && x.status == true)) {


            this.showProductPriceList = this.userData.privileges.filter((x: any) => (x.name == 'Product Price')).some((y: any) => y.children.some((z: any) => (z.name == 'Product Price List' && z.status.view)))
            this.showProductThresholdList = this.userData.privileges.filter((x: any) => (x.name == 'Product Price')).some((y: any) => y.children.some((z: any) => (z.name == 'Prdouct Threshold' && z.status.view)))


            return true
        }



        return false
    }
    accessProducts() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Products' && x.status == true)) {


            this.showGadgetList = this.userData.privileges.filter((x: any) => (x.name == 'Products')).some((y: any) => y.children.some((z: any) => (z.name == 'Gadget List' && z.status.view)))
            // this.showProductThresholdList = this.userData.privileges.filter((x: any) => (x.name == 'Product Price')).some((y: any) => y.children.some((z: any) => (z.name == 'Prdouct Threshold' && z.status.view)))


            return true
        }



        return false
    }

    accessUsers() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Users' && x.status == true)) {

            this.showUsersList = this.userData.privileges.filter((x: any) => (x.name == 'Users')).some((y: any) => y.children.some((z: any) => (z.name == 'list' && z.status.view)))


            return true
        }



        return false
    }
    accessCoupons() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Coupons' && x.status == true)) {

            this.showCouponsList = this.userData.privileges.filter((x: any) => (x.name == 'Coupons')).some((y: any) => y.children.some((z: any) => (z.name == 'list' && z.status.view)))


            return true
        }



        return false
    }
    accessForms() {

        if (this.userData.role == 'admin') {
            return true
        }

        if (this.userData.role == 'subadmin' && this.userData.privileges.some((x: any) => x.name == 'Forms' && x.status == true)) {

            this.showBecomePartnerList = this.userData.privileges.filter((x: any) => (x.name == 'Forms')).some((y: any) => y.children.some((z: any) => (z.name == 'Become Partner' && z.status.view)))
            this.showBecomeRiderList = this.userData.privileges.filter((x: any) => (x.name == 'Forms')).some((y: any) => y.children.some((z: any) => (z.name == 'Become Rider' && z.status.view)))


            return true
        }



        return false
    }


}