import { Component } from '@angular/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { ApiService } from 'src/app/service/api.service';
import { CommonTableComponent } from 'src/app/shared/common-table/common-table.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { Apiconfig } from 'src/helpers/api-config';
import { Action, FilterConfig } from 'src/app/shared/props/common-table.props';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
import { UserRoleService } from 'src/app/service/user-role.service';


@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, PaginationComponent],
  templateUrl: './list.component.html',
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
}`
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
  addButton: boolean = true;
  addButtonName: string = "Add Coupon"
  addButtonUrl: string = "app/coupons/add"
  shoeEditbtn: boolean = true;
  showdeletebtn: boolean = true;
  cols = [
    { field: 'name', title: 'Coupon Name', sort: true },
    { field: 'code', title: 'Coupon Code', sort: true },
    { field: 'amount', title: 'Amount', sort: true },
  ];

  rows: any[] = [];

  actions: Action[] = [
    {
      label: 'View',
      type: 'navigation',
      url: '/app/coupons/view',
      popup: false,
      title: 'View Record',
      question: 'Are you sure you want to edit this record?',
      icon: 'eye',
      params: false
    },
    {
      label: 'Edit',
      type: 'navigation',
      url: '/app/coupons/edit',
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

  constructor
    (
      private apiService: ApiService,
      private router: Router,

      private UserRoleService: UserRoleService,

    ) {

    this.UserRoleService.user$.subscribe((res: any) => {
      this.userData = res;

      if (res && res.role === 'subadmin') {
        const adminPrivilege = res.privileges.find((c: any) => c.name == 'Coupons' && c.status);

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

            this.router.navigate(['/']);
          }
        } else {
          this.router.navigate(['/']);
        }
      } else {

        this.addButton = true;
        this.shoeEditbtn = true;
        this.showdeletebtn = true;
      }
    });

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

    this.apiService.CommonApi(Apiconfig.couponDelete.method, Apiconfig.couponDelete.url, { id: row._id }).subscribe(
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

    this.apiService.CommonApi(Apiconfig.couponList.method, Apiconfig.couponList.url, payload).subscribe(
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

  editCoupon(coupon: any) {
    this.router.navigate([`/app/coupons/edit/${coupon._id}`])
  }

  addButtonNavigate() {
    this.router.navigate([`/app/coupons/add`])
  }
}
