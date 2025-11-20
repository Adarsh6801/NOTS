import { Component, ElementRef, TemplateRef, ViewChild } from '@angular/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { ApiService } from 'src/app/service/api.service';
import { CommonTableComponent } from 'src/app/shared/common-table/common-table.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { Apiconfig } from 'src/helpers/api-config';
import { Action, FilterConfig } from 'src/app/shared/props/common-table.props';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { filter, startWith, tap } from 'rxjs/operators';
import moment from 'moment'
import { environment } from 'src/environments/environment';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { NgSelectModule } from '@ng-select/ng-select';
import { NotificationService } from 'src/app/service/notification.service';
import { UserRoleService } from 'src/app/service/user-role.service';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { privilages } from 'src/app/service/privilges';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [PageTitleComponent, FormsModule, NgSelectModule, PaginationComponent, CommonModule],
  templateUrl: './orders.component.html',
  styleUrls: ['./order.component.scss'],
})


export class OrdersComponent {
  selectedRider: any
  riderData: any = {}
  // @ViewChild('assignRiderTemp') assignRider!: ElementRef;
  modalRef?: BsModalRef;
  failRef?: BsModalRef;
  reSchedulrRef?: BsModalRef;
  s3Url: any = environment.s3url
  search: string = '';
  totalCount: number = 0;
  itemsPerPage: number = 50;
  pageSize: number = 50;
  currentPage: number = 1;
  sortColumn: string = 'createdAt'; // Match API's default sortField
  sortDirection: string = 'desc'; // Match API's default sortOrder
  filterValues: { [key: string]: any } = {};
  listStatus: any = [1, 2, 7, 8, 6]
  riders: any = []
  today: Boolean = false
  selectedDate: any
  reasonItems = ['Customer not interested', 'Placed By Mistake', 'Not Ok With Price', 'Duplicate order', 'Dealer lead', 'EMI lock']

  adminName: any;
  failedReason: any;
  failedComments: any;
  customerExpectationAmount: any
  nextSevenDate: any[] = []
  selectedTimeSlot: any
  timeSlots: any[] = ['10:00 AM to 02:00 PM', '02:00 PM to 07:00 PM']
  showToday: Boolean = true
  showFilterMenu = false;
  cols = [
    { field: 'firstName', title: 'First Name', sort: false },
    { field: 'lastName', title: 'Last Name', sort: false },
    { field: 'orderId', title: 'Order Id', sort: false },
    { field: 'pinCodeName', title: 'Pincode', sort: false },
    { field: 'gadgetName', title: 'Gadget', sort: false },
    { field: 'seriesModelName', title: 'Series Name', sort: false },
    { field: 'variantname', title: 'Variant Name', sort: false },
    { field: 'statusValue', title: 'Status', sort: false },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];
  failReasons: any[] = [
    { _id: 1, name: '', value: '' },
    { _id: 1, name: '', value: '' },
    { _id: 1, name: '', value: '' },
  ]
  rows: any[] = [];

  actions: Action[] = [
    // {
    //   label: 'Edit',
    //   type: 'navigation',
    //   url: '/orders/edit/{id}',
    //   popup: false,
    //   title: 'Edit Record',
    //   question: 'Are you sure you want to edit this record?',
    //   icon: 'pencil'
    // },
    // {
    //   label: 'Delete',
    //   type: 'act',
    //   callback: (row: any) => this.deleteRow(row),
    //   popup: true,
    //   title: 'Delete Record',
    //   question: 'Are you sure you want to delete this record?',
    //   icon: 'trash-lines'
    // },
    {
      label: 'View',
      type: 'navigation',
      url: '/app/orders/assign-riders/{id}',
      params: true,
      popup: false,
      title: 'Assign Riders',
      question: 'Do you want to assign riders',
      icon: 'eye'
    }
  ];
  orderDetails: any;
  userData: any
  filters = {
    dateFrom: '',
    dateTo: '',
    gadgetId: '',
    brandId: '',
    cityId: ''
  };
  gadgetsList: any;
  cityList: any;
  brandList: any;
  citySearch: string = '';
  citySkip: number = 0;
  cityLimit: number = 50;
  allCitiesLoaded: boolean = false;
  loadingCities: boolean = false;
  filterModalRef?: BsModalRef;
  tempFilters = {
    dateFrom: '',
    dateTo: '',
    gadgetId: '',
    brandId: '',
    cityId: ''
  };
  // Add new properties for ng-select city search
  citySearchInput$ = new Subject<string>();
  citySearchTerm: string = '';


  selectedCityObject: any = null;
  allFetchedCities: any[] = [];
  addButton: boolean = false;
  showEditbtn: boolean = false;
  showdeletebtn: boolean = false;


  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private notificationService: NotificationService,
    private modalService: BsModalService,
    private UserRoleService: UserRoleService,
  ) {
    this.UserRoleService.user$.subscribe(res => {
      this.userData = res


      // if (res && res.role == 'subadmin') {
      //   res.privileges.forEach((c: any) => {
      //     if (c.name == 'Order') {
      //       if (c.status == true) {
      //         c.children.forEach((y: any) => {
      //           if (y.name == 'All Orders') {
      //             if (y.status.view == true) {

      //               this.addButton = false;
      //               this.showEditbtn = false;
      //               this.showdeletebtn = false;


      //               const isViewOnly = y.status.view && !y.status.add && !y.status.edit && !y.status.delete;

      //               if (!isViewOnly) {
      //                 if (y.status.add) this.addButton = true;
      //                 if (y.status.edit) this.showEditbtn = true;
      //                 if (y.status.delete) this.showdeletebtn = true;
      //               }
      //             } else {

      //               this.router.navigate(['/']);
      //             }
      //           }
      //         });
      //       } else {
      //         this.router.navigate(['/']);
      //       }
      //     }
      //   });
      // }


      // else {
      //   this.addButton = true
      //   this.showEditbtn = true
      //   this.showdeletebtn = true

      // }



      // console.log("userData", this.userData)
    })
    // this.userData =
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        console.log('Route changed to:', event.urlAfterRedirects);
        let currentRoute = this.route;
        while (currentRoute.firstChild) {
          currentRoute = currentRoute.firstChild;
        }

        const routeParams = currentRoute.snapshot.params;
        if (routeParams['status'] == 'all') {
          this.listStatus = [1, 2, 7, 8, 6]
        }
        if (routeParams['status'] == 'riderassigned') {
          this.listStatus = [2]
        }
        if (routeParams['status'] == 'completed') {
          this.listStatus = [7]
        }
        if (routeParams['status'] == 'failed') {
          this.listStatus = [8]
        }
        // const queryParams = currentRoute.snapshot.queryParams;

        console.log('Route params:', routeParams);

        this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection)
        // console.log('Query params:', queryParams);
      });

    let status = this.route.params.subscribe(res => {
      // console.log("router", res['status'])

      if (res['status'] == 'all') {
        this.listStatus = [1, 2, 7, 8, 6, 9]
        this.showToday = true
      }
      if (res['status'] == 'open-orders') {
        this.listStatus = [1]
        this.showToday = true

      }
      if (res['status'] == 'riderassigned') {
        this.listStatus = [2]
        this.showToday = true

      }
      if (res['status'] == 'cancelled') {
        this.listStatus = [6]
        this.showToday = false

      }
      if (res['status'] == 'completed') {
        this.showToday = false

        this.listStatus = [7]
      }
      if (res['status'] == 'failed') {
        this.showToday = false

        this.listStatus = [8]
      }
      if (res['status'] == 'returned') {
        this.showToday = false

        this.listStatus = [9]
      }
    })

    console.log("Route changed to:", this.listStatus)


    this.setupCitySearch();

  }

  private checkPrivilege(privileges: any[], parentName: string, childName: string) {
    const parent = privileges.find(p => p.name == parentName && p.status == true);
    if (!parent) return null;

    const child = parent.children.find((c: any) => c.name == childName);
    if (!child) return null;

    if (!child.status.view) {
      this.router.navigate(['/']);
      return null;
    }

    return {
      add: child.status.add,
      edit: child.status.edit,
      delete: child.status.delete
    };
  }

  private statusToPrivilege: any = {
    'all': { parent: 'Order', child: 'All Orders' },
    'open-orders': { parent: 'Order', child: 'Open Orders' },
    'riderassigned': { parent: 'Order', child: 'In Progress Orders' },
    'completed': { parent: 'Order', child: 'Completed Orders' },
    'failed': { parent: 'Order', child: 'Failed Orders' },
    'cancelled': { parent: 'Order', child: 'Cancelled Orders' },
    'returned': { parent: 'Order', child: 'Returned Orders' },
    'pending': { parent: 'Pending Order', child: 'list' }
  };


  ngOnInit() {

    this.UserRoleService.user$.subscribe(res => {
      this.userData = res;

      if (res && res.role === 'subadmin') {

        this.route.params.subscribe(params => {
          const config = this.statusToPrivilege[params['status']];
          if (config) {
            const privilege = this.checkPrivilege(res.privileges, config.parent, config.child);
            if (privilege) {
              this.addButton = privilege.add;
              this.showEditbtn = privilege.edit;
              this.showdeletebtn = privilege.delete;
            } else {

              this.addButton = false;
              this.showEditbtn = false;
              this.showdeletebtn = false;
            }
          }
        });
      } else {

        this.addButton = true;
        this.showEditbtn = true;
        this.showdeletebtn = true;
      }
    });


    for (let i = 0; i < 7; i++) {
      let obj = {

      } as any

      obj.value = moment().add(i, 'days').format('YYYY-MM-DD')
      obj.name = moment().add(i, 'days').format('DD-MMM-YYYY')
      this.nextSevenDate.push(obj)
      // this.nextSevenDate.push(moment().add(i, 'days').format('YYYY-MM-DD'));
    }
    // this.router.events
    //   .pipe(filter(event => event instanceof NavigationEnd))
    //   .subscribe((event: NavigationEnd) => {
    //     console.log('Route changed to:', event.urlAfterRedirects);
    //     let currentRoute = this.route;
    //     while (currentRoute.firstChild) {
    //       currentRoute = currentRoute.firstChild;
    //     }

    //     const routeParams = currentRoute.snapshot.params;
    //     if (routeParams['status'] == 'all') {
    //       this.listStatus = [1, 2, 7, 8, 6]
    //     }
    //     if (routeParams['status'] == 'riderassigned') {
    //       this.listStatus = [2]
    //     }
    //     if (routeParams['status'] == 'completed') {
    //       this.listStatus = [7]
    //     }
    //     if (routeParams['status'] == 'failed') {
    //       this.listStatus = [8]
    //     }
    //     // const queryParams = currentRoute.snapshot.queryParams;

    //     console.log('Route params:', routeParams);

    //     // console.log('Query params:', queryParams);
    //   });
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection)

  }
  private searchSubject = new Subject<string>();
  // filters: FilterConfig[] = [];
  deleteRow(row: any): void {
    // Assuming there's a delete API endpoint; you'll need to implement this
    console.log('Delete row:', row);

    this.apiService.CommonApi(Apiconfig.deleteUser.method, Apiconfig.deleteUser.url, { id: row._id }).subscribe(
      (res: any) => {

      },
      (error: any) => {
      }
    );
    // Example: this.apiService.CommonApi(Apiconfig.deleteAdmin.method, Apiconfig.deleteAdmin.url, { id: row.id })
    // After successful deletion, refresh data
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }


  private setupCitySearch() {
    this.citySearchInput$.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      tap(term => {
        this.citySearchTerm = term;
        this.resetCityPagination();
      })
    ).subscribe(searchTerm => {
      this.loadCities(searchTerm, true);
    });
  }

  // Reset city pagination
  private resetCityPagination() {
    this.citySkip = 0;
    this.cityList = [];
    this.allCitiesLoaded = false;
  }

  // Load cities with search and pagination
  loadCities(search: string = '', reset: boolean = false) {
    if (reset) {
      this.resetCityPagination();
    }

    if (this.allCitiesLoaded || this.loadingCities) {
      return;
    }

    this.loadingCities = true;
    console.log(search, " search");

    const payload = {
      search: search?.trim(),
      skip: this.citySkip,
      limit: this.cityLimit
    };

    this.apiService.CommonApi(Apiconfig.pincodeLists.method, Apiconfig.pincodeLists.url, payload)
      .subscribe(
        res => {
          this.loadingCities = false;

          if (res && res.status == 1) {
            const newCities = res.result || [];

            // Store all fetched cities in separate array
            if (reset) {
              this.cityList = [...newCities];
              // Keep track of all cities we've fetched
              this.allFetchedCities = [...newCities];
            } else {
              // Avoid duplicates when appending
              const existingIds = new Set(this.cityList.map((city: any) => city.code));
              const filteredNewCities = newCities.filter((city: any) => !existingIds.has(city.code));
              this.cityList = [...this.cityList, ...filteredNewCities];

              // Add new cities to our complete collection
              const allExistingIds = new Set(this.allFetchedCities.map((city: any) => city.code));
              const newUniqueCities = newCities.filter((city: any) => !allExistingIds.has(city.code));
              this.allFetchedCities = [...this.allFetchedCities, ...newUniqueCities];
            }

            // If we have a selected city that's not in current list, add it
            if (this.selectedCityObject && !this.cityList.find((c: any) => c.code === this.selectedCityObject.code)) {
              this.cityList = [this.selectedCityObject, ...this.cityList];
            }

            this.allCitiesLoaded = !res.hasMore || newCities.length < this.cityLimit;
            this.citySkip += this.cityLimit;
          } else {
            if (reset) {
              this.cityList = [];
              // If we have a selected city, show it even when no search results
              if (this.selectedCityObject) {
                this.cityList = [this.selectedCityObject];
              }
            }
            this.allCitiesLoaded = true;
          }
        },
        error => {
          this.loadingCities = false;
          console.error('Error loading cities:', error);

          if (reset) {
            this.cityList = [];
            // If we have a selected city, show it even on error
            if (this.selectedCityObject) {
              this.cityList = [this.selectedCityObject];
            }
          }
        }
      );
  }


  // Handle city dropdown open
  onCityDropdownOpen() {
    if (this.cityList.length === 0) {
      this.loadCities('', true);
    }
  }

  // Handle scroll to end for infinite scroll
  onCityScrollToEnd() {
    if (!this.allCitiesLoaded && !this.loadingCities) {
      this.loadCities(this.citySearchTerm, false);
    }
  }

  // Remove the old methods and replace with these
  // Method to handle city search input - now handled by ng-select internally
  onCitySearchChange(searchTerm: string) {
    // This method is no longer needed as ng-select handles it
    // but keeping it for backwards compatibility
    this.citySearchInput$.next(searchTerm);
  }


  onCitySelect(selectedCityCode: string) {
    this.selectedCityObject = this.allFetchedCities.find(city => city.code === selectedCityCode) ||
      this.cityList.find((city: any) => city.code === selectedCityCode);
    this.tempFilters.cityId = selectedCityCode;
  }


  onPageChange(event: any): void {
    // console.log(`onPageChange: page=${event.page}, pageSize=${event.pageSize}`);
    this.currentPage = event;
    // this.pageSize = event.pageSize;
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }

  onPageSizeChange(newSize: number): void {
    console.log(`onPageSizeChange: newSize=${newSize}`);
    this.pageSize = newSize;
    this.currentPage = 1;
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }

  onSearchChange(search: string): void {
    this.search = search;
    this.searchSubject.next(search);
  }

  onSortChange(event: { column: string; direction: string }): void {
    console.log(`onSortChange: column=${event.column}, direction=${event.direction}`);
    this.sortColumn = event.column;
    this.sortDirection = event.direction;
    this.currentPage = 1;
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }

  onRowSelect(selectedRows: any[]): void {
    console.log('Selected rows:', selectedRows);
  }

  openFilterModal(template: TemplateRef<any>) {
    this.getGadget();

    this.tempFilters = { ...this.filters };

    // If city is already selected, find and store the city object
    if (this.tempFilters.cityId) {
      this.selectedCityObject = this.allFetchedCities.find(city => city.code === this.tempFilters.cityId);
    }

    if (this.tempFilters.gadgetId) {
      this.getBrands();
    }
    if (this.tempFilters.cityId) {
      this.getCity(this.tempFilters.cityId, true);
    } else {

      this.getCity('', true);
    }

    this.filterModalRef = this.modalService.show(template, {
      class: 'modal-dialog-centered modal-lg',
      backdrop: 'static'
    });
  }





  closeFilterModal() {
    this.filterModalRef?.hide();
  }

  applyFilters() {
    // Copy temp filters to actual filters
    this.filters = { ...this.tempFilters };

    // Reset to first page
    this.currentPage = 1;

    // Fetch data with new filters
    this.fetchDataWithFilters();

    // Close modal
    this.closeFilterModal();

    // Show notification
    this.notificationService.showColoredNotification(
      'Filters applied successfully',
      'top-end',
      3000,
      true,
      'success'
    );
  }

  resetTempFilters() {
    this.tempFilters = {
      dateFrom: '',
      dateTo: '',
      gadgetId: '',
      brandId: '',
      cityId: ''
    };

    this.selectedCityObject = null;
    this.brandList = [];
    this.citySearch = '';
    this.getCity('', true);
  }

  clearAllFilters() {
    this.filters = {
      dateFrom: '',
      dateTo: '',
      gadgetId: '',
      brandId: '',
      cityId: ''
    };
    this.currentPage = 1;
    this.fetchDataWithFilters();

    this.notificationService.showColoredNotification(
      'All filters cleared',
      'top-end',
      3000,
      true,
      'info'
    );
  }

  removeFilter(filterKey: string) {
    console.log(filterKey);

    (this.filters as any)[filterKey] = '';

    // If gadget filter is removed, clear brand filter too
    if (filterKey === 'gadgetId') {
      this.filters.brandId = '';
    }

    this.currentPage = 1;
    this.fetchDataWithFilters();
  }

  hasActiveFilters(): boolean {
    return Object.values(this.filters).some(value => value !== '');
  }

  // Helper methods to get selected names for display
  getSelectedGadgetName(): string {
    const gadget = this.gadgetsList?.find((g: any) => g._id === this.filters.gadgetId);
    return gadget?.gadgetName || '';
  }

  getSelectedBrandName(): string {
    const brand = this.brandList?.find((b: any) => b._id === this.filters.brandId);
    return brand?.brandName || '';
  }

  // Update getSelectedCityName method
  getSelectedCityName(): string {
    // First try to find in current cityList
    let city = this.cityList?.find((c: any) => c.code === this.filters.cityId);

    // If not found, try in allFetchedCities
    if (!city && this.allFetchedCities?.length > 0) {
      city = this.allFetchedCities.find((c: any) => c.code === this.filters.cityId);
    }

    // If still not found, make a quick API call to get the specific city
    if (!city && this.filters.cityId) {
      this.apiService.CommonApi(Apiconfig.pincodeLists.method, Apiconfig.pincodeLists.url, {
        search: this.filters.cityId,
        skip: 0,
        limit: 1
      }).subscribe(res => {
        if (res && res.status == 1 && res.result?.length > 0) {
          const foundCity = res.result[0];
          this.allFetchedCities.push(foundCity);
          return foundCity.name;
        }
      });
    }

    return city?.name || '';
  }


  private fetchDataWithFilters(): void {
    const payload = {
      page: this.currentPage,
      limit: this.pageSize,
      sortField: this.sortColumn,
      sortOrder: this.sortDirection,
      search: this.search.trim(),
      status: this.listStatus,
      // Add filter parameters
      dateFrom: this.filters.dateFrom || undefined,
      dateTo: this.filters.dateTo || undefined,
      gadgetIds: this.filters.gadgetId ? this.filters.gadgetId : undefined,
      brandIds: this.filters.brandId ? this.filters.brandId : undefined,
      city: this.filters.cityId || undefined
    } as any;

    // Remove undefined properties
    Object.keys(payload).forEach(key => {
      if (payload[key] === undefined) {
        delete payload[key];
      }
    });

    if (this.today) {
      payload.today = moment(new Date()).format('YYYY-MM-DD');
    }

    this.apiService.CommonApi(Apiconfig.ordersList.method, Apiconfig.ordersList.url, payload).subscribe(
      (res: any) => {
        if (res && res.status === 1) {
          this.rows = res.result || [];
          this.totalCount = res.count || 0;
        } else {
          this.rows = [];
          this.totalCount = 0;
          console.log('No data found:', res.message);
        }
      },
      (error: any) => {
        this.rows = [];
        this.totalCount = 0;
        console.error('Server error:', error.message);
      }
    );
  }

  // Update existing fetchData method to use the new method
  private fetchData(searchTerm: string, page: number, sortColumn: string, sortDirection: string): void {
    this.search = searchTerm;
    this.currentPage = page;
    this.sortColumn = sortColumn;
    this.sortDirection = sortDirection;
    this.fetchDataWithFilters();
  }









  toggleFilterMenu() {
    this.showFilterMenu = !this.showFilterMenu;
    if (this.showFilterMenu) {
      this.getGadget();
      this.getCity('', true); // Reset cities when opening filter
    }
  }


  onFilterChange(event: { field: string; value: any }): void {
    console.log('Filter changed:', event);
    this.filterValues[event.field] = event.value;
    this.currentPage = 1;
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }

  // private fetchData(searchTerm: string, page: number, sortColumn: string, sortDirection: string): void {
  //   const payload = {
  //     page: page,
  //     limit: this.pageSize,
  //     sortField: sortColumn,
  //     sortOrder: sortDirection,
  //     search: searchTerm.trim(),
  //     status: this.listStatus
  //   } as any

  //   if (this.today) {
  //     payload.today = moment(new Date()).format('YYYY-MM-DD')
  //   }


  //   this.apiService.CommonApi(Apiconfig.ordersList.method, Apiconfig.ordersList.url, payload).subscribe(
  //     (res: any) => {
  //       // console.log("resres", res.result)
  //       if (res && res.status === 1) {
  //         this.rows = res.result || [];
  //         this.totalCount = res.count || 0;
  //         // console.log(`fetchData: page=${page}, pageSize=${this.pageSize}, sortColumn=${sortColumn}, sortDirection=${sortDirection}, rows.length=${this.rows.length}, totalCount=${this.totalCount}`);
  //       } else {
  //         this.rows = [];
  //         this.totalCount = 0;
  //         console.log('No data found:', res.message);
  //       }
  //     },
  //     (error: any) => {
  //       this.rows = [];
  //       this.totalCount = 0;
  //       console.error('Server error:', error.message);
  //     }
  //   );
  // }

  getGadget() {

    console.log(this.tempFilters.gadgetId);

    this.apiService.CommonApi(Apiconfig.gadgetLists.method, Apiconfig.gadgetLists.url, {}).subscribe(res => {
      if (res && res.status == 1) {
        this.gadgetsList = res.result || [];
      } else {
        this.gadgetsList = [];
      }
    });
    console.log(this.gadgetsList, "gadgetsList");

  }
  getCity(search: string = '', reset: boolean = false) {
    if (reset) {
      this.citySkip = 0;
      this.cityList = [];
      this.allCitiesLoaded = false;
    }

    if (this.allCitiesLoaded || this.loadingCities) {
      return;
    }

    this.loadingCities = true;

    const payload = {
      search: search,
      skip: this.citySkip,
      limit: this.cityLimit
    };

    this.apiService.CommonApi(Apiconfig.pincodeLists.method, Apiconfig.pincodeLists.url, payload)
      .subscribe(res => {
        this.loadingCities = false;

        if (res && res.status == 1) {
          if (reset) {
            this.cityList = res.result || [];
          } else {
            this.cityList = [...this.cityList, ...(res.result || [])];
          }

          this.allCitiesLoaded = !res.hasMore;
          this.citySkip += this.cityLimit;
        } else {
          if (reset) {
            this.cityList = [];
          }
        }
      }, error => {
        this.loadingCities = false;
        console.error('Error loading cities:', error);
      });
  }

  // Method to handle city search input
  // onCitySearchChange(searchTerm: string) {

  //   this.citySearch = searchTerm;
  //   this.getCity(searchTerm, true); // Reset and search
  // }

  // Method to handle city dropdown scroll
  onCityScroll(event: any) {
    const element = event.target;
    const atBottom = element.scrollHeight - element.scrollTop === element.clientHeight;

    if (atBottom && !this.allCitiesLoaded && !this.loadingCities) {
      this.getCity(this.citySearch, false); // Load more cities
    }
  }
  resetFilters() {
    this.filters = {
      dateFrom: '',
      dateTo: '',
      gadgetId: '',
      brandId: '',
      cityId: ''
    };
    this.search = '';
    this.currentPage = 1;
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }

  getBrands(selectedGadgetId?: any) {
    // if event is passed directly as value from ng-select
    const gadgetId = selectedGadgetId || this.tempFilters.gadgetId;
    console.log("selectedGadgetId", gadgetId);

    if (gadgetId) {
      // Clear brand selection when gadget changes
      if (selectedGadgetId) {
        this.tempFilters.brandId = '';
      }

      this.apiService.CommonApi(Apiconfig.brandList.method, Apiconfig.brandList.url, {
        selectedGadget: gadgetId._id || this.tempFilters.gadgetId
      }).subscribe(res => {
        if (res && res.status === 1) {
          this.brandList = res.result || [];
        } else {
          this.brandList = [];
        }
      });
    } else {
      this.brandList = [];
      this.tempFilters.brandId = '';
    }
  }


  // Existing methods remain the same...

  getTodayData() {

    this.today = true


    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);

  }



  getAllData() {
    this.today = false


    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }


  openAssignNow(template: TemplateRef<any>, pincode: any, order: any) {

    this.selectedRider = null
    this.orderDetails = order

    this.getRiders(pincode)
    this.modalRef = this.modalService.show(template, {
      class: 'modal-dialog-centered modal-md'
    });

  }
  updateAssingNow(template: TemplateRef<any>, pincode: any, order: any) {


    this.orderDetails = order

    this.getRiders(pincode)
    this.selectedRider = this.orderDetails.riderId
    this.modalRef = this.modalService.show(template, {
      class: 'modal-dialog-centered modal-md'
    });

  }

  openReshecdule(template: TemplateRef<any>, order: any) {
    this.orderDetails = order
    this.reSchedulrRef = this.modalService.show(template, {
      class: 'modal-dialog-centered modal-md'
    });
  }

  openFail(template: TemplateRef<any>, order: any) {
    this.orderDetails = order
    this.failRef = this.modalService.show(template, {
      class: 'modal-dialog-centered modal-md'
    });
  }

  getRiders(pincode: any) {

    this.apiService.CommonApi(Apiconfig.getPincodeRiders.method, Apiconfig.getPincodeRiders.url, { pincode: pincode.toString() }).subscribe(res => {
      this.riders = res.result

      console.log("this.riders", this.riders)
    })

  }

  selectRider(event: Event) {

    this.riderData = event
    console.log("event", event)

  }

  assignRider() {



    // if (!this.orderDetails.riderId && !this.riderData._id) {


    //   return
    // }

    // // if (this.)

    let assignData = {

      _id: this.orderDetails?._id,
      riderId: this.riderData._id ? this.riderData._id : this.orderDetails.riderId,
      riderName: this.riderData.riderName

    }
    // console.log("order details", assignData)
    this.apiService.CommonApi(Apiconfig.assgnRider.method, Apiconfig.assgnRider.url, assignData).subscribe(res => {
      console.log("res from assign data", res)

      if (res && res.status == 1) {
        this.notificationService.showColoredNotification(
          'Rider Assigned Successfully',
          'top-end',
          5000,
          true,
          'success'
        );
        this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
        this.modalRef?.hide()
        // this.router.navigate(['/app/orders/order-list/all'])
      }
    })

  }


  failOrder() {


    let failData = {
      adminName: this.userData.firstName,
      failedReason: this.failedReason,
      failedComments: this.failedComments,
      customerExpectationAmount: this.customerExpectationAmount,
      _id: this.orderDetails._id
    }




    if (!this.failedReason || this.failedReason == '') {
      this.notificationService.showColoredNotification(
        'Fail reason required',
        'top-end',
        5000,
        true,
        'error'
      );
      return
    }
    // if (!this.customerExpectationAmount || this.customerExpectationAmount == 0 || this.customerExpectationAmount == '') {
    //   this.notificationService.showColoredNotification(
    //     'Customer Expectation Amount required',
    //     'top-end',
    //     5000,
    //     true,
    //     'error'
    //   );
    //   return
    // }
    this.apiService.CommonApi(Apiconfig.FailOrder.method, Apiconfig.FailOrder.url, failData).subscribe(res => {

      if (res && res.status == 1) {

        this.notificationService.showColoredNotification(
          res.message || 'Order Failed Successfully',
          'top-end',
          5000,
          true,
          'success'
        );
        this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
        this.failRef?.hide()
      } else {
        this.notificationService.showColoredNotification(
          'something went wrong',
          'top-end',
          5000,
          true,
          'error'
        );
      }

    })


  }

  reScheduleOrder() {

    let rescheduleObj = {
      _id: this.orderDetails._id,
      adminName: this.userData.firstName,
      pickUpDate: this.selectedDate,
      pickUpSlot: this.selectedTimeSlot
    }


    this.apiService.CommonApi(Apiconfig.reSchedule.method, Apiconfig.reSchedule.url, rescheduleObj).subscribe(res => {
      if (res && res.status == 1) {
        this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
        this.notificationService.showColoredNotification(
          res.message || 'Rescheduled Successfully',
          'top-end',
          5000,
          true,
          'success'
        );
        // this.modalRef?.hide()
        this.reSchedulrRef?.hide()
        // this.router.navigate(['/app/orders/order-list/all'])
      }

    })

  }


  requoteOrder(order: any) {

    this.router.navigate([`/app/orders/assign-riders/${order._id}`])

  }


  retriveOrder(order: any) {



    this.apiService.CommonApi(Apiconfig.retriveOrder.method, Apiconfig.retriveOrder.url, { _id: order._id }).subscribe(res => {
      if (res && res.status == 1) {
        this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
        this.notificationService.showColoredNotification(
          res.message || 'Retrived Successfully',
          'top-end',
          5000,
          true,
          'success'
        );

      }
    })
  }






  // exportToExcel(): void {
  //   if (this.rows.length === 0) {
  //     this.notificationService.showColoredNotification(
  //       'No data to export',
  //       'top-end',
  //       3000,
  //       true,
  //       'warning'
  //     );
  //     return;
  //   }

  //   // Prepare data for export
  //   const exportData = this.rows.map((order, index) => ({
  //     'Sr. No.': index + 1,
  //     'Order ID': order.orderId || '',
  //     'Brand': order.brandName || '',
  //     'Model': order.seriesModelName || '',
  //     'Variant': order.variantname || '',
  //     'Status': this.getStatusText(order.status),
  //     'Price (₹)': order.paidAmount || order.evaluatedValue || '',
  //     'Customer Name': `${order.pickUpAddress?.firstName || ''} ${order.pickUpAddress?.lastName || ''}`.trim(),
  //     'Phone Number': `${order.pickUpAddress?.mobNumber?.code || ''} ${order.pickUpAddress?.mobNumber?.number || ''}`.trim(),
  //     'Address': order.pickUpAddress?.addressArea || '',
  //     'Schedule Date': order.pickUpDate ? new Date(order.pickUpDate).toLocaleDateString('en-GB') : '',
  //     'Schedule Time': order.pickUpSlot || '',
  //     'Rider Name': order.riderName || '',
  //     'Rider Assigned': order.hasRiderAssigned ? 'Yes' : 'No',
  //     'Created Date': order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-GB') : '',
  //     'IMEI 1': order.IMEI_Number?.first,
  //     "IMEI 2": order.IMEI_Number?.second
  //   }));

  //   // Create workbook and worksheet
  //   const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
  //   const wb: XLSX.WorkBook = XLSX.utils.book_new();

  //   // Set column widths for better formatting
  //   const colWidths = [
  //     { wch: 8 },   // Sr. No.
  //     { wch: 15 },  // Order ID
  //     { wch: 12 },  // Brand
  //     { wch: 20 },  // Model
  //     { wch: 15 },  // Variant
  //     { wch: 15 },  // Status
  //     { wch: 12 },  // Price
  //     { wch: 20 },  // Customer Name
  //     { wch: 15 },  // Phone Number
  //     { wch: 30 },  // Address
  //     { wch: 12 },  // Schedule Date
  //     { wch: 15 },  // Schedule Time
  //     { wch: 15 },  // Rider Name
  //     { wch: 12 },  // Rider Assigned
  //     { wch: 12 },  // Created Date
  //     { wch: 17 }, // Created Date
  //     { wch: 17 }   // Created Date
  //   ];
  //   ws['!cols'] = colWidths;

  //   // Add worksheet to workbook
  //   XLSX.utils.book_append_sheet(wb, ws, 'Orders');

  //   // Generate filename with current date
  //   const currentDate = new Date();
  //   const dateStr = currentDate.toISOString().split('T')[0];
  //   const statusText = this.getStatusFilterText();
  //   const filename = `orders_${statusText}_${dateStr}.xlsx`;

  //   // Save the file
  //   const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  //   const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  //   saveAs(blob, filename);

  //   // Show success notification
  //   this.notificationService.showColoredNotification(
  //     'Excel file exported successfully',
  //     'top-end',
  //     3000,
  //     true,
  //     'success'
  //   );
  // }

  exportToExcel(): void {
    if (this.rows.length === 0) {
      this.notificationService.showColoredNotification(
        'No data to export',
        'top-end',
        3000,
        true,
        'warning'
      );
      return;
    }

    // Prepare data for export
    const exportData = this.rows.map((order, index) => {
      const isSerialDevice =
        order.gadgetSlug == 'laptop' ||
        order.gadgetSlug == 'desktop' ||
        order.gadgetSlug == 'gaming_console' ||
        order.gadgetSlug == 'smartwatch' ||
        order.gadgetSlug == 'earbuds' ||
        order.gadgetSlug == 'tv' ||
        order.gadgetSlug == 'camera';

      const isImeiDevice =
        order.gadgetSlug == 'tablet' ||
        order.gadgetSlug == 'phone';

      return {
        'Sr. No.': index + 1,
        'Order ID': order.orderId || '',
        'Brand': order.brandName || '',
        'Model': order.seriesModelName || '',
        'Variant': order.variantname || '',
        'Status': this.getStatusText(order.status),
        'Price (₹)': order.paidAmount || order.evaluatedValue || '',
        'Customer Name': `${order.pickUpAddress?.firstName || ''} ${order.pickUpAddress?.lastName || ''}`.trim(),
        'Phone Number': `${order.pickUpAddress?.mobNumber?.code || ''} ${order.pickUpAddress?.mobNumber?.number || ''}`.trim(),
        'Address': order.pickUpAddress?.addressArea || '',
        'Schedule Date': order.pickUpDate ? new Date(order.pickUpDate).toLocaleDateString('en-GB') : '',
        'Schedule Time': order.pickUpSlot || '',
        'Rider Name': order.riderName || '',
        'Rider Assigned': order.hasRiderAssigned ? 'Yes' : 'No',
        'Created Date': order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-GB') : '',

        'Serial Number': isSerialDevice ? (order.IMEI_Number?.first || '-') : '-',
        'IMEI 1': isImeiDevice ? (order.IMEI_Number?.first || '-') : '-',
        'IMEI 2': isImeiDevice ? (order.IMEI_Number?.second || '-') : '-'

      };
    });

    // Create workbook and worksheet
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();

    // Set column widths for better formatting
    const colWidths = [
      { wch: 8 },   // Sr. No.
      { wch: 15 },  // Order ID
      { wch: 12 },  // Brand
      { wch: 20 },  // Model
      { wch: 15 },  // Variant
      { wch: 15 },  // Status
      { wch: 12 },  // Price
      { wch: 20 },  // Customer Name
      { wch: 15 },  // Phone Number
      { wch: 30 },  // Address
      { wch: 12 },  // Schedule Date
      { wch: 15 },  // Schedule Time
      { wch: 15 },  // Rider Name
      { wch: 12 },  // Rider Assigned
      { wch: 12 },  // Created Date
      { wch: 17 },  // Serial Number or IMEI 1
      { wch: 17 }   // IMEI 2
    ];
    ws['!cols'] = colWidths;


    XLSX.utils.book_append_sheet(wb, ws, 'Orders');


    const currentDate = new Date();
    const dateStr = currentDate.toISOString().split('T')[0];
    const statusText = this.getStatusFilterText();
    const filename = `orders_${statusText}_${dateStr}.xlsx`;


    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, filename);

    this.notificationService.showColoredNotification(
      'Excel file exported successfully',
      'top-end',
      3000,
      true,
      'success'
    );
  }


  // Helper method to get status text
  private getStatusText(status: number): string {
    switch (status) {
      case 1: return 'Open Order';
      case 2: return 'In Progress Order';
      case 6: return 'Cancelled Order';
      case 7: return 'Completed Order';
      case 8: return 'Failed Order';
      case 9: return 'Returned Order';
      default: return 'Unknown Status';
    }
  }

  private getStatusFilterText(): string {
    if (this.listStatus.includes(1) && this.listStatus.includes(2) && this.listStatus.includes(7)) {
      return 'all';
    } else if (this.listStatus.includes(1)) {
      return 'open';
    } else if (this.listStatus.includes(2)) {
      return 'in_progress';
    } else if (this.listStatus.includes(7)) {
      return 'completed';
    } else if (this.listStatus.includes(8)) {
      return 'failed';
    } else if (this.listStatus.includes(6)) {
      return 'cancelled';
    } else if (this.listStatus.includes(9)) {
      return 'returned';
    }
    return 'filtered';
  }

  // Enhanced export method with all data (not just current page)
  exportAllToExcel(): void {
    // Show loading state
    this.notificationService.showColoredNotification(
      'Preparing export... Please wait',
      'top-end',
      2000,
      true,
      'info'
    );

    // Prepare payload for all data
    const payload = {
      page: 1,
      limit: this.totalCount || 10000, // Get all records
      sortField: this.sortColumn,
      sortOrder: this.sortDirection,
      search: this.search.trim(),
      status: this.listStatus,
      // Include current filters
      dateFrom: this.filters.dateFrom || undefined,
      dateTo: this.filters.dateTo || undefined,
      gadgetIds: this.filters.gadgetId ? this.filters.gadgetId : undefined,
      brandIds: this.filters.brandId ? this.filters.brandId : undefined,
      city: this.filters.cityId || undefined
    } as any;

    // Remove undefined properties
    Object.keys(payload).forEach(key => {
      if (payload[key] === undefined) {
        delete payload[key];
      }
    });

    if (this.today) {
      payload.today = moment(new Date()).format('YYYY-MM-DD');
    }

    // Fetch all data and export
    this.apiService.CommonApi(Apiconfig.ordersList.method, Apiconfig.ordersList.url, payload).subscribe(
      (res: any) => {
        if (res && res.status === 1 && res.result && res.result.length > 0) {

          // Use the fetched data for export
          const originalRows = this.rows;
          this.rows = res.result;
          this.exportToExcel();
          this.rows = originalRows; // Restore original rows
        } else {
          this.notificationService.showColoredNotification(
            'No data found to export',
            'top-end',
            3000,
            true,
            'warning'
          );
        }
      },
      (error: any) => {
        this.notificationService.showColoredNotification(
          'Error occurred while exporting data',
          'top-end',
          3000,
          true,
          'error'
        );
        console.error('Export error:', error);
      }
    );
  }
}

