import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { CountryISO, NgxIntlTelInputModule, PhoneNumberFormat, SearchCountryField } from 'ngx-intl-tel-input';
import { NotificationService } from '../../core/services/notification.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-my-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxIntlTelInputModule],
  templateUrl: './my-account.component.html',
  styleUrl: './my-account.component.scss'
})
export class MyAccountComponent implements OnInit {
  userForm!: FormGroup;
  user: any = '';
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  PhoneNumberFormat = PhoneNumberFormat;
  preferredCountries: CountryISO[] = [CountryISO.India];
  preferredCountrieslogin: CountryISO[] = [CountryISO.India, CountryISO.India];
  phoneForm = new FormGroup({
    phone: new FormControl(undefined)
  });

   selectedFile: File | null = null;
  avatarPreview: string | ArrayBuffer | null = null;

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private apiService = inject(ApiService);
  private notification = inject(NotificationService);

  ngOnInit(): void {
    this.userForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: [undefined, Validators.required],
      altPhone: [undefined]
    });

    this.userService.user$.subscribe((user) => {
      this.user = user;
           this.avatarPreview = user?.image ?  environment.s3Profileurl+user.image  : null;

      if (user) {
        const phoneValue = user.phone?.number ? {
          number: user.phone.number.toString(),
          internationalNumber: `${user.phone.code}${user.phone.number}`,
          nationalNumber: user.phone.number.toString(),
          e164Number: `${user.phone.code}${user.phone.number}`,
          countryCode: 'in', // Assuming 'in' for India based on your preferredCountries
          dialCode: user.phone.code.replace('+', '')
        } : undefined;

        const altPhoneValue = user.altPhone?.altnumber ? {
          number: user.altPhone.altnumber.toString(),
          internationalNumber: `${user.altPhone.altcode}${user.altPhone.altnumber}`,
          nationalNumber: user.altPhone.altnumber.toString(),
          e164Number: `${user.altPhone.altcode}${user.altPhone.altnumber}`,
          countryCode: 'in', // Assuming 'in' for India
          dialCode: user.altPhone.altcode.replace('+', '')
        } : undefined;

        this.userForm.patchValue({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          phone: phoneValue,
          altPhone: altPhoneValue
        });
      }
    });
  }


  // Method to handle file selection
 onFileChange(event: any): void {
  const file = event.target.files[0];
  if (file) {
    const maxSizeInMB = 1;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

    if (file.size > maxSizeInBytes) {
      this.notification.error(`File size exceeds ${maxSizeInMB}MB. Please upload a smaller image.`, 'Upload Error');
      return;
    }

    this.selectedFile = file;
    this.userForm.patchValue({ avatar: file });

    // Optional: show a preview
    const reader = new FileReader();
    reader.onload = () => {
      this.avatarPreview = reader.result;
    };
    reader.readAsDataURL(file);
  }
}


  
 onSubmit() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      this.notification.error('Invalid entry', 'Profile Update');
      return;
    }

    // Use FormData to send the file and other data
    const formData = new FormData();

    // Append the user ID
    formData.append('userId', this.user._id);

    // Append text fields from the form
    formData.append('firstName', this.userForm.get('firstName')?.value);
    formData.append('lastName', this.userForm.get('lastName')?.value);
    formData.append('email', this.userForm.get('email')?.value);

    // Handle the ngx-intl-tel-input objects
    const phoneData = this.userForm.get('phone')?.value;
    const altPhoneData = this.userForm.get('altPhone')?.value;

    if (phoneData) {
        const phone = {
            code: phoneData.dialCode || '+91',
            number: phoneData.number.toString().replace(/\s/g, '') || ''
        };
        formData.append('phone', JSON.stringify(phone));
    }

    if (altPhoneData && altPhoneData.number) {
       const altPhone = {
            altcode: altPhoneData.dialCode || '+91',
            altnumber: altPhoneData.number.toString().replace(/\s/g, '') || ''
       };
       formData.append('altPhone', JSON.stringify(altPhone));
    }
    
    // **Append the avatar image with the key 'image'**
    if (this.selectedFile) {
      formData.append('image', this.selectedFile, this.selectedFile.name);
    }

    // Your apiService must be able to send FormData.
    // The browser will automatically set the 'Content-Type' to 'multipart/form-data'.
    this.apiService.commonApi(Apiconfig.updateUser.method, Apiconfig.updateUser.url, formData).subscribe((res: any) => {
      if (res && res.status) {
        this.userService.setUser(res.userdata.result);
        this.notification.success(res.message, 'Profile Update');
      } else {
        this.notification.error(res.message, 'Profile Update');
      }
    });
  }


}
