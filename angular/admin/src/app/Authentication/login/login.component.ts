import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { NotificationService } from 'src/app/service/notification.service';
import { NgIf } from '@angular/common';
import { IconModule } from 'src/app/shared/icon/icon.module';
import { UserRoleService } from 'src/app/service/user-role.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ReactiveFormsModule, NgxIntlTelInputModule, NgIf, IconModule],
    templateUrl: './login.component.html',
    styles: ``,
})
export class LoginComponent implements OnDestroy {
    loginForm: FormGroup;
    otpForm: FormGroup;
    showOtpInput = false;
    showOtp = false;
    resendTimer = 30;
    timerInterval: any;
    savedPhone: any;
    savedPhoneDisplay: string = '';
    phone_submitted: boolean = false;
    otp_submitted: boolean = false;

    // testOpt
    testOtpText: string = '';

    constructor(
        private fb: FormBuilder,
        public router: Router,
        private apiService: ApiService,
        private notification: NotificationService,
        private UserRoleService: UserRoleService,
    ) {
        // Initialize phone number form
        this.loginForm = this.fb.group({
            phone: ['', [Validators.required]],
        });

        // Initialize OTP form
        this.otpForm = this.fb.group({
            otp: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
        });
    }

    // Request OTP
    requestOtp() {
        this.phone_submitted = true;
        if (this.loginForm.valid) {
            const phoneData = this.loginForm.get('phone')?.value;
            if (!phoneData || !phoneData.e164Number) {
                this.notification.showColoredNotification('Please enter a valid phone number', 'top-end', 5000, true, 'danger');
                return;
            }

            const countryCode = phoneData.dialCode;
            const phoneNumber = phoneData.number.replace(countryCode, '').replace(/\s/g, '');

            const payload = {
                code: countryCode,
                phone: phoneNumber

            };

            this.apiService.CommonApi(Apiconfig.login.method, Apiconfig.login.url, payload).subscribe({
                next: (res) => {
                    if (res && res.status === 1) {
                        this.showOtpInput = true;
                        this.phone_submitted = false;
                        // this.testOtpText = res.otpMessage;
                        this.savedPhone = phoneData;
                        this.savedPhoneDisplay = `${countryCode} ${phoneNumber}`;
                        this.startResendTimer();
                        this.notification.showColoredNotification('OTP sent successfully', 'top-end', 5000, true, 'success');
                    } else {
                        this.phone_submitted = true;

                        this.notification.showColoredNotification(res.message || 'Failed to send OTP', 'top-end', 5000, true, 'danger');
                    }
                },
                error: () => {
                    this.phone_submitted = true;

                    this.notification.showColoredNotification('An error occurred while sending OTP', 'top-end', 5000, true, 'danger');
                },
            });
        }
    }

    // Verify OTP
    verifyOtp() {
        this.otp_submitted = true;
        if (this.otpForm.valid) {
            const phoneData = this.savedPhone;
            const otp = this.otpForm.get('otp')?.value;

            if (!phoneData || !phoneData.dialCode || !phoneData.number || !otp) {
                this.notification.showColoredNotification('Please enter a valid phone number and 4-digit OTP', 'top-end', 5000, true, 'danger');
                return;
            }

            const countryCode = phoneData.dialCode;
            const phoneNumber = phoneData.number.replace(countryCode, '').replace(/\s/g, '');

            const payload = {
                code: countryCode,
                phone: phoneNumber,
                otp: otp,
            };

            this.apiService.CommonApi(Apiconfig.verifyOtp.method, Apiconfig.verifyOtp.url, payload).subscribe({
                next: (res) => {
                    if (res && res.status === 1) {
                        this.otp_submitted = false;
                        this.UserRoleService.setUser(res.data)
                        let data = JSON.stringify(res.data);
                        localStorage.setItem('admin', data);
                        localStorage.setItem('jwt_token', res.token);

                        this.notification.showColoredNotification('Login successfully', 'top-end', 5000, true, 'success');
                        this.router.navigate(['/']);
                    } else {
                        this.otp_submitted = false;

                        this.notification.showColoredNotification(res.message.message || 'Invalid OTP', 'top-end', 5000, true, 'danger');
                    }
                },
                error: () => {
                    this.otp_submitted = false;

                    this.notification.showColoredNotification('An error occurred while verifying OTP', 'top-end', 5000, true, 'danger');
                },
            });
        } else {
            this.notification.showColoredNotification('Please enter a valid 4-digit OTP', 'top-end', 5000, true, 'danger');
        }
    }

    // Toggle OTP visibility
    toggleOtpVisibility() {
        this.showOtp = !this.showOtp;
    }

    // Start countdown timer for resend OTP
    startResendTimer() {
        this.resendTimer = 30;
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            if (this.resendTimer > 0) {
                this.resendTimer--;
            } else {
                clearInterval(this.timerInterval);
            }
        }, 1000);
    }

    // Edit phone number
    editPhoneNumber() {
        if (this.resendTimer === 0) {
            this.showOtpInput = false;
            this.showOtp = false;
            this.otpForm.reset();
        }
    }

    ngOnDestroy() {
        clearInterval(this.timerInterval);
    }
}
