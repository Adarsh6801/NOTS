import { Component } from '@angular/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { ApiService } from 'src/app/service/api.service';
import { FormsModule } from '@angular/forms';
import { CommonTableComponent } from 'src/app/shared/common-table/common-table.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { Apiconfig } from 'src/helpers/api-config';
import { Action, FilterConfig } from 'src/app/shared/props/common-table.props';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UserRoleService } from 'src/app/service/user-role.service';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
import { NotificationService } from 'src/app/service/notification.service';

// interface Action {
//   label: string;
//   type: 'navigation' | 'act';
//   callback?: (row: any) => void;
//   url?: string;
//   popup?: boolean;
//   title?: string;
//   question?: string;
//   icon?: string;
// }
// interface FilterConfig {
//   type: 'text' | 'date' | 'select' | 'multi-select';
//   field: string;
//   label: string;
//   placeholder?: string;
//   options?: { value: string | number; label: string }[];
//   multi?: boolean; // Add this for multi-select support
// }

@Component({
  selector: 'app-rider-list',
  standalone: true,
  imports: [PageTitleComponent, PaginationComponent, CommonModule, FormsModule],
  templateUrl: './rider-list.component.html',
  styleUrls: ['./rider-list.component.scss']
})
export class RiderListComponent {
  search: string = '';
  totalCount: number = 0;
  pageSize: number = 50;
  totalItems = 100;
  itemsPerPage = 50;
  currentPage: number = 1;
  sortColumn: string = 'createdAt'; // Match API's default sortField
  sortDirection: string = 'desc'; // Match API's default sortOrder
  filterValues: { [key: string]: any } = {};
  addButtonName: string = "Add Rider"
  addButton: boolean = true;
  shoeEditbtn: boolean = true;
  showdeletebtn: boolean = true;
  cols = [
    { field: 'riderName', title: 'Rider Name', sort: true },
    { field: 'stateName', title: 'State', sort: true },

    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  rows: any[] = [];

  actions: Action[] = [
    {
      label: 'Edit',
      type: 'navigation',
      url: '/app/rider/edit-rider/{id}',
      popup: false,
      title: 'Edit Record',
      params: true,
      question: 'Are you sure you want to edit this record?',
      icon: 'pencil'
    },
    {
      label: 'Delete',
      type: 'act',
      callback: (row: any) => this.deleteRow(row),
      popup: true,
      title: 'Delete Record',
      question: 'Are you sure you want to delete this record?',
      icon: 'trash-lines'
    }
  ];

  constructor(
    private apiService: ApiService,
    private Router: Router,
    private notification: NotificationService,

    private UserRoleService: UserRoleService,
  ) {

    this.UserRoleService.user$.subscribe(res => {

      // console.log("res from administrator list", res.privileges)

      // if (res && res.role == 'subadmin') {


      //   res.privileges.forEach((c: any) => {

      //     if (c.name == 'Rider') {

      //       if (c.status == true) {



      //         c.children.forEach((y: any) => {

      //           if (y.name == 'Rider List') {

      //             if (y.status.view == true) {



      //               if (y.status.add) {
      //                 this.addButton = true
      //               }
      //               if (y.status.edit) {
      //                 this.shoeEditbtn = true
      //               }
      //               if (y.status.delete) {
      //                 this.showdeletebtn = true
      //               }
      //             } else {
      //               this.Router.navigate(['/'])
      //             }

      //           }


      //         })
      //       } else {
      //         this.Router.navigate(['/'])
      //       }

      //     }


      //   });
      // } else {
      //   this.addButton = true
      //   this.shoeEditbtn = true
      //   this.showdeletebtn = true

      // }


      this.UserRoleService.user$.subscribe(res => {
        if (res && res.role === 'subadmin') {
          let foundPrivilege = false;

          res.privileges.forEach((c: any) => {
            if (c.name == 'Rider' && c.status === true) {
              c.children.forEach((y: any) => {
                if (y.name == 'Rider List') {
                  foundPrivilege = true;

                  if (y.status.view === true) {

                    this.addButton = false;
                    this.shoeEditbtn = false;
                    this.showdeletebtn = false;

                    const isViewOnly = y.status.view && !y.status.add && !y.status.edit && !y.status.delete;

                    if (!isViewOnly) {
                      if (y.status.add) this.addButton = true;
                      if (y.status.edit) this.shoeEditbtn = true;
                      if (y.status.delete) this.showdeletebtn = true;
                    }
                  } else {

                    this.Router.navigate(['/']);
                  }
                }
              });
            }
          });

          if (!foundPrivilege) {

            this.Router.navigate(['/']);
          }
        } else {

          this.addButton = true;
          this.shoeEditbtn = true;
          this.showdeletebtn = true;
        }
      });



    })

    this.searchSubject
      .pipe(debounceTime(800), distinctUntilChanged())
      .subscribe(searchTerm => {
        this.search = searchTerm;
        this.currentPage = 1;
        this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
      });
  }


  ngOnInit() {
    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection)

  }
  private searchSubject = new Subject<string>();
  filters: FilterConfig[] = [];
  deleteRow(row: any): void {
    // Assuming there's a delete API endpoint; you'll need to implement this
    // console.log('Delete row:', row);

    this.apiService.CommonApi(Apiconfig.deleteRider.method, Apiconfig.deleteRider.url, { id: row._id }).subscribe(
      (res: any) => {
        if (res.status == 1) {
          this.notification.showColoredNotification(
            res.message,
            'top-end',
            5000,
            true,
            'success'
          );
          this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection)

        } else {
          this.notification.showColoredNotification(
            res.message,
            'top-end',
            5000,
            true,
            'danger'
          );
        }
      },
      (error: any) => {
      }
    );
    // Example: this.apiService.CommonApi(Apiconfig.deleteAdmin.method, Apiconfig.deleteAdmin.url, { id: row.id })
    // After successful deletion, refresh data


    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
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
    // this.search = search;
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

    this.apiService.CommonApi(Apiconfig.getRiderList.method, Apiconfig.getRiderList.url, payload).subscribe(
      (res: any) => {
        console.log("resres", res.result)
        if (res && res.status === 1) {
          this.rows = res.result.list || [];

          this.totalCount = res.result.total || 0;
          // console.log(`fetchData: page=${page}, pageSize=${this.pageSize}, sortColumn=${sortColumn}, sortDirection=${sortDirection}, rows.length=${this.rows.length}, totalCount=${this.totalCount}`);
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

  getDistrictNameDisplay(rider: any): string {
    const value = rider?.districtName;

    if (Array.isArray(value)) {
      return value.join(', ');
    } else if (typeof value == 'string') {
      return value;
    } else if (value?.name) {
      return value.name;
    }

    return '-';
  }

  editRider(row: any) {
    this.Router.navigate([`/app/rider/edit-rider/${row._id}`])
  }
  addButtonNavigate() {
    this.Router.navigate([`/app/rider/add-rider`])
  }
}
