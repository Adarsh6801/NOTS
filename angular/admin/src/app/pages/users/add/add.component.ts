import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxIntlTelInputModule, CountryISO, PhoneNumberFormat, SearchCountryField } from 'ngx-intl-tel-input';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, Routes } from '@angular/router';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { NotificationService } from 'src/app/service/notification.service';
import { environment } from 'src/environments/environment';
import { ImageCroppedEvent, ImageCropperModule } from 'ngx-image-cropper';
@Component({
  selector: 'app-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxIntlTelInputModule, PageTitleComponent, ImageCropperModule],
  templateUrl: './add.component.html',
  styles: ``
})
export class AddComponent implements OnInit {
  riderForm: FormGroup;
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  PhoneNumberFormat = PhoneNumberFormat;
  editMode: boolean = false;
  userId: string | null = null;
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  isSubmitting: boolean = false;
  phoneCountryISO: CountryISO = CountryISO.India;
  altPhoneCountryISO: CountryISO = CountryISO.India;
  showCropper: boolean = false;
  imageToCrop: string | undefined = undefined;
  croppedImage: string | null = null;
  userData: any;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private ApiService: ApiService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private notification: NotificationService
  ) {
    this.riderForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      phoneNumber: ['', [Validators.required]],
      phoneNumberCode: [''],
      altPhoneNumber: ['', [Validators.required]],
      altPhoneNumberCode: [''],
      email: ['', [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)]],
      status: ['active', [Validators.required]],
      image: [null]


    });
    this.route.params.subscribe(params => {
      this.userId = params['id'] || null;
      this.editMode = !!this.userId;
    });
    this.getUserData()
    const state = history.state;
    if (state && state.rowData) {
      const data = state.rowData;
      this.editMode = true;
      this.userId = data._id;







      if (data.image) {
        this.imagePreview = data.image ? `${environment.s3url}${data.image}` : null;
      }
      this.riderForm.get('phoneNumber')?.markAsTouched();
      this.riderForm.get('phoneNumber')?.updateValueAndValidity();
      this.riderForm.get('altPhoneNumber')?.markAsTouched();
      this.riderForm.get('altPhoneNumber')?.updateValueAndValidity();

      this.cdr.markForCheck();
    }


    // this.route.params.subscribe(res => {

    //   if (res && res['id']) {
    //     this.userId = res['id']
    //   }
    // })
  }

  ngOnInit() {


    setTimeout(() => {
      console.log("this.userData", this.userData)
      const phoneCountryCode = this.userData?.phone?.code || '+91';
      const altPhoneCountryCode = this.userData?.altPhone?.altcode || '+91';

      this.phoneCountryISO = this.getCountryISOFromDialCode(phoneCountryCode);
      this.altPhoneCountryISO = this.getCountryISOFromDialCode(altPhoneCountryCode);
      this.riderForm.patchValue({
        firstName: this.userData.firstName || '',
        lastName: this.userData.lastName || '',
        phoneNumber: this.userData.phone.number.toString() || '',
        phoneNumberCode: phoneCountryCode,
        altPhoneNumber: this.userData?.altPhone && this.userData?.altPhone?.altnumber ? this.userData?.altPhone?.altnumber.toString() : '',
        altPhoneNumberCode: altPhoneCountryCode,
        email: this.userData.email || '',
        status: this.userData.status == 1 ? 'active' : 'inactive'
      });
    }, 500);

  }

  private getCountryISOFromDialCode(dialCode: string): CountryISO {
    const countryMap: { [key: string]: CountryISO } = {
      '+1': CountryISO.UnitedStates,
      '+44': CountryISO.UnitedKingdom,
      '+91': CountryISO.India,
    };
    return countryMap[dialCode] || CountryISO.India;
  }

  onPhoneNumberChange(event: any, controlName: string) {
    if (event && event.number) {
      this.riderForm.patchValue({
        [controlName]: {
          number: event.number,
          dialCode: event.dialCode,
          countryCode: event.countryCode
        },
        [`${controlName}Code`]: event.dialCode || ''
      });
      if (controlName === 'phoneNumber') {
        this.phoneCountryISO = event.countryCode || CountryISO.India;
      } else if (controlName === 'altPhoneNumber') {
        this.altPhoneCountryISO = event.countryCode || CountryISO.India;
      }
    } else {
      this.riderForm.patchValue({
        [controlName]: '',
        [`${controlName}Code`]: ''
      });
    }
    this.cdr.markForCheck();
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      if (file.size > 2 * 1024 * 1024) {
        alert('Image is too large. Please select a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        this.imageToCrop = reader.result as string;
        this.showCropper = true;
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    console.log(event, 'eventttttt');
    console.log(event.base64, 'event.base64event.base64');


    this.croppedImage = event.base64 || null;
    // Convert base64 to File
    if (this.croppedImage) {
      fetch(this.croppedImage)
        .then(res => res.blob())
        .then(blob => {
          this.selectedImage = new File([blob], 'cropped-image.jpg', { type: 'image/jpeg' });
        });
    }
  }

  imageLoaded() {
    // Image loaded successfully
  }

  cropperReady() {
    // Cropper is ready
  }

  loadImageFailed() {
    this.notification.showColoredNotification(
      'Failed to load image',
      'top-end',
      5000,
      true,
      'danger'
    );
  }

  saveCroppedImage() {
    console.log(this.croppedImage, 'kkkkkkkkkkkkkk');

    if (this.croppedImage) {
      this.imagePreview = this.croppedImage;
      this.showCropper = false;
      this.cdr.markForCheck();
    }
  }

  cancelCrop() {
    this.showCropper = false;
    this.imageToCrop = undefined;
    this.croppedImage = null;
    this.selectedImage = null;
    this.cdr.markForCheck();
  }

  onSubmit() {
    if (this.riderForm.invalid) {
      this.riderForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formData = new FormData();
    const formValue = this.riderForm.value;

    formData.append('firstName', formValue.firstName);
    formData.append('lastName', formValue.lastName);
    formData.append('phoneNumber', formValue.phoneNumber?.number || '');
    formData.append('phoneNumberCode', formValue.phoneNumber?.dialCode || '');
    formData.append('altPhoneNumber', formValue.altPhoneNumber?.number || '');
    formData.append('altPhoneNumberCode', formValue.altPhoneNumber?.dialCode || '');
    formData.append('email', formValue.email);
    formData.append('status', formValue.status);
    if (this.userId) {
      formData.append('_id', this.userId);
    }
    if (this.selectedImage) {
      formData.append('userProfileImg', this.selectedImage);
    }

    this.ApiService.CommonApi(Apiconfig.saveUser.method, Apiconfig.saveUser.url, formData).subscribe(res => {
      if (res && res.status === 1) {
        this.notification.showColoredNotification(
          res.message,
          'top-end',
          5000,
          true,
          'success'
        );
        if (!this.editMode) {
          this.riderForm.reset();
          this.imagePreview = null;
          this.selectedImage = null;
          this.phoneCountryISO = CountryISO.India;
          this.altPhoneCountryISO = CountryISO.India;
        }
        this.router.navigate(['/app/users'])
      } else {
        this.notification.showColoredNotification(
          res.message,
          'top-end',
          5000,
          true,
          'danger'
        );
      }
      this.isSubmitting = false;
      this.cdr.markForCheck();
    });
  }


  getUserData() {

    this.ApiService.CommonApi(Apiconfig.userDetail.method, Apiconfig.userDetail.url, { id: this.userId }).subscribe(res => {

      if (res && res.status == 1) {

        this.userData = res.result
      }


    })

  }
}