import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { CommonTableComponent } from 'src/app/shared/common-table/common-table.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { Action, FilterConfig } from 'src/app/shared/props/common-table.props';
import { UserRoleService } from 'src/app/service/user-role.service';
import { CommonModule } from '@angular/common';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
// import { environment } from 'src/environments/environment';
import { environment } from 'src/environments/environment.prod';
@Component({
  selector: 'app-administrator-list',
  standalone: true,
  imports: [PageTitleComponent, CommonModule, PaginationComponent],
  templateUrl: './administrator-list.component.html',
  styles: `.card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    padding: 20px;
}


.order-card {
    width: 320px;
    padding: 16px;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    background: #fff;
    font-family: 'Segoe UI', sans-serif;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.product-info {
    display: flex;
    gap: 10px;
}

.product-info img {
    width: 60px;
    height: 60px;
    object-fit: cover;
    border-radius: 8px;
}

.badge {
    background-color: #a855f7;
    color: white;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
}

.details p {
    margin: 4px 0;
    font-size: 14px;
}

.price {
    color: green;
    font-weight: bold;
}

.actions {
    display: flex;
    justify-content: space-between;
    gap: 8px;
}

.footer {
    text-align: center;
}

.btn {
    padding: 8px 12px;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
}

.green {
    background-color: #10b981;
    color: white;
}

.orange {
    background-color: #f59e0b;
    color: white;
}

.red {
    background-color: #ef4444;
    color: white;
}

.primary {
    background-color: #3b82f6;
    color: white;
    width: 100%;
}
    

.switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 25px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0;
  right: 0; bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 25px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 4px;
  bottom: 3.5px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #28a745; /* green */
}

input:checked + .slider:before {
  transform: translateX(24px);
}

.label-text {
  margin-lef


`
})
export class AdministratorListComponent {
  search: string = '';
  totalCount: number = 0;
  pageSize: number = 50;
  itemsPerPage: number = 50;
  currentPage: number = 1;
  sortColumn: string = 'createdAt'; // Match API's default sortField
  sortDirection: string = 'desc'; // Match API's default sortOrder
  filterValues: { [key: string]: any } = {};
  addButton: boolean = false;
  shoeEditbtn: boolean = true;
  showdeletebtn: boolean = true;
  addButtonName: string = "Add Administrator"
  addButtonUrl: string = "app/administrators/add"
  editButton: Boolean = false
  deleteButton: Boolean = false

  cols = [
    // { field: 'userName', title: 'User Name', sort: true },
    { field: 'firstName', title: 'First Name', sort: true },
    { field: 'lastName', title: 'Last Name', sort: true },
    { field: 'phone', title: 'Phone Number', sort: true },
    { field: 'email', title: 'Email', sort: true },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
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
  smsConfig: any;
  isStagging: any;

  constructor(
    private apiService: ApiService,
    private UserRoleService: UserRoleService,
    private Router: Router,

  ) {
    const host = window.location.hostname;
    console.log(host, 'hostname')

    if (host == 'cashipe.quickiz.com') {
      this.isStagging = true;
      this.apiService.CommonApi(
        Apiconfig.getGeneral.method,
        Apiconfig.getGeneral.url,
        {}
      ).subscribe((res: any) => {
        console.log(res, 'getttss')
        this.smsConfig = res.result.settings.smsConfig
      })
    }



    this.UserRoleService.user$.subscribe(res => {

      // console.log("res from administrator list", res.privileges)

      // if (res && res.role == 'subadmin') {


      //   res.privileges.forEach((c: any) => {

      //     if (c.name == 'Administrator') {

      //       if (c.status == true) {



      //         c.children.forEach((y: any) => {

      //           if (y.name == 'Admin List') {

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
      // } 
      if (res && res.role == 'subadmin') {
        res.privileges.forEach((c: any) => {
          if (c.name == 'Administrator') {
            if (c.status === true) {
              c.children.forEach((y: any) => {
                if (y.name == 'Admin List') {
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
            } else {
              this.Router.navigate(['/']);
            }
          }
        });
      }


      else {
        this.addButton = true
        this.shoeEditbtn = true
        this.showdeletebtn = true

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




  ngOnInit(): void {
    const host = window.location.hostname;
    console.log(host, 'hostname')

    if (host == 'cashipe.quickiz.com') {
      this.isStagging = true;
      this.apiService.CommonApi(
        Apiconfig.getGeneral.method,
        Apiconfig.getGeneral.url,
        {}
      ).subscribe((res: any) => {
        console.log(res, 'getttss')
        this.smsConfig = res.result.settings.smsConfig
      })
    }
  }
  toggleSmsConfig(event: any) {
    const checked = event.target.checked;
    this.smsConfig = checked ? '1' : '2';

    this.apiService.CommonApi(
      Apiconfig.updateSmsConfig.method,
      Apiconfig.updateSmsConfig.url,
      { smsConfig: this.smsConfig }
    ).subscribe((res: any) => {
      if (res.status == 1) {
        alert(res.message);
      } else {
        alert('Failed to update SMS Config');
      }
    });
  }

  deleteRow(row: any): void {
    // Assuming there's a delete API endpoint; you'll need to implement this
    // console.log('Delete row:', row);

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
    // console.log(`onPageChange: page=${event.page}, pageSize=${event.pageSize}`);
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

    this.apiService.CommonApi(Apiconfig.listAdmin.method, Apiconfig.listAdmin.url, payload).subscribe(
      (res: any) => {
        if (res && res.status === 1) {
          this.rows = res.result.list || [];
          this.totalCount = res.result.total || 0;
          console.log(`fetchData: page=${page}, pageSize=${this.pageSize}, sortColumn=${sortColumn}, sortDirection=${sortDirection}, rows.length=${this.rows.length}, totalCount=${this.totalCount}`);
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
  editadmin(id: any) {
    this.Router.navigate([`/app/administrators/edit/${id}`])
  }

  deleteadmin(id: any) {
    this.apiService.CommonApi(Apiconfig.deleteAdmin.method, Apiconfig.deleteAdmin.url, { id: id }).subscribe(res => {

      if (res && res.status == 1) {
        this.fetchData('', this.currentPage, this.sortColumn, this.sortDirection);

        // this.Router.navigate(['/app/administrators/subadmin-list'])
      }

    })
  }
  addButtonNavigate() {
    this.Router.navigate(['/app/administrators/add'])

  }
}