import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/service/api.service';
import { toggleAnimation } from 'src/app/shared/animations';
import { IconModule } from 'src/app/shared/icon/icon.module';
import { Apiconfig } from 'src/helpers/api-config';
import { MenuModule } from 'headlessui-angular';
import { Address, OrdersList, User } from 'src/app/shared/props/user.props';
import { Router } from '@angular/router';
@Component({
  selector: 'app-view',
  standalone: true,
  imports: [CommonModule, IconModule, MenuModule],
  templateUrl: './view.component.html',
  styles: ``,
  animations: [toggleAnimation],
})
export class ViewComponent implements OnInit {
  userId: string = ""
  userDetails: User | undefined
  userAddress: Address[] | [] = []
  displayedOrders: number = 4;
  ordersPerPage: number = 4;

  orders: OrdersList[] = [];
  isLoading = true; // Controls skeleton loader visibility
  constructor(private apiService: ApiService, private router: Router) {
    const state = history.state;
    if (state && state.rowData) {
      const data = state.rowData;
      this.userId = data._id;
    }
  }
  ngOnInit(): void {
    this.getUserDetails()
    this.getUserPickups()
    this.getUserOrders()
  }

  getUserDetails() {
    this.apiService.CommonApi(Apiconfig.userDetail.method, Apiconfig.userDetail.url, { id: this.userId }).subscribe(
      (res: any) => {
        if (res && res.status == 1) {
          this.userDetails = res.result
        } else {

        }
      },
      (error: any) => {
        console.error('Server error:', error.message);
      }
    );
  }

  getUserOrders() {
    this.apiService.CommonApi(Apiconfig.userOrders.method, Apiconfig.userOrders.url, { id: this.userId }).subscribe(
      (res: any) => {
        if (res && res.status === 1) {
          this.isLoading = false;
          this.orders = res.result
          // this.orders = res.result
        } else {

        }
      },
      (error: any) => {
        console.error('Server error:', error.message);
      }
    );
  }

  getUserPickups() {
    this.apiService.CommonApi(Apiconfig.userPickups.method, Apiconfig.userPickups.url, { id: this.userId }).subscribe(
      (res: any) => {
        if (res && res.status === 1) {
          this.userAddress = res.result
        } else {
          this.userAddress = []

        }
      },
      (error: any) => {
        console.error('Server error:', error.message);
      }
    );
  }

  showMoreOrders() {
    this.displayedOrders += this.ordersPerPage; // Increase by 4
  }

  hasMoreOrders(): boolean {
    return this.displayedOrders < this.orders.length; // Check if there are more orders to show
  }

  redirectUrl(url: string, blank: boolean): void {
    if (blank) {
      window.open(url, '_blank');
    } else {
      if (url.startsWith('http') || url.startsWith('https')) {
        window.location.href = url;
      } else {
        this.router.navigateByUrl(url);
      }
    }

  }
}
