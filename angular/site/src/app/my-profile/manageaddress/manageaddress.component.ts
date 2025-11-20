import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../core/services/user.service';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { CountryISO, NgxIntlTelInputModule, PhoneNumberFormat, SearchCountryField } from 'ngx-intl-tel-input';
import { NotificationService } from '../../core/services/notification.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-manageaddress',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxIntlTelInputModule],
  templateUrl: './manageaddress.component.html',
  styleUrl: './manageaddress.component.scss'
})
export class ManageaddressComponent implements OnInit {
  user: any = '';
  addressList: any[] = [];
  selectedAddressId: string = '';
  addressForm!: FormGroup;
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  PhoneNumberFormat = PhoneNumberFormat;
  preferredCountries: CountryISO[] = [CountryISO.India];
  preferredCountrieslogin: CountryISO[] = [CountryISO.India, CountryISO.India];
  booking: boolean = false
  addressFromBooking: String = ''
  returnUrl: string = '/';
  statedata: any;
  constructor(
    private userService: UserService,
    private apiService: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
    private router: Router,
    private route: ActivatedRoute,
  ) {

    const state = history.state;
    this.booking = state?.booking || false;
    this.addressFromBooking = state?.addressId || '';
    this.statedata = state?.statedata || '';
  }

  ngOnInit(): void {
    // const nav = this.router.getCurrentNavigation();

    // this.booking = nav?.extras?.state?.['booking'] || false;
    // this.addressFromBooking = nav?.extras?.state?.['addressId'] || '';



    this.user = this.userService.getUser();
    if (!this.user) return;

    this.route.queryParamMap.subscribe(params => {
      this.returnUrl = params.get('returnUrl') || '/pickup';
    });

    this.initForm();
    this.getAddressList();
  }

  initForm() {
    this.addressForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: [''],
      pincode: ['', Validators.required],
      locality: ['', Validators.required],
      addressArea: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      mobNumber: [undefined, [Validators.required]]

    });
  }

  getAddressList(): void {
    const data = { userId: this.user._id };
    this.apiService.commonApi(Apiconfig.getAddressList.method, Apiconfig.getAddressList.url, data)
      .subscribe((res: any) => {
        if (res && res.status) {
          this.addressList = res.result;

          // 👉 If addressFromBooking exists, prefill the form
          if (this.addressFromBooking) {
            const targetAddress = this.addressList.find(a => a._id === this.addressFromBooking);
            if (targetAddress) {
              this.patchAddress(targetAddress);
            }
          }
        }
      });
  }

  patchAddress(address: any) {
    this.selectedAddressId = address._id;

    const mobNumberValue = address.mobNumber?.number ? {
      number: address.mobNumber.number.toString(),
      internationalNumber: `${address.mobNumber.code}${address.mobNumber.number}`,
      nationalNumber: address.mobNumber.number.toString(),
      e164Number: `${address.mobNumber.code}${address.mobNumber.number}`,
      countryCode: 'in', // Assuming 'in' for India, adjust if your app supports multiple countries
      dialCode: address.mobNumber.code ? address.mobNumber.code.replace('+', '') : '91' // Remove '+' for dialCode
    } : undefined;

    this.addressForm.patchValue({
      firstName: address.firstName || '',
      lastName: address.lastName || '',
      pincode: address.pincode || '',
      locality: address.locality || '',
      addressArea: address.addressArea || '',
      city: address.city || '',
      state: address.state || '',
      mobNumber: mobNumberValue
    });
  }

  resetForm() {
    this.addressForm.reset();
    this.selectedAddressId = '';
  }

  onSubmit() {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }

    const formValue = this.addressForm.value;
    const phoneValue = this.addressForm.controls['mobNumber'].value;

    if (formValue.pincode) {
      formValue.pincode = formValue.pincode.toString().trim().replace(/\s+/g, '');
    }

    const data = {
      ...formValue,
      mobNumber: {
        number: phoneValue?.number.toString().replace(/\s/g, '') || '',
        code: phoneValue?.dialCode || ''
      },
      userId: this.user._id
    };

    if (this.selectedAddressId) {
      data['addressId'] = this.selectedAddressId;
    }

    this.apiService.commonApi(Apiconfig.updateAddress.method, Apiconfig.updateAddress.url, data)
      .subscribe((res: any) => {
        if (res && res.status == 1) {
          this.notification.success('Address saved successfully', 'Address');

          if (this.booking) {
            // 👈 Go back if booking flow
            this.router.navigate([this.returnUrl], { state: this.statedata }); // Replace with actual route or use Location.back()
          } else {
            this.getAddressList();
            this.resetForm();
          }
        } else {
          this.notification.error(res.message || "Something went wrong", 'Address')

        }
      });
  }



  deleteAddress(addressId: string): void {

    const data = { addressId: addressId };
    this.apiService.commonApi(Apiconfig.deleteAddress.method, Apiconfig.deleteAddress.url, data)
      .subscribe((res: any) => {
        if (res && res.status == 1) {
          this.getAddressList();
          this.notification.success('Address deleted successfully', 'Address');

        } else {
          this.notification.error(res.message || "Something went wrong", 'Address');

        }
      });
  }


}
