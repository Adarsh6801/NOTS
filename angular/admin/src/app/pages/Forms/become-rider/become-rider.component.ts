import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Apiconfig } from 'src/helpers/api-config';
import { ApiService } from 'src/app/service/api.service';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
import { Router } from '@angular/router';
import { UserRoleService } from 'src/app/service/user-role.service';

@Component({
  selector: 'app-become-rider',
  standalone: true,
  imports: [FormsModule, CommonModule, PaginationComponent],
  templateUrl: './become-rider.component.html',
  styleUrl: './become-rider.component.css'
})
export class BecomeRiderComponent {
  riderData: any[] = []
  totalItems = 100;
  itemsPerPage = 50;
  totalCount: number = 0;
  pageSize: number = 50;
  currentPage: number = 1;
  userData: any;
  addButton: boolean = false;
  constructor(private apiService: ApiService,
    private UserRoleService: UserRoleService,

    private router: Router,

  ) {
    this.UserRoleService.user$.subscribe((res: any) => {
      this.userData = res;

      if (res && res.role === 'subadmin') {
        const adminPrivilege = res.privileges.find((c: any) => c.name == 'Forms' && c.status);

        if (adminPrivilege) {
          const subAdminList = adminPrivilege.children?.find((y: any) => y.name == 'Become Rider');

          if (subAdminList && subAdminList.status.view === true) {

            const isViewOnly =
              subAdminList.status.view &&
              !subAdminList.status.add &&
              !subAdminList.status.edit &&
              !subAdminList.status.delete;

            if (isViewOnly) {
              this.addButton = false;

            } else {
              this.addButton = !!subAdminList.status.add;

            }
          } else {

            this.router.navigate(['/']);
          }
        } else {
          this.router.navigate(['/']);
        }
      } else {

        this.addButton = true;

      }
    });
  }

  ngOnInit() {

    this.becomePartner()

  }

  becomePartner() {


    this.apiService.CommonApi(Apiconfig.becomeRiderList.method, Apiconfig.becomeRiderList.url, { status: 1, page: this.currentPage, limit: this.itemsPerPage }).subscribe(res => {

      // console.log("res", res)

      if (res && res.status == 1) {
        this.totalCount = res.totalCount

        this.riderData = res.result
      } else {
        this.totalCount = 0
        this.riderData = []
      }


    })
  }
  onPageChange(event: any): void {
    // console.log(`onPageChange: ${event}`);
    this.currentPage = event;
    // this.pageSize = event.pageSize;
    this.becomePartner();
  }
  updateStatus(rider: any, status: any) {

    rider.status = status


    this.apiService.CommonApi(Apiconfig.addUpdateBecomeARider.method, Apiconfig.addUpdateBecomeARider.url, rider).subscribe(res => {

      if (res && res.status == 1) {
        this.becomePartner()
      } else {

      }

    })
  }
}
