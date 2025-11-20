import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxIntlTelInputModule, CountryISO, SearchCountryField } from 'ngx-intl-tel-input';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { NotificationService } from 'src/app/service/notification.service';
import { environment } from 'src/environments/environment';
import { ImageCroppedEvent, ImageCropperModule } from 'ngx-image-cropper';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxIntlTelInputModule, PageTitleComponent, ImageCropperModule],
  templateUrl: './profile-edit.component.html',
  styles: ``
})
export class ProfileEditComponent implements OnInit {
  adminForm: FormGroup;
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  editMode: boolean = false;
  userId: string | null = null;
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  isSubmitting: boolean = false;
  phoneCountryISO: CountryISO = CountryISO.India;
  showCropper: boolean = false;
  imageToCrop: string | undefined = undefined;
  croppedImage: string | null = null;
  adminData:any
  otpVerifyPopup:boolean=false

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private ApiService: ApiService,
    private cdr: ChangeDetectorRef,
    private notification: NotificationService
  ) {
    this.adminForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      phoneNumber: ['', [Validators.required]],
      phoneNumberCode: [''],
      email: ['', [Validators.required, Validators.email]],
      image: [null]
    });

    let d = localStorage.getItem('admin');
    if (d) {

        this.adminData = JSON.parse(d);
    console.log(this.adminData,'admin dataaa');
    this.fillData()
 
    }
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      // this.userId = params['id'] || null;
      this.editMode = !!this.userId;
    });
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
      this.adminForm.patchValue({
        [controlName]: {
          number: event.number,
          dialCode: event.dialCode,
          countryCode: event.countryCode
        },
        [`${controlName}Code`]: event.dialCode || ''
      });
      if (controlName === 'phoneNumber') {
        this.phoneCountryISO = event.countryCode || CountryISO.India;
      }
    } else {
      this.adminForm.patchValue({
        [controlName]: '',
        [`${controlName}Code`]: ''
      });
    }
    this.cdr.markForCheck();
  }

  fillData(){
    this.editMode = true;
    this.userId = this.adminData._id;

    const phoneCountryCode = this.adminData?.code || '+91';
    this.phoneCountryISO = this.getCountryISOFromDialCode(phoneCountryCode);

    this.adminForm.patchValue({
      firstName: this.adminData.firstName || '',
      lastName: this.adminData.lastName || '',
      phoneNumber: this.adminData.phone.toString() || '',
      phoneNumberCode: phoneCountryCode,
      email: this.adminData.email || ''
    });

    if (this.adminData.image) {
      this.imagePreview = this.adminData.image ? `${environment.s3url}${this.adminData.image}` : null;
    }
    this.adminForm.get('phoneNumber')?.markAsTouched();
    this.adminForm.get('phoneNumber')?.updateValueAndValidity();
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
    this.croppedImage = event.base64 || null;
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

  verifyChangedNumber(){
    this.otpVerifyPopup=true

  }

  onSubmit() {
    if (this.adminForm.invalid) {
      this.adminForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    const formValue = this.adminForm.value;
    if((this.adminData.phone!=formValue.phoneNumber?.number) || (this.adminData.phone!=formValue.phoneNumber?.number) ){
      this.verifyChangedNumber()
    }

    this.isSubmitting = true;

    formData.append('firstName', formValue.firstName);
    formData.append('lastName', formValue.lastName);
    formData.append('phoneNumber', formValue.phoneNumber?.number || '');
    formData.append('phoneNumberCode', formValue.phoneNumber?.dialCode || '');
    formData.append('email', formValue.email);
    if (this.userId) {
      formData.append('_id', this.userId);
    }
    if (this.selectedImage) {
      formData.append('userProfileImg', this.selectedImage);
    }

    this.ApiService.CommonApi(Apiconfig.adminEditProfile.method, Apiconfig.adminEditProfile.url, formData).subscribe(res => {
      if (res && res.status === 1) {
        localStorage.removeItem('admin')
        let data = JSON.stringify(res.result);
        localStorage.setItem('admin', data);
        this.adminData=res.result;
        this.fillData()
        this.notification.showColoredNotification(
          res.message,
          'top-end',
          5000,
          true,
          'success'
        );
        if (!this.editMode) {
          this.adminForm.reset();
          this.imagePreview = null;
          this.selectedImage = null;
          this.phoneCountryISO = CountryISO.India;
        }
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
}