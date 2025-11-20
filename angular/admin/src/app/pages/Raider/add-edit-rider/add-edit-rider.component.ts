import { Component, ViewChild, TemplateRef, ChangeDetectorRef, OnInit } from '@angular/core';
import { InputComponent } from 'src/app/components/modules/input/input.component';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { CountryISO, PhoneNumberFormat, SearchCountryField } from 'ngx-intl-tel-input';
import { BrowserModule } from '@angular/platform-browser';
// import { BsModalRef, BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { NgLabelTemplateDirective, NgOptionTemplateDirective, NgSelectComponent } from '@ng-select/ng-select';
import { NgSelectModule } from '@ng-select/ng-select';

import { NgxIntlTelInputModule } from 'ngx-intl-tel-input'
// import { PhoneNumberUtil } from 'google-libphonenumber';
import { environment } from 'src/environments/environment';
import { ImageCroppedEvent, ImageCropperModule } from 'ngx-image-cropper';

import { NotificationService } from 'src/app/service/notification.service';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { TagInputModule } from 'ngx-chips';
import { UserRoleService } from 'src/app/service/user-role.service';


@Component({
  selector: 'app-add-edit-rider',
  standalone: true,
  imports: [CommonModule, TagInputModule, ReactiveFormsModule, FormsModule, NgxIntlTelInputModule, ImageCropperModule, NgSelectModule, NgMultiSelectDropDownModule],
  templateUrl: './add-edit-rider.component.html',
  styleUrls: ['./add-edit-rider.component.scss']

})

export class AddEditRiderComponent {
  showDropDown: Boolean = false
  // autocompleteItemsAsObjects: any[] = [];
  selecteddistrictId: any
  searchTerm = '';
  filteredItems: any[] = [];
  @ViewChild('riderForm') form!: NgForm;
  riderForm!: FormGroup;
  // modalRef?: BsModalRef;
  riderEditData: any;
  phone_num: any = {
    number: '',
    code: ''
  };
  selectedState: any;
  selectedDistrict: any;
  selectedPincodes: any = [];
  stateId: any;
  // crop image
  imageChangedEvent: any;
  selectAllPinCodes: Boolean = false
  yourPictureFileName: any;
  filesvalid: boolean = false;
  document_file_picture: any;
  PictureNameView: any;
  showImagePreview: boolean = false;
  imageCropOpen: any;
  dp_file: any;
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  statusOptions = [
    { label: 'Active', value: 1 },
    { label: 'Inactive', value: 2 }
  ];

  status: any = 1;
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  PhoneNumberFormat = PhoneNumberFormat;
  states: any;
  title: any;
  viewTab: any;
  editTab: any;
  // stateId: any;
  stateName: any;
  districts: any;
  districtId: any = [];
  districtName: any = [];
  pincodes: any;
  pincodesName: any = [];
  pincodesValue: any = [];
  riderId: any;
  yourPictureFileNameView: string = ''
  getphoneNumber: any;
  phoneNumber: any;
  phoneCountryISO: CountryISO = CountryISO.India;
  altPhoneCountryISO: CountryISO = CountryISO.India;
  isSubmitting: boolean = false;
  showCropper: boolean = false;
  imageToCrop: string | undefined = undefined;
  croppedImage: string | null = null;
  showpincodeSpinner: Boolean = false
  itemsAsObjects: any = [{ id: 0, name: 'Angular', readonly: true }, { id: 1, name: 'React' }];
  addButton: boolean = false;

  // autocompleteItemsAsObjects: any[] = [
  //   { value: 'Item1', id: 0, extra: 0 },
  //   { value: 'item2', id: 1, extra: 1 },
  //   'item3'
  // ];
  constructor(
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private notification: NotificationService,
    private cdr: ChangeDetectorRef,
    private UserRoleService: UserRoleService,
    // private modalService: BsModalService,
    // private renderer: Renderer2
  ) {
    this.riderForm = this.fb.group({
      riderName: ['', [Validators.required]],
      phoneNumber: ['', [Validators.required]],
      phoneNumberCode: [''],
      status: ['active', [Validators.required]],
      district: [[], [Validators.required]],
      state: [null, [Validators.required]],
      // pincodes: [[], [Validators.required]],
      image: [null],
      chips: [[], [Validators.required]],
      search: ['']
    });
    this.riderId = this.route.snapshot.paramMap.get('id');

    this.apiService.CommonApi(Apiconfig.getState.method, Apiconfig.getState.url, {}).subscribe((result) => {

      this.states = result.result


    })


    this.UserRoleService.user$.subscribe(res => {


      if (res && res.role == 'subadmin') {
        res.privileges.forEach((c: any) => {
          if (c.name == 'Rider') {
            if (c.status === true) {
              c.children.forEach((y: any) => {
                if (y.name == 'Rider Add') {
                  if (y.status.view === true) {

                    this.addButton = false;

                    const isViewOnly =
                      y.status.view && !y.status.add && !y.status.edit && !y.status.delete;

                    if (!isViewOnly) {
                      if (y.status.add) {
                        this.addButton = true;
                      }
                    }
                  } else {
                    this.router.navigate(['/']);
                  }
                }
              });
            } else {
              this.router.navigate(['/']);
            }
          }
        });
      } else {

        this.addButton = true;
      }

    })
  }

  ngOnInit() {
    // this.renderer.listen('document', 'keydown.escape', (event: KeyboardEvent) => {

    //   if (this.imageCropOpen) {
    //     this.closeImageCrop();
    //   }
    // });

    const currentUrl = this.router.url;

    if (currentUrl.includes('/view/')) {
      this.title = 'View'

      this.viewTab = true;
      this.editTab = false;
    }
    else if (currentUrl.includes('/edit/')) {
      this.title = 'Edit'
      this.editTab = true;
      this.viewTab = false;
    }
    else {
      this.title = 'Add'
    }


    this.apiService.CommonApi(Apiconfig.getRider.method, Apiconfig.getRider.url, { id: this.riderId }).subscribe((result) => {

      console.log(result, 'rr');
      this.riderEditData = result.result
      const phoneCountryCode = this.riderEditData?.phoneNumber?.code || '+91';
      // const altPhoneCountryCode = data?.altPhone?.altcode || '+91';

      this.phoneCountryISO = this.getCountryISOFromDialCode(phoneCountryCode);
      // this.altPhoneCountryISO = this.getCountryISOFromDialCode(altPhoneCountryCode);

      this.riderForm.patchValue({
        riderName: this.riderEditData.riderName || '',

        phoneNumber: this.riderEditData.phoneNumber.number.toString() || '',
        phoneNumberCode: this.riderEditData?.phoneNumber?.code,



        status: this.riderEditData.status == 1 ? 'active' : 'inactive'
      });

      if (this.riderEditData.riderProfileImg) {
        this.imagePreview = this.riderEditData.riderProfileImg ? `${environment.s3url}${this.riderEditData.riderProfileImg}` : null;
        console.log("this.imagePreview", this.imagePreview)
      }
      this.riderForm.get('phoneNumber')?.markAsTouched();
      this.riderForm.get('phoneNumber')?.updateValueAndValidity();


      this.cdr.markForCheck();


      setTimeout(() => {
        this.stateId = this.riderEditData.stateId
        this.stateName = this.riderEditData.stateName
        this.districtName = this.riderEditData.districtName
        this.pincodesName = this.riderEditData.pincodesName
        this.pincodesValue = this.riderEditData.pincode
        this.riderForm.get('chips')?.setValue(this.pincodesName);

        if (this.riderEditData.stateId) {
          this.apiService.CommonApi(Apiconfig.getDistrict.method, Apiconfig.getDistrict.url, { id: this.riderEditData.stateId }).subscribe((result) => {

            this.districts = result.result

            this.districtId = this.riderEditData.districtId
            this.selecteddistrictId = this.districts.filter((x: any) =>
              this.riderEditData.districtId.includes(x._id)
            );
            // this.districts.filter((x: any) => this.riderEditData.districtId.includes((y: any) => x._id == y))

            console.log("this.selecteddistrictId", this.selecteddistrictId, this.districtId)
            // this.riderForm.get('district')?.setValue(this.riderEditData.districtId);
          })


        }

        if (this.riderEditData.districtId) {
          this.apiService.CommonApi(Apiconfig.getPincode.method, Apiconfig.getPincode.url, { id: this.riderEditData.districtId }).subscribe((result) => {

            this.pincodes = result.result

            this.selectedPincodes = this.riderEditData.pincodesId

            // console.log("this.selectedPincodes", this.selectedPincodes)
          })

        }



      }, 200);



    })
  }



  onImageChange(event: any) {
    const file = event.target.files[0];
    if (file) {

      console.log(file);
    }
  }

  onStateChange(event: any) {


    this.stateId = event._id;
    this.stateName = event.name;

    this.apiService.CommonApi(Apiconfig.getDistrict.method, Apiconfig.getDistrict.url, { id: this.stateId }).subscribe((result) => {

      this.districts = result.result
      this.districtId = []
      this.selectedPincodes = []
    })

  }
  onDistrictChange(event: any) {
    console.log(event, 'event distrc')

    console.log(this.selectAllPinCodes, 'this.selectAllPinCodes')
    // setTimeout(() => {
    // console.log("this.riderForm.get('chips')?.value", event);
    // }, 200);

    let checkDup = this.districtId.indexOf(event._id)

    if (checkDup == -1) {
      this.districtId.push(event._id)
    }
    let checkDupName = this.districtId.indexOf(event.name)

    if (checkDupName == -1) {
      this.districtName.push(event.name)
    }
    // = 
    // this.districtName = event.name;
    // console.log("event", this.districtId)


    this.apiService.CommonApi(Apiconfig.getPincode.method, Apiconfig.getPincode.url, { id: this.districtId }).subscribe((result) => {


      this.pincodes = result.result
      this.selectedPincodes = []
      this.riderForm.get('search')?.setValue('');
      // this.riderForm.get('chips')?.setValue([]);
      // this.selectAllPinCodes = false

      this.showDropDown = false

    })

  }
  // onDistrictChange(event: any) {

  //   // Avoid duplicate entries
  //   if (!this.districtId.includes(event._id)) {
  //     this.districtId.push(event._id);
  //   }
  //   if (!this.districtName.includes(event.name)) {
  //     this.districtName.push(event.name);
  //   }

  //   // 👇 Uncheck "Select All Pincodes" (but don't clear existing pincodes)


  //   // Fetch only this district's pincodes
  //   this.apiService.CommonApi(
  //     Apiconfig.getPincode.method,
  //     Apiconfig.getPincode.url,
  //     { id: [event._id] } // only current district
  //   ).subscribe((result) => {
  //     this.pincodes = result.result
  //     this.selectedPincodes = []
  //     this.riderForm.get('search')?.setValue('');
  //     setTimeout(() => {

  //       this.selectAllPinCodes = false;
  //     });
  //     // this.cdr.detectChanges();


  //     this.showDropDown = false;
  //   });
  // }

  // async selectAllPinCodeFunc() {
  //   this.showpincodeSpinner = true;

  //   // Toggle the checkbox manually
  //   this.selectAllPinCodes = !this.selectAllPinCodes;

  //   if (this.selectAllPinCodes) {
  //     // ✅ Add all current district pincodes (merge safely)
  //     const allIds = this.pincodes.map((x: any) => x._id);
  //     const allNames = this.pincodes.map((x: any) => x.name);
  //     const allCodes = this.pincodes.map((x: any) => x.code);

  //     // Merge with existing without duplicates
  //     this.selectedPincodes = [...new Set([...this.selectedPincodes, ...allIds])];
  //     this.pincodesName = [...new Set([...this.pincodesName, ...allNames])];
  //     this.pincodesValue = [...new Set([...this.pincodesValue, ...allCodes])];
  //   } else {
  //     // ❌ Don't clear all — just uncheck and stop selecting new ones
  //     // keep previous selections untouched
  //   }

  //   setTimeout(() => {
  //     this.riderForm.get('chips')?.setValue(this.pincodesName);
  //     this.showpincodeSpinner = false;
  //   }, 1000);
  // }


  async selectAllPinCodeFunc() {

    this.showpincodeSpinner = true

    this.selectAllPinCodes = !this.selectAllPinCodes

    if (this.selectAllPinCodes) {

      this.selectedPincodes = await this.pincodes.map((x: any) => x._id)
      await this.pincodes.forEach((item: any) => {
        // console.log("selectAllPinCodeFunc sdfs", this.pincodesName.includes()
        if (!this.pincodesName.includes(item.name)) {
          console.log("selectAllPinCodeFunc", item.name)
          this.pincodesName.push(item.name);
        }
      });


      this.pincodesValue = await this.pincodes.map((item: any) => item.code);



      setTimeout(() => {
        this.riderForm.get('chips')?.setValue(this.pincodesName);

        this.showpincodeSpinner = false
      }, 3000);
      // console.log("this.riderForm.get('chips')?.value", this.riderForm.get('chips')?.value);


      this.cdr.markForCheck();
      console.log("this.showpincodeSpinner", this.showpincodeSpinner)
      // 
    } else {
      this.riderForm.get('chips')?.setValue([]);
      this.riderForm.get('search')?.setValue('');
      this.riderForm.get('chips')?.setValue([]);

      this.showDropDown = false
      this.selectedPincodes = []
      this.pincodesName = []
      this.pincodesValue = []
      setTimeout(() => {
        this.riderForm.get('chips')?.setValue(this.pincodesName);
        this.showpincodeSpinner = false
      }, 3000);
      // this.showpincodeSpinner = false
    }

    // setTimeout(() => {

    // console.log("selectAllPinCodeFunc", this.pincodesName)
    // }, 1000);
  }


  // filterList() {
  //   const term = this.searchTerm.toLowerCase();
  //   this.filteredItems = this.items.filter(item =>
  //     item.toLowerCase().includes(term)
  //   );
  // }



  onPincodesChange(event: any) {




    this.pincodesName = event.map((item: any) => item.name);
    this.pincodesValue = event.map((item: any) => item.code);


    console.log("fdsfasdfasdfasdfasdf", this.pincodesName, this.pincodesValue);



  }
  fileChangeEvent(event: any): void {
    console.log(event, 'eventtt');


    this.imageChangedEvent = event;

    const file = event.target.files[0];

    if (file) {
      this.yourPictureFileName = file.name;



      const imgType = file.type;


      if (['image/jpeg', 'image/png', 'image/jpg'].includes(imgType)) {
        if (file.size < 5000000) {
          this.filesvalid = true;
          this.document_file_picture = file;


          const reader = new FileReader();
          reader.onload = (e: any) => {
            this.PictureNameView = e.target.result;
            this.showImagePreview = true;
          };
          reader.readAsDataURL(file);
        } else {
          this.filesvalid = false;
          // this.toastr.error('File size should be less than 5MB');
          event.target.value = '';
        }
      }

    }
    else {
      this.filesvalid = false;
      // this.toastr.error('No file selected.');
    }
  }
  // imageCropPopout(template: TemplateRef<any>) {
  //   console.log(this.filesvalid, 'fillees');


  //   if (this.filesvalid == true) {
  //     this.modalRef = this.modalService.show(template, { id: 1, class: 'logoutPop-model', ignoreBackdropClick: true })
  //   }

  // }

  // closeImageCrop() {
  //   this.modalRef?.hide();
  //   this.croppedImage = ''
  //   this.imageCropOpen = false;
  // }

  onSubmit() {


    // console.log("this.pincodesName", this.pincodesName)

    // return
    if (this.riderForm.invalid) {
      this.riderForm.markAllAsTouched();
      return;
    }
    if (this.pincodesName.length == 0 || this.pincodesName[0] == '') {
      this.riderForm.markAllAsTouched();

      return;
    }

    // console.log("it comming here", this.pincodesName)
    this.isSubmitting = true;
    const formData = new FormData();
    const formValue = this.riderForm.value;

    formData.append('riderName', formValue.riderName);

    formData.append('stateId', formValue.state);
    formData.append('districtId', this.districtId);
    formData.append('pincodesId', this.selectedPincodes);
    formData.append('stateName', this.stateName);
    formData.append('districtName', this.districtName);
    formData.append('pincodesName', this.pincodesName);
    formData.append('pincodesValue', this.pincodesValue);
    formData.append('status', this.status);
    formData.append('phoneNumber', formValue.phoneNumber?.number || '');
    formData.append('phoneNumberCode', formValue.phoneNumber?.dialCode || '');
    if (this.riderId) {
      formData.append('riderId', this.riderId);
    }
    if (this.selectedImage) {
      formData.append('riderProfileImage', this.selectedImage);
    }


    // console.log("rrrr rthis.pincodesName", this.pincodesName)
    // console.log("rrrr rthis.pincodesValue", this.pincodesValue)

    // return
    this.apiService.CommonApi(Apiconfig.addEditRider.method, Apiconfig.addEditRider.url, formData).subscribe(res => {
      if (res && res.status === 1) {
        this.router.navigate(['/app/rider/rider-list'])
        this.notification.showColoredNotification(
          res.message,
          'top-end',
          5000,
          true,
          'success'
        );
        // // if (!this.editMode) {
        //   this.riderForm.reset();
        //   this.imagePreview = null;
        //   this.selectedImage = null;
        //   this.phoneCountryISO = CountryISO.India;
        //   this.altPhoneCountryISO = CountryISO.India;
        // // }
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
  private getCountryISOFromDialCode(dialCode: string): CountryISO {
    const countryMap: { [key: string]: CountryISO } = {
      '+1': CountryISO.UnitedStates,
      '+44': CountryISO.UnitedKingdom,
      '+91': CountryISO.India,
    };
    return countryMap[dialCode] || CountryISO.India;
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


  searchPincodes() {
    this.riderForm.value


    if (this.riderForm.value.search && this.riderForm.value.search != '') {
      this.showDropDown = true
      const regex = new RegExp(this.riderForm.value.search, 'i'); // 'i' for case-insensitive
      this.filteredItems = this.pincodes.filter((x: any) => regex.test(x.name) || regex.test(x.code));

      // console.log("this.searchTerm", term)
    } else {
      this.showDropDown = false
    }




  }

  addPincodes(pincode: any) {



    let checkPincodeName = this.pincodesName.indexOf(pincode.name)
    let checkpincodesValue = this.pincodesName.indexOf(pincode.code)
    let checkpincodes = this.selectedPincodes.indexOf(pincode._id)

    if (checkPincodeName == -1) {
      this.pincodesName.push(pincode.name)
      this.riderForm.get('chips')?.setValue(this.pincodesName);
    }



    if (checkpincodesValue == -1) {

      this.pincodesValue.push(pincode.code)

    }

    if (checkpincodes == -1) {
      this.selectedPincodes.push(pincode._id)
    }
    // this.pincodesName = pincode.map((item: any) => item.name);
    // this.pincodesValue = pincode.map((item: any) => item.code);
    console.log("pincode", this.pincodesName, this.pincodesValue, this.selectedPincodes)

  }
  closeDrop() {
    this.showDropDown = false
  }

  onItemRemoved(item: any) {


    const index = this.pincodesName.indexOf(item)
    console.log('Removed item:', index);

    this.pincodesName.splice(index, 1)
    this.pincodesValue.splice(index, 1)
    this.selectedPincodes.splice(index, 1)



    // You can perform additional logic here
  }

  // checkSelectedValues(item: any) {

  //   this.riderForm.get('chips').includes(x => x.code == )

  // }

  //   onDistrictRemoved(event: any) {
  //     console.log("District removed:", event);
  // console.log(this.pincodes,'pincodessss')

  //     this.pincodes = this.pincodes.filter((x: any) => x.parent_id !== event._id)

  //     this.riderForm.get('chips')?.setValue([]);

  //     // console.log("District this.pincodes", this.pincodes)



  //     // Your logic when district is removed
  //     // Example: you might also want to update another array or call an API
  //   }

  onDistrictRemoved(event: any) {


    // this.pincodes.forEach((p: any) => {
    //   console.log(
    //     `Checking pincode ${p.code || p._id}: parent_id=${p.parent_id}, event._id=${event._id}`
    //   );
    // });

    const eventId = String(event._id);

    this.pincodes = this.pincodes.filter((x: any) => {
      const parentId = String(x.parent_id || '');
      return parentId != eventId;
    });

    const chips = this.riderForm.get('chips')?.value || [];

    console.log(this.pincodes, 'cpinco')
    const validPincodeNames = this.pincodes.map((p: any) => p.name);
    const updatedChips = chips.filter((chip: any) => validPincodeNames.includes(chip));
    console.log(updatedChips, 'updatedChips')
    this.riderForm.get('chips')?.setValue(updatedChips);

    this.selectedPincodes = (this.selectedPincodes || []).filter((p: any) =>
      validPincodeNames.includes(p.name)
    );

    this.districtId = (this.districtId || []).filter((d: any) => String(d) != eventId);
    this.districtName = (this.districtName || []).filter((d: any) => d != event.name);
    this.pincodesName = updatedChips



  }




}
