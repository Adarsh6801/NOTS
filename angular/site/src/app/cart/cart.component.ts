import { Component, OnInit } from '@angular/core';
import { Apiconfig } from '../core/helpers/apiConfig';
import { environment } from '../../environments/environment';
import { UserService } from '../core/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule,],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements OnInit {
  // modelSlug: string = '';
  // variantSlug: string = '';
  // selectedVariant: any = null;

  s3url: string = environment.s3url;
  user: any;
  userId: string = '';
  cartItems: any[] = [];


  constructor(
    private userService: UserService,
    private route: Router,
    private activeRoute: ActivatedRoute,
    private apiService: ApiService,
    private notification: NotificationService,

  ) { }

  ngOnInit(): void {
    this.userService.user$.subscribe((user) => {
      this.user = user;
      if (this.user) {
        this.userId = this.user._id
      } else {
        this.userId = 'asdasdasdnajbdjadjbkjasbdjabsd'
      }

      this.cartList()

    });

  }



  cartList() {
    const data = {
      userId: this.userId,
    };

    this.apiService.commonApi(Apiconfig.cartList.method, Apiconfig.cartList.url, data)
      .subscribe((res: any) => {
        if (res?.status && res.result?.length) {
          this.cartItems = res.result;
        }
      });
  }

  // deleteCart(cartId: string) {
  //   const data = {
  //     userId: this.userId,
  //     cartId: cartId
  //   };

  //   this.apiService.commonApi(Apiconfig.delteCart.method, Apiconfig.delteCart.url, data)
  //     .subscribe((res: any) => {
  //       if (res?.status) {
  //         this.notification.success('Gadget removed from cart succesfully')
  //         this.cartList(); // Refresh the list
  //       } else {
  //         this.notification.error('Erorr')

  //       }
  //     });
  // }


  continueToSell(item: any): void {
    const modelSlug = item.model.modelSlug;
    const variantSlug = item.variant.variantSlug;
    const gadgetSlug = item.model.gadgetData.slug;

    this.route.navigate(['/brands/estimation'], {
      queryParams: {
        model: modelSlug,
        variant: variantSlug,
        gadget: gadgetSlug
      }
    });
  }

}
