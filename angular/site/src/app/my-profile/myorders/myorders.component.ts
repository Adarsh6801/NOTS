import { Component, OnInit, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { environment } from '../../../environments/environment';
import { CommonModule, DatePipe, isPlatformBrowser } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-myorders',
  standalone: true,
  imports: [DatePipe, CommonModule, FormsModule],
  templateUrl: './myorders.component.html',
  styleUrl: './myorders.component.scss'
})
export class MyordersComponent implements OnInit {
  user: any;
  activeTab = signal<'completed' | 'pending' | 'cancelled'>('pending');
  allOrders = signal<any[]>([]);
  username = '';
  s3url: string = environment.s3url;
  s3Profileurl: string = environment.s3Profileurl;
  openedMenuId = signal<string | null>(null);

  selectedOrderId: string = '';
  showReschedulePopup = signal(false);

  pickupSlots: string[] = ['10:00 AM to 1:00 PM', '1:00 PM to 7:00 PM'];
  pickupDates: Date[] = [];
  selectedDate: Date | null = null;
  selectedSlot: string = '';
  showCancelPopup = signal(false);
  cancelOrderId = signal<string | null>(null);
  cancelledReason: string = '';
  cancelledComments: string = '';
  customerExpectation: number | null = null;

  cancellationReasons: string[] = [
    'Not Interested',
    'Placed by Mistake',
    'Found a Better Price in the Market',
    'Not Satisfied with the Price',
    'Sold on Another Platform',
    'Executive Did Not Reach'
  ];
  expandedReschedules: { [orderId: string]: boolean } = {};
  private readonly isBrowser: boolean = false;
  constructor(
    private userService: UserService,
    private apiService: ApiService,
    private notification: NotificationService
  ) {
    const platformId = inject(PLATFORM_ID);
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.user = this.userService.getUser();
    if (this.user) {
      this.username = `${this.user.firstName} ${this.user.lastName}`;
      // this.fetchOrders();
      this.switchTab(this.activeTab()); // ✅ initial load

    }
  }


  toggleMenu(orderId: string) {
    this.openedMenuId.set(this.openedMenuId() === orderId ? null : orderId);
  }
  fetchOrders() {
    const data = {
      userId: this.user._id,
      isCompleted: false,
      isPending: false,
      iscancelled: false,
      skip: 0,
      limit: 20
    };
    this.apiService.commonApi(Apiconfig.orderList.method, Apiconfig.orderList.url, data).subscribe((res: any) => {
      if (res?.status && res.result) {
        this.allOrders.set(res.result);
      }
    });
  }

  filteredOrders = computed(() => {
    const tab = this.activeTab();
    return this.allOrders().filter(order => {
      if (tab === 'completed') return order.status === 1;
      if (tab === 'pending') return order.status === 2;
      if (tab === 'cancelled') return order.status === 8;
      return false;
    });
  });

  // downloadInvoice(orderId: string) {
  //   const url = `${Apiconfig.invoiceDownload.url}?orderId=${orderId}`;
  //   window.open(url, '_blank');
  // }

  //   downloadInvoice(orderId:string){
  //   const data ={
  //    orderId:orderId
  //   }
  //   this.apiService.commonApi(Apiconfig.invoiceDownload.method,Apiconfig.invoiceDownload.url,'',{params:data}).subscribe((res)=>{
  //     console.log(res);

  //   })
  // }
  downloadInvoice(orderId: string): void {
    const params = { orderId };

    // Make a blob request
    this.apiService.downloadBlob(Apiconfig.invoiceDownload.url, params)
      .subscribe(blob => {
        if (this.isBrowser) {
          const fileURL = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = fileURL;
          a.download = `invoice_${orderId}.pdf`;
          a.click();
          window.URL.revokeObjectURL(fileURL);
        }

      });
  }

  confirmCancel(orderId: string) {
    this.cancelOrderId.set(orderId);
    this.cancelledReason = '';
    this.cancelledComments = '';
    this.customerExpectation = null;
    this.showCancelPopup.set(true);
  }


  switchTab(tab: 'completed' | 'pending' | 'cancelled') {
    this.activeTab.set(tab);
    this.openedMenuId.set(null);
    this.fetchOrdersByTab(tab);
  }

  fetchOrdersByTab(tab: 'completed' | 'pending' | 'cancelled') {
    const data = {
      userId: this.user._id,
      isCompleted: tab === 'completed',
      isPending: tab === 'pending',
      iscancelled: tab === 'cancelled',
      skip: 0,
      limit: 20
    };

    this.apiService.commonApi(Apiconfig.orderList.method, Apiconfig.orderList.url, data).subscribe((res: any) => {
      if (res?.status && res.result) {
        this.allOrders.set(res.result);
      } else {
        this.allOrders.set([]);
      }
    });
  }


  // cancelOrder(orderId: string) {
  //   const data = {
  //     orderId: orderId,
  //     cancelledComments: '',
  //     cancelledReason: ''
  //   };

  //   this.apiService.commonApi(Apiconfig.cancelOrder.method, Apiconfig.cancelOrder.url, data).subscribe((res: any) => {
  //     if (res?.status == 1) {
  //       this.notification.success(res.message)
  //       this.fetchOrdersByTab(this.activeTab());
  //       this.openedMenuId.set(null);

  //     } else {
  //       this.notification.error(res.message)

  //     }
  //   });
  // }

  reSchedule(order_id: string, pickUpdate: any, pickUpSlot: any) {
    const data = {
      _id: order_id,
      pickUpDate: pickUpdate,
      pickUpSlot: pickUpSlot
    };

    this.apiService.commonApi(Apiconfig.reSchedule.method, Apiconfig.reSchedule.url, data).subscribe((res: any) => {
      if (res?.status == 1) {
        this.notification.success(res.message)

        this.fetchOrdersByTab(this.activeTab());
        this.openedMenuId.set(null);

      } else {
        this.notification.error(res.message)

      }
    });
  }


  openReschedulePopup(order: any) {
    this.selectedOrderId = order._id;
    this.generatePickupDates();
    this.selectedDate = null;
    this.selectedSlot = '';
    this.showReschedulePopup.set(true);
  }

  generatePickupDates(): void {
    const today = new Date();
    this.pickupDates = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() + i + 1);
      return date;
    });
  }

  selectPickupDate(date: Date) {
    this.selectedDate = date;
  }

  selectSlot(slot: string) {
    this.selectedSlot = slot;
  }

  submitReschedule() {
    if (!this.selectedDate || !this.selectedSlot) return;

    this.reSchedule(
      this.selectedOrderId,
      this.selectedDate.toISOString(),
      this.selectedSlot
    );
    this.showReschedulePopup.set(false);
  }

  // confirmCancelOrder() {
  //   const orderId = this.cancelOrderId();
  //   if (orderId) {
  //     this.cancelOrder(orderId);
  //   }
  //   this.showCancelPopup.set(false);
  //   this.cancelOrderId.set(null);
  // }


  confirmCancelOrder() {
    const orderId = this.cancelOrderId();
    if (!orderId || !this.cancelledReason) {
      this.notification.error('Please select a reason to cancel.');
      return;
    }

    const data: any = {
      orderId: orderId,
      cancelledReason: this.cancelledReason,
      cancelledComments: this.cancelledComments || ''
    };

    // If reason requires expectation, include it
    if (this.cancelledReason === 'Not Satisfied with the Price' && this.customerExpectation) {
      data.customerExpectation = this.customerExpectation;
    }

    this.apiService.commonApi(Apiconfig.cancelOrder.method, Apiconfig.cancelOrder.url, data).subscribe((res: any) => {
      if (res?.status == 1) {
        this.notification.success(res.message);
        this.fetchOrdersByTab(this.activeTab());
        this.openedMenuId.set(null);
      } else {
        this.notification.error(res.message);
      }
      this.closeCancelPopup(); // Always close
    });
  }

  closeCancelPopup() {
    this.showCancelPopup.set(false);
    this.cancelOrderId.set(null);
    this.cancelledReason = '';
    this.cancelledComments = '';
    this.customerExpectation = null;
    this.openedMenuId.set(null);

  }


  getLastReschedule(history: any[]) {
    const reschedules = history.filter(h => h.message === 'ReScheduled');
    return reschedules[reschedules.length - 1]; // last one
  }

  getOlderReschedules(history: any[]) {
    const reschedules = history.filter(h => h.message === 'ReScheduled');
    return reschedules.slice(0, -1); // all except last
  }

  toggleReschedules(orderId: string) {
    this.expandedReschedules[orderId] = !this.expandedReschedules[orderId];
  }

  hasRescheduled(order: any): boolean {
  return order.history?.some((h: any) => h.message === 'ReScheduled');
}

getFilteredHistory(order: any) {
  return order.history?.filter((h: any) => h.message !== 'ReScheduled') || [];
}


}
