import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
// import { CommonTableComponent } from 'src/app/shared/common-table/common-table.component';
// import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { Action, FilterConfig } from 'src/app/shared/props/common-table.props';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UserRoleService } from 'src/app/service/user-role.service';
import { NotificationService } from 'src/app/service/notification.service';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
@Component({
  selector: 'app-sub-admin-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  templateUrl: './sub-admin-list.component.html',
  styleUrl: './sub-admin-list.component.scss'
})
export class SubAdminListComponent {

  rows: any[] = [];
  search: string = '';
  totalCount: number = 0;
  pageSize: number = 50;
  totalItems = 100;
  itemsPerPage = 50;
  currentPage: number = 1;
  sortColumn: string = 'createdAt'; // Match API's default sortField
  sortDirection: string = 'desc'; // Match API's default sortOrder
  filterValues: { [key: string]: any } = {};
  addButton: boolean = true;
  shoeEditbtn: boolean = true;
  showdeletebtn: boolean = true;
  addButtonName: string = "Add Sub Admin"
  subadminId: any
  private searchSubject = new Subject<string>();
  constructor(
    private apiService: ApiService,
    private Router: Router,
    private routes: ActivatedRoute,
    private UserRoleService: UserRoleService,
    private notification: NotificationService,
  ) {

    this.UserRoleService.user$.subscribe(res => {

      // console.log("res from administrator list", res.privileges)

      // if (res && res.role == 'subadmin') {


      //   res.privileges.forEach((c: any) => {

      //     if (c.name == 'Administrator') {

      //       if (c.status == true) {



      //         c.children.forEach((y: any) => {

      //           if (y.name == 'Sub Admin List') {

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
            if (c.status == true) {
              c.children.forEach((y: any) => {
                if (y.name == 'Sub Admin List') {
                  if (y.status.view == true) {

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
  private fetchData(searchTerm: string, page: number, sortColumn: string, sortDirection: string): void {
    const payload = {
      page: page,
      limit: this.pageSize,
      sortField: sortColumn,
      sortOrder: sortDirection,
      search: searchTerm,
      role: 'subadmin'
    };

    this.apiService.CommonApi(Apiconfig.listAdmin.method, Apiconfig.listAdmin.url, payload).subscribe(
      (res: any) => {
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
  addButtonNavigate() {
    this.Router.navigate(['/app/administrators/add-subadmin'])
  }

  editsubadmin(id: any) {

    this.Router.navigate([`/app/administrators/edit-subadmin/${id}`])

    // console.log("link check", `/app/admininstrators/edit-subadmin/${id}`)

  }
  deletesubadmin(id: any) {

    this.apiService.CommonApi(Apiconfig.deleteAdmin.method, Apiconfig.deleteAdmin.url, { id: id }).subscribe(res => {

      if (res && res.status == 1) {
        this.fetchData('', this.currentPage, this.sortColumn, this.sortDirection);

        // this.Router.navigate(['/app/administrators/subadmin-list'])
      }

    })

  }

  onPageChange(event: any) {
    this.currentPage = event

    this.fetchData('', this.currentPage, this.sortColumn, this.sortDirection);

  }
}
