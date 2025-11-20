import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { CommonTableComponent } from 'src/app/shared/common-table/common-table.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { Action, FilterConfig } from 'src/app/shared/props/common-table.props';
import { CommonModule } from '@angular/common';
import { PaginationComponent } from "src/app/shared/pagination/pagination.component";
import { UserRoleService } from 'src/app/service/user-role.service';

@Component({
  selector: 'app-incomplete-orders',
  standalone: true,
  imports: [PageTitleComponent, CommonModule, PaginationComponent],
  templateUrl: './incomplete-orders.component.html',
  styleUrls: ['./incomplete-orders-component.scss'],
})
export class IncompleteOrdersComponent {
  search: string = '';
  totalCount: number = 0;
  pageSize: number = 50;
  currentPage: number = 1;
  sortColumn: string = 'createdAt'; // Match API's default sortField
  sortDirection: string = 'desc'; // Match API's default sortOrder
  filterValues: { [key: string]: any } = {};
  addButton: boolean = false;
  addButtonName: string = "Add Administrator"
  addButtonUrl: string = "app/administrators/add"
  totalItems = 100;
  itemsPerPage = 50;
  // currentPage = 1;
  users: any[] = [];
  cols = [
    // { field: 'userName', title: 'User Name', sort: true },
    { field: 'firstName', title: 'First Name', sort: true },
    { field: 'lastName', title: 'Last Name', sort: true },
    { field: 'phone', title: 'Phone Number', sort: true },
    { field: 'altPhone', title: 'Alt Phone Number', sort: true },
    { field: 'pincode', title: 'Pincode', sort: true },
    { field: 'pinCodeName', title: 'Pincode Name', sort: true },
    { field: 'brandName', title: 'Brand Name', sort: true },
    { field: 'gadgetName', title: 'Gadget Name', sort: true },
    { field: 'seriesModelName', title: 'Series Name', sort: true },
    { field: 'variantName', title: 'variant', sort: true },
    { field: 'maxValue', title: 'Price', sort: true },

    // { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];
  rows: any[] = [];

  actions: Action[] = [
    // {
    //   label: 'Edit',
    //   type: 'navigation',
    //   url: 'app/administrators/edit',
    //   popup: false,
    //   params: true,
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
    // }
  ];
  filters: FilterConfig[] = [];

  private searchSubject = new Subject<string>();
  userData: any;

  constructor(private apiService: ApiService, private router: Router, private UserRoleService: UserRoleService) {
    this.UserRoleService.user$.subscribe(res => {
      this.userData = res

      if (res && res.role == 'subadmin') {
        res.privileges.forEach((c: any) => {
          if (c.name == 'Pending Order') {
            if (c.status == true) {
              c.children.forEach((y: any) => {
                if (y.name == 'list') {
                  if (y.status.view == true) {

                    this.addButton = false;



                    const isViewOnly = y.status.view && !y.status.add && !y.status.edit && !y.status.delete;

                    if (!isViewOnly) {
                      if (y.status.add) this.addButton = true;

                    }
                  } else {

                    this.router.navigate(['/']);
                  }
                }
              });
            } else {
              this.router.navigate(['/']);
            }
          }
        });
      }


      else {
        this.addButton = true


      }


    })
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(searchTerm => {
        this.currentPage = 1;
        this.fetchData(searchTerm, this.currentPage, this.sortColumn, this.sortDirection);
      });

    this.fetchData('', this.currentPage, this.sortColumn, this.sortDirection);
  }
  deleteRow(row: any): void {
    // Assuming there's a delete API endpoint; you'll need to implement this
    console.log('Delete row:', row);

    this.apiService.CommonApi(Apiconfig.deleteAdmin.method, Apiconfig.deleteAdmin.url, { id: row._id }).subscribe(
      (res: any) => {

      },
      (error: any) => {
      }
    );
    // Example: this.apiService.CommonApi(Apiconfig.deleteAdmin.method, Apiconfig.deleteAdmin.url, { id: row.id })
    // After successful deletion, refresh data
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }

  onPageChange(event: any): void {
    console.log(`onPageChange: ${event}`);
    this.currentPage = event;
    this.pageSize = event.pageSize;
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

  onFilterChange(event: { field: string; value: any }): void {
    console.log('Filter changed:', event);
    this.filterValues[event.field] = event.value;
    this.currentPage = 1;
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }

  private fetchData(searchTerm: string, page: number, sortColumn: string, sortDirection: string): void {
    const payload = {
      page: page,
      limit: this.pageSize,
      sortField: sortColumn,
      sortOrder: sortDirection,
      search: searchTerm
    };

    this.apiService.CommonApi(Apiconfig.incompleteOrder.method, Apiconfig.incompleteOrder.url, payload).subscribe(
      (res: any) => {
        if (res && res.status === 1) {
          this.rows = res.result || [];

          console.log("resofres", res.result)
          this.totalCount = res.ordersCount || 0;
          // console.log(`fetchData: page=${page}, pageSize=${this.pageSize}, sortColumn=${sortColumn}, sortDirection=${sortDirection}, rows.length=${this.rows.length}, totalCount=${this.totalCount}`);
        } else {
          this.rows = [];
          this.totalCount = 0;
          // console.log('No data found:', res.message);
        }
      },
      (error: any) => {
        this.rows = [];
        this.totalCount = 0;
        console.error('Server error:', error.message);
      }
    );
  }


  placeOrder(id: any) {

    console.log(`app/place-order/place-order/${id}`)
    // return
    this.router.navigate([`app/place-order/place-order/${id}`])
  }


}
