import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Apiconfig } from 'src/helpers/api-config';
import { ApiService } from 'src/app/service/api.service';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from 'src/app/shared/pagination/pagination.component';
import { UserRoleService } from 'src/app/service/user-role.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-become-partner',
  standalone: true,
  imports: [FormsModule, CommonModule, PaginationComponent],
  templateUrl: './become-partner.component.html',
  styleUrl: './become-partner.component.css'
})
export class BecomePartnerComponent {
  totalCount: number = 0;
  pageSize: number = 50;
  partnerData: any[] = []
  totalItems = 100;
  itemsPerPage = 50;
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
          const subAdminList = adminPrivilege.children?.find((y: any) => y.name == 'Become Partner');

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


    this.apiService.CommonApi(Apiconfig.becomePartnerList.method, Apiconfig.becomePartnerList.url, { status: 1, page: this.currentPage, limit: this.itemsPerPage }).subscribe(res => {

      // console.log("res", res)

      if (res && res.status == 1) {
        this.totalCount = res.totalCount
        this.partnerData = res.result
      } else {
        this.partnerData = []
        this.totalCount = 0
      }


    })
  }

  updateStatus(partner: any, status: any) {

    partner.status = status


    this.apiService.CommonApi(Apiconfig.addBecomePartner.method, Apiconfig.addBecomePartner.url, partner).subscribe(res => {

      if (res && res.status == 1) {

        this.becomePartner()
      } else {

      }

    })
  }

  onPageChange(event: any) {
    this.currentPage = event

    this.becomePartner()
  }
}
