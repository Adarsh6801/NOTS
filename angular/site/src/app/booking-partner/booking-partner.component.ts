import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { Apiconfig } from '../core/helpers/apiConfig';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-booking-partner',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-partner.component.html',
  styleUrl: './booking-partner.component.scss'
})
export class BookingPartnerComponent {
  formData = {
    companyName: '',
    name: '',
    email: '',
    phone: '',
    state: '',
    district: '',
    comments: ''
  };
  formErrors: { [key: string]: string } = {};

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private ApiService: ApiService,
    private notification: NotificationService
  ) {}

  submitForm() {
  this.formErrors = {}; // Reset previous errors
  let hasError = false;

  if (!this.formData.companyName.trim()) {
    this.formErrors['companyName'] = 'Company Name is required';
    hasError = true;
  }

  if (!this.formData.name.trim()) {
    this.formErrors['name'] = 'Contact Person Name is required';
    hasError = true;
  }

  if (!this.formData.email.trim()) {
    this.formErrors['email'] = 'Email Address is required';
    hasError = true;
  } else if (!this.validateEmail(this.formData.email)) {
    this.formErrors['email'] = 'Enter a valid email address';
    hasError = true;
  }

  if (!(this.formData.phone + '').trim()) {
    this.formErrors['phone'] = 'Mobile Number is required';
    hasError = true;
  } else if (!/^\d{10}$/.test(this.formData.phone + '')) {
    this.formErrors['phone'] = 'Mobile number must be 10 digits';
    hasError = true;
  }

  if (!this.formData.state.trim()) {
    this.formErrors['state'] = 'State is required';
    hasError = true;
  }

  if (!this.formData.district.trim()) {
    this.formErrors['district'] = 'District is required';
    hasError = true;
  }

  if (hasError) {
    this.notification.error('Please fill all required fields correctly.');
    return;
  }

  // ✅ All validations passed — proceed to submit
  this.ApiService.commonApi(
    Apiconfig.becomeAPartner.method,
    Apiconfig.becomeAPartner.url,
    this.formData
  ).subscribe({
    next: (res: any) => {
      this.notification.success('Form submitted successfully!');
      this.resetForm();
      // this.router.navigate(['/']); // Optional
    },
    error: (err) => {
      this.notification.error('Submission failed. Please try again.');
      console.error('API error:', err);
    }
  });
}


  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  resetForm() {
    this.formData = {
      companyName: '',
      name: '',
      email: '',
      phone: '',
      state: '',
      district: '',
      comments: ''
    };
  }

  validateField(field: string): void {
  switch (field) {
    case 'companyName':
      if (!this.formData.companyName.trim()) {
        this.formErrors['companyName'] = 'Company Name is required';
      } else {
        delete this.formErrors['companyName'];
      }
      break;

    case 'name':
      if (!this.formData.name.trim()) {
        this.formErrors['name'] = 'Contact Person Name is required';
      } else {
        delete this.formErrors['name'];
      }
      break;

    case 'email':
      if (!this.formData.email.trim()) {
        this.formErrors['email'] = 'Email Address is required';
      } else if (!this.validateEmail(this.formData.email)) {
        this.formErrors['email'] = 'Enter a valid email address';
      } else {
        delete this.formErrors['email'];
      }
      break;

    case 'phone':
      const phone = (this.formData.phone + '').trim();
      if (!phone) {
        this.formErrors['phone'] = 'Mobile Number is required';
      } else if (!/^\d{10}$/.test(phone)) {
        this.formErrors['phone'] = 'Mobile number must be 10 digits';
      } else {
        delete this.formErrors['phone'];
      }
      break;

    case 'state':
      if (!this.formData.state.trim()) {
        this.formErrors['state'] = 'State is required';
      } else {
        delete this.formErrors['state'];
      }
      break;

    case 'district':
      if (!this.formData.district.trim()) {
        this.formErrors['district'] = 'District is required';
      } else {
        delete this.formErrors['district'];
      }
      break;
  }
}

}
