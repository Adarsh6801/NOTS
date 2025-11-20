import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Apiconfig } from 'src/helpers/api-config';
import { ApiService } from 'src/app/service/api.service';
import { NotificationService } from 'src/app/service/notification.service';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
@Component({
  selector: 'app-add',
  standalone: true,
  imports: [ReactiveFormsModule, NgSelectModule, CommonModule],
  templateUrl: './add.component.html',
  styles: ``
})
export class AddComponent implements OnInit {
  couponForm: FormGroup;
  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' }
  ];
  editMode: boolean = false;
  couponId: any;
  couponData: any;

  constructor(
    private fb: FormBuilder,
    private ApiService: ApiService,
    private notification: NotificationService,
    private Router: Router,
    private route: ActivatedRoute
  ) {

    this.route.params.subscribe(res => {


      if (res && res['id']) {

        this.couponId = res['id']


      }
    })

    this.couponForm = this.fb.group({
      couponName: ['', Validators.required],
      couponCode: ['', Validators.required],
      flatAmount: ['', [Validators.required, Validators.min(0)]],
      status: ['', Validators.required]
    });

    this.getcouponData()
  }

  ngOnInit(): void {
    // Check for history.state.rowData and populate form if available
    const state = history.state;
    if (state && state.rowData) {
      this.editMode = true;
      const data = state.rowData;

    }


    setTimeout(() => {
      console.log("this.couponData", this.couponData)
      this.couponForm.patchValue({
        couponName: this.couponData.name || '',
        couponCode: this.couponData.code || '',
        flatAmount: this.couponData.amount || '',
        status: this.couponData.status === 1 ? 'active' : 'inactive'
      });
    }, 250);
  }

  onSubmit(): void {
    if (this.couponForm.invalid) {
      // 👉 Force show validation errors
      this.couponForm.markAllAsTouched();
      return;
    }

    console.log('Form Submitted', this.couponForm.value);

    if (this.couponId && this.couponId != '') {
      this.couponForm.value._id = this.couponId;
    }

    this.ApiService.CommonApi(Apiconfig.couponSave.method, Apiconfig.couponSave.url, this.couponForm.value).subscribe(res => {
      if (res && res.status === true) {
        this.notification.showColoredNotification(
          res.message,
          'top-end',
          5000,
          true,
          'success'
        );
        this.Router.navigate(['app/coupons/coupon-list']);
        this.couponForm.reset();
        this.editMode = false;
      } else {
        this.notification.showColoredNotification(
          res.message,
          'top-end',
          5000,
          true,
          'danger'
        );
      }
    });
  }


  getcouponData() {
    this.ApiService.CommonApi(Apiconfig.getCoupon.method, Apiconfig.getCoupon.url, { id: this.couponId }).subscribe(res => {


      if (res && res.status == 1) {
        this.couponData = res.result
      }

    })
  }
}