import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { Apiconfig } from '../../core/helpers/apiConfig';




@Component({
  selector: 'app-booking-rider',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-rider.component.html',
  styleUrl: './booking-rider.component.scss'
})
export class BookingRiderComponent {
  formData = {
    name: '',
    email: '',
    phone: '',
    altPhone: '',
    state: '',
    district: '',
    address: '',
    experience: null
  };

  formErrors: { [key: string]: string } = {};

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private ApiService: ApiService,
    private notification: NotificationService
  ) { }

  submitForm() {
  this.formErrors = {};
  let hasError = false;

  if (!this.formData.name.trim()) {
    this.formErrors['name'] = 'Name is required';
    hasError = true;
  }

  if (!(this.formData.phone + '').trim()) {
    this.formErrors['phone'] = 'Mobile Number is required';
    hasError = true;
  } else if (!/^\d{10}$/.test(this.formData.phone + '')) {
    this.formErrors['phone'] = 'Mobile number must be 10 digits';
    hasError = true;
  }

  if (!this.formData.email.trim()) {
    this.formErrors['email'] = 'Email Address is required';
    hasError = true;
  } else if (!this.validateEmail(this.formData.email)) {
    this.formErrors['email'] = 'Enter a valid email address';
    hasError = true;
  }

  if (!this.formData.address.trim()) {
    this.formErrors['address'] = 'Address is required';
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

  // ✅ MOVE THIS ABOVE the hasError check
  if (
    this.formData.experience === null ||
    this.formData.experience === undefined ||
    (this.formData.experience + '').trim() === ''
  ) {
    this.formErrors['experience'] = 'Experience is required';
    hasError = true;
  } else if (isNaN(this.formData.experience) || Number(this.formData.experience) < 0) {
    this.formErrors['experience'] = 'Experience must be a non-negative number';
    hasError = true;
  }

  // ✅ now this will check all errors including experience
  if (hasError) {
    this.notification.error('Please fill all required fields correctly.');
    return;
  }

  this.ApiService.commonApi(
    Apiconfig.becomeARider.method,
    Apiconfig.becomeARider.url,
    this.formData
  ).subscribe({
    next: () => {
      this.notification.success('Form submitted successfully!');
      this.resetForm();
      // this.router.navigate(['/']);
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
      name: '',
      email: '',
      phone: '',
      altPhone: '',
      state: '',
      district: '',
      address: '',
      experience: null
    };
  }


  validateField(field: string): void {
    switch (field) {
      case 'address':
        if (!this.formData.address.trim()) {
          this.formErrors['address'] = 'Address is required';
        } else {
          delete this.formErrors['address'];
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

      case 'experience':
        if (
          this.formData.experience === null ||
          this.formData.experience === undefined ||
          (this.formData.experience + '').trim() === ''
        ) {
          this.formErrors['experience'] = 'Experience is required';
        } else if (isNaN(this.formData.experience) || Number(this.formData.experience) < 0) {
          this.formErrors['experience'] = 'Experience must be a non-negative number';
        } else {
          delete this.formErrors['experience'];
        }
        break;

    }
  }

}
