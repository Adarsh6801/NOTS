import { Component } from '@angular/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/service/api.service';
import { CommonTableComponent } from 'src/app/shared/common-table/common-table.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { Apiconfig } from 'src/helpers/api-config';
import { Action, FilterConfig } from 'src/app/shared/props/common-table.props';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { UserRoleService } from 'src/app/service/user-role.service';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
import { NotificationService } from 'src/app/service/notification.service';
@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, PaginationComponent, FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss']

})
export class ListComponent {
  search: string = '';
  totalCount: number = 0;
  pageSize: number = 50;
  totalItems = 0;
  itemsPerPage = 50;
  currentPage: number = 1;
  sortColumn: string = 'createdAt'; // Match API's default sortField
  sortDirection: string = 'desc'; // Match API's default sortOrder
  filterValues: { [key: string]: any } = {};
  isActive = true; // default inactive

  addButtonName: string = "Add Users"
  addButtonUrl: string = "app/users/add"
  addButton: boolean = true;
  shoeEditbtn: boolean = true;
  showdeletebtn: boolean = true;
  cols = [
    { field: 'firstName', title: 'First Name', sort: true },
    { field: 'lastName', title: 'Last Name', sort: true },
    { field: 'email', title: 'Email', sort: true },
    { field: 'phoneNumber', title: 'Phone Number', sort: true },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  rows: any[] = [];

  actions: Action[] = [
    {
      label: 'View',
      type: 'navigation',
      url: '/app/users/view',
      popup: false,
      title: 'View Record',
      question: 'Are you sure you want to edit this record?',
      icon: 'eye',
      params: false
    },
    {
      label: 'Edit',
      type: 'navigation',
      url: '/app/users/edit',
      popup: false,
      title: 'Edit Record',
      question: 'Are you sure you want to edit this record?',
      icon: 'pencil',
      params: false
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

  filters: FilterConfig[] = [];

  private searchSubject = new Subject<string>();
  userData: any;

  constructor(
    private apiService: ApiService,
    private Router: Router,
    private notification: NotificationService,

    private UserRoleService: UserRoleService,
  ) {

    // this.UserRoleService.user$.subscribe(res => {

    //   // console.log("res from administrator list", res.privileges)

    //   if (res && res.role == 'subadmin') {


    //     res.privileges.forEach((c: any) => {

    //       if (c.name == 'Administrator') {

    //         if (c.status == true) {



    //           c.children.forEach((y: any) => {

    //             if (y.name == 'Sub Admin List') {

    //               if (y.status.view == true) {



    //                 if (y.status.add) {
    //                   this.addButton = true
    //                 }
    //                 if (y.status.edit) {
    //                   this.shoeEditbtn = true
    //                 }
    //                 if (y.status.delete) {
    //                   this.showdeletebtn = true
    //                 }
    //               } else {
    //                 this.Router.navigate(['/'])
    //               }

    //             }


    //           })
    //         } else {
    //           this.Router.navigate(['/'])
    //         }

    //       }


    //     });
    //   } else {
    //     this.addButton = true
    //     this.shoeEditbtn = true
    //     this.showdeletebtn = true

    //   }

    // })

    this.UserRoleService.user$.subscribe(res => {
      this.userData = res;

      if (res && res.role === 'subadmin') {
        const adminPrivilege = res.privileges.find((c: any) => c.name == 'Users' && c.status);

        if (adminPrivilege) {
          const subAdminList = adminPrivilege.children?.find((y: any) => y.name == 'list');

          if (subAdminList && subAdminList.status.view === true) {

            const isViewOnly =
              subAdminList.status.view &&
              !subAdminList.status.add &&
              !subAdminList.status.edit &&
              !subAdminList.status.delete;

            if (isViewOnly) {
              this.addButton = false;
              this.shoeEditbtn = false;
              this.showdeletebtn = false;
            } else {
              this.addButton = !!subAdminList.status.add;
              this.shoeEditbtn = !!subAdminList.status.edit;
              this.showdeletebtn = !!subAdminList.status.delete;
            }
          } else {

            this.Router.navigate(['/']);
          }
        } else {
          this.Router.navigate(['/']);
        }
      } else {

        this.addButton = true;
        this.shoeEditbtn = true;
        this.showdeletebtn = true;
      }
    });


    this.searchSubject
      .pipe(debounceTime(800), distinctUntilChanged())
      .subscribe(searchTerm => {
        this.search = searchTerm;
        this.currentPage = 1;
        this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
      });

    this.fetchData('', this.currentPage, this.sortColumn, this.sortDirection);
  }

  deleteRow(row: any): void {
    // Assuming there's a delete API endpoint; you'll need to implement this
    console.log('Delete row:', row);

    this.apiService.CommonApi(Apiconfig.deleteUser.method, Apiconfig.deleteUser.url, { id: row._id }).subscribe(
      (res: any) => {
        if (res.status == 1) {
          this.notification.showColoredNotification(
            res.message,
            'top-end',
            5000,
            true,
            'success'
          );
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
    setTimeout(() => {

      this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
    }, 100);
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


    let payload = {
      page: page,
      limit: this.pageSize,
      sortField: sortColumn,
      sortOrder: sortDirection,
      search: searchTerm

    } as any

    if (this.isActive) {
      payload.status = 1
    } else {
      payload.status = 0
    }

    this.apiService.CommonApi(Apiconfig.listUser.method, Apiconfig.listUser.url, payload).subscribe(
      (res: any) => {
        if (res && res.status === 1) {
          this.rows = res.result.list || [];
          console.log("this.rows", this.rows)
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

  editUser(user: any) {


    this.Router.navigate([`/app/users/edit/${user._id}`])

  }

  addButtonNavigate() {
    this.Router.navigate([`/app/users/add`])
  }
  toggleStatus() {
    this.isActive = !this.isActive;

    this.fetchData(this.search, this.currentPage, this.sortColumn, this.sortDirection);
  }
}
