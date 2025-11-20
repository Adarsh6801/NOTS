import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, Inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, NgForm, ReactiveFormsModule, Validators } from '@angular/forms';
import { CountryISO, NgxIntlTelInputModule, PhoneNumberFormat, SearchCountryField } from 'ngx-intl-tel-input';
import { PhoneNumberUtil } from 'google-libphonenumber';
import { ApiService } from '../core/services/api.service';
import { Apiconfig } from '../core/helpers/apiConfig';
import { ActivatedRoute, Router } from '@angular/router';
import { TokenService } from '../core/services/token.service';
import { UserService } from '../core/services/user.service';
import { NotificationService } from '../core/services/notification.service';

const phoneNumberUtil = PhoneNumberUtil.getInstance();

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgxIntlTelInputModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  @ViewChild('loginForm') form!: NgForm;
  @ViewChild('otp1') otp1?: ElementRef;
  @ViewChild('otp2') otp2?: ElementRef;
  @ViewChild('otp3') otp3?: ElementRef;
  @ViewChild('otp4') otp4?: ElementRef;
  @ViewChild('otp5') otp5?: ElementRef;
  @ViewChild('otp6') otp6?: ElementRef;
  @ViewChild('otpInput1') otpInput1?: ElementRef;

  isBrowser: boolean = false;

  separateDialCode: boolean = false;
  showotpform: boolean = false;
  showregistrationform: boolean = false;
  loginsubmitted: boolean = false;
  loginForm: FormGroup;
  logotpRequested: boolean = false;
  validphonenumber: boolean = false;
  code: any;
  logincountdown = 15;
  logcountdownInterval: any;
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  PhoneNumberFormat = PhoneNumberFormat;
  preferredCountries: CountryISO[] = [CountryISO.India];
  preferredCountrieslogin: CountryISO[] = [CountryISO.India, CountryISO.India];
  phoneForm = new FormGroup({
    phone: new FormControl(undefined)
  });
  phoneNo: any;
  shouldFocus = false;
  loginotp1: any;
  loginotp2: any;
  loginotp3: any;
  loginotp4: any;
  loginotp5: any;
  loginotp6: any;
  otpForm!: FormGroup;
  signupForm!: FormGroup;
  userId: any;
  tempUser: any;
  returnUrl: string = '/';
  constructor(
    private formBuilder: FormBuilder,
    private apiservice: ApiService,
    private router: Router,
    private tokenService: TokenService,
    private userService: UserService,
    private route: ActivatedRoute,
    private notification: NotificationService,

    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.loginForm = this.formBuilder.group({
      phoneNum: [undefined, Validators.required],
    });
  }
  ngOnInit(): void {
    const user = this.userService.getUser();
    this.tempUser = this.userService.getTempUser()

    this.route.queryParamMap.subscribe(params => {
      this.returnUrl = params.get('returnUrl') || '/';
    });


    // if (this.userService.isLoggedIn()) {
    //   if (this.isBrowser) {
    //     this.router.navigateByUrl('/');
    //   }
    // }

    this.otpForm = this.formBuilder.group({
      loginotp1: ['', Validators.required],
      loginotp2: ['', Validators.required],
      loginotp3: ['', Validators.required],
      loginotp4: ['', Validators.required],
      loginotp5: ['', Validators.required],
      loginotp6: ['', Validators.required],
    });


    this.signupForm = this.formBuilder.group({
      firstName: [
        '',
        [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(30),
          Validators.pattern(/^[a-zA-Z\s]+$/), // Only letters and spaces
        ],
      ],
      lastName: [
        '',
        [
          // Validators.required,
          // Validators.minLength(1),
          Validators.maxLength(30),
          Validators.pattern(/^[a-zA-Z\s]+$/),
        ],
      ],
      phone: [undefined, Validators.required],
      altphone: [undefined],
      email: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
      ]]
    });

  }


  phoneNumber(event: any) {
    if (!this.isBrowser) return;

    const phoneCtrl = this.loginForm.get('phoneNum');
    if (phoneCtrl?.value?.number?.length > 3) {
      const number = phoneNumberUtil.parseAndKeepRawInput(phoneCtrl?.value.number, phoneCtrl?.value.countryCode);
      phoneCtrl?.setValue(phoneNumberUtil.formatInOriginalFormat(number, phoneCtrl.value.countryCode));
    }

  }

  onFormSubmit() {
    const phoneControl = this.loginForm.get('phoneNum');
    this.loginsubmitted = true;

    if (phoneControl?.valid) {
      this.logstartCountdown();

      const phoneNumber = phoneControl.value.number.replace(/\s/g, '');
      const code = phoneControl.value.dialCode;
      this.code = code;
      this.phoneNo = phoneNumber;

      const data = {
        code: code,
        phoneNumber: phoneNumber

      };

      this.apiservice
        .commonApi<any>(Apiconfig.sendotp.method, Apiconfig.sendotp.url, data)
        .subscribe({
          next: (res) => {
            if (res && res.status === 1) {
              this.notification.success(res.message || 'OTP sent successfully');

              this.showotpform = true;
            } else {
              this.notification.error('Send OTP failed');

              console.warn('Send OTP failed:', res.message || 'Unknown error');
            }
          },
          error: (err) => {
            this.notification.error('Error sending OTP');

            console.error('Error sending OTP:', err);
          }
        });
    } else {
      this.validphonenumber = true;
    }
  }


  logstartCountdown() {
    if (!this.isBrowser) return;

    clearInterval(this.logcountdownInterval);
    this.logcountdownInterval = setInterval(() => {
      if (this.logincountdown > 0) {
        this.logincountdown--;
      } else {
        clearInterval(this.logcountdownInterval);
      }
    }, 1000);
  }

  showOtp() {
    if (!this.isBrowser) return;

    this.shouldFocus = true;
    if (this.otpInput1) {
      this.otpInput1.nativeElement.focus();
    }
  }

  logonOtpInput(event: any, index: number) {
    if (!this.isBrowser) return;

    const input = event.target.value;

    if (event.key === 'Backspace') {
      if (input.length === 0 && index > 1) {
        const previousInput = document.getElementById(`loginotp${index - 1}`);
        if (previousInput) {
          (previousInput as HTMLInputElement).focus();
        }
      }
      return;
    }

    if (input.length === 1) {
      const nextInput = document.getElementById(`loginotp${index + 1}`);
      if (nextInput) {
        (nextInput as HTMLInputElement).focus();
      }
    }

    const otp1 = this.otpForm?.get('loginotp1')?.value;
    const otp2 = this.otpForm?.get('loginotp2')?.value;
    const otp3 = this.otpForm?.get('loginotp3')?.value;
    const otp4 = this.otpForm?.get('loginotp4')?.value;
    const otp5 = this.otpForm?.get('loginotp5')?.value;
    const otp6 = this.otpForm?.get('loginotp6')?.value;

    if (otp1 && otp2 && otp3 && otp4 && otp5 && otp6) {

      this.verifyOtp();
    }
  }

  verifyOtp(): void {
    const otp1 = this.otpForm?.get('loginotp1')?.value;
    const otp2 = this.otpForm?.get('loginotp2')?.value;
    const otp3 = this.otpForm?.get('loginotp3')?.value;
    const otp4 = this.otpForm?.get('loginotp4')?.value;
    const otp5 = this.otpForm?.get('loginotp5')?.value;
    const otp6 = this.otpForm?.get('loginotp6')?.value;

    const enteredOtp = `${otp1}${otp2}${otp3}${otp4}${otp5}${otp6}`;

    // ✅ Check if OTP is incomplete or empty
    if (!otp1 || !otp2 || !otp3 || !otp4 || !otp5 || !otp6 || enteredOtp.length < 6) {
      this.notification.error('OTP is required');
      return;
    }

    const data = {
      code: this.code,
      phoneNumber: this.phoneNo,
      otp: enteredOtp,
      tempUserKey: this.tempUser ? this.tempUser._id : null
    };

    this.apiservice.commonApi<any>(Apiconfig.verifyOtp.method, Apiconfig.verifyOtp.url, data).subscribe({
      next: (res) => {
        if (res.status === 1) {
          this.userService.setUser(res.result);
          this.tokenService.saveToken(res.token);
          this.userId = res.result._id;
          this.updateLocationFromTempUser();

          this.userService.triggerResetLocation();

          if (this.isBrowser) {
            this.notification.success('Logged in Successfully');
            this.router.navigateByUrl(this.returnUrl);
          }
        } else if (res.status === 7) {
          this.showregistrationform = true;
          this.userId = res.result._id;
          this.tokenService.saveToken(res.token);

          // ✅ Set the phone number in signup form and disable the control
          const phoneData = res.result.phone;
          const formattedPhone = {
            number: phoneData.number.toString(),
            dialCode: phoneData.code,
            countryCode: phoneData.code.replace('+', '')
          };

          this.signupForm.get('phone')?.setValue(formattedPhone);
          this.signupForm.get('phone')?.disable();
        } else {
          this.notification.error('Invalid OTP');
          console.error('OTP verification failed:', res.message);
        }
      },
      error: (err) => {
        this.notification.error('Error verifying OTP');
        console.error('Error verifying OTP:', err);
      }
    });
  }




  logrestartOTPRequest() {
    if (this.logincountdown === 0) {
      this.logincountdown = 15;
      this.logstartCountdown();
      this.loginitiateOTPRequest()
    }
  }


  loginitiateOTPRequest() {
    const phoneControl = this.loginForm.get('phoneNum');
    this.loginsubmitted = true;

    if (phoneControl?.valid) {
      this.logstartCountdown();

      const phoneNumber = phoneControl.value.number.replace(/\s/g, '');
      const code = phoneControl.value.dialCode;
      this.code = code;
      this.phoneNo = phoneNumber;

      const data = {
        code: code,
        phoneNumber: phoneNumber

      };

      this.apiservice
        .commonApi<any>(Apiconfig.sendotp.method, Apiconfig.sendotp.url, data)
        .subscribe({
          next: (res) => {
            if (res && res.status === 1) {
              this.showotpform = true;
              this.notification.success(res.message || 'OTP sent successfully');

            } else {
              this.notification.error('Send OTP failed');

              console.warn('Send OTP failed:', res.message || 'Unknown error');
            }
          },
          error: (err) => {
            this.notification.error('Error sending OTP');

            console.error('Error sending OTP:', err);
          }
        });
    } else {
      this.validphonenumber = true;
    }
  }


  onSignupSubmit() {
    const token = this.tokenService.getToken();

    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.notification.error('Please fill all required fields correctly');
      return;
    }

    const formValue = this.signupForm.getRawValue();

    const data: any = {
      firstName: formValue.firstName,
      phone: {
        number: formValue.phone.number.replace(/\s/g, ''),
        code: formValue.phone.dialCode,
      },
      email: formValue.email,
      userId: this.userId
    };

    // Optional: include lastName only if present
    if (formValue.lastName?.trim()) {
      data.lastName = formValue.lastName.trim();
    }

    // Optional: include altPhone only if number is entered
    if (formValue.altphone?.number) {
      data.altPhone = {
        altnumber: formValue.altphone.number.replace(/\s/g, ''),
        altcode: formValue.altphone.dialCode
      };
    }

    this.apiservice.commonApi(Apiconfig.userRegister.method, Apiconfig.userRegister.url, data).subscribe((res: any) => {
      if (res.status === 1) {
        this.userService.setUser(res.result);

        this.updateLocationFromTempUser();
        this.userService.triggerResetLocation();

        if (this.isBrowser) {
          this.router.navigateByUrl(this.returnUrl);
        }
      }
    });
  }


  changeMobile(): void {
    this.showotpform = false;
    // this.loginForm.get('phoneNum')?.reset(); // Optional: Clear number
    this.loginsubmitted = false;
    this.validphonenumber = false;
  }


  navigate = (path: string) => {
    this.router.navigate([path]);
  };


  updateLocationFromTempUser() {
    const tempUser = this.tempUser;
    const currentUser = this.userService.getUser();

    if (!tempUser || !currentUser) return;

    if (tempUser.pincodeId && tempUser.stateId) {
      const payload = {
        userId: currentUser._id,
        pincode: tempUser.pincode,
        pincodeId: tempUser.pincodeId,
        stateId: tempUser.stateId,
        state: tempUser.state,
        pinCodeName: tempUser.pinCodeName,
      };

      this.apiservice.commonApi<any>(Apiconfig.updateUserLocation.method, Apiconfig.updateUserLocation.url, payload)
        .subscribe((res) => {
          if (res?.status) {
            this.userService.setUser(res.userdata?.result || res.userdata);
          }
        });
    }
  }


}
