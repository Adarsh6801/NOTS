import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormGroup, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { InputComponent } from 'src/app/components/modules/input/input.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { NgxIntlTelInputModule, CountryISO, SearchCountryField } from 'ngx-intl-tel-input';
import { privilages } from 'src/app/service/privilges';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from 'src/app/service/notification.service';

interface PatternConfig {
  pattern: RegExp;
  message: string;
}

// Define patterns in TypeScript
const usernamePatterns: PatternConfig[] = [
  { pattern: /^\S+$/, message: 'Username cannot contain whitespace' }
];
const namePatterns: PatternConfig[] = [
  { pattern: /^[A-Za-z]+$/, message: 'Name must contain only letters' }
];
const emailPatterns: PatternConfig[] = [
  { pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: 'Invalid email format' }
];
const passwordPatterns: PatternConfig[] = [
  { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number' }
];

// Custom validator for password matching
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { mismatch: true }
    : null;
}


@Component({
  selector: 'app-add-sub-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgxIntlTelInputModule, InputComponent, PageTitleComponent],
  templateUrl: './add-sub-admin.component.html',
  styleUrl: './add-sub-admin.component.scss'
})


export class AddSubAdminComponent {
  activeModuleIndex: number | null = null;

  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  adminForm: FormGroup;
  usernamePatterns = usernamePatterns;
  namePatterns = namePatterns;
  emailPatterns = emailPatterns;
  passwordPatterns = passwordPatterns;
  phoneCountryISO: CountryISO = CountryISO.India;
  editMode: boolean = false
  addButtonName: any = 'Add Sub Admin'
  addButton: any = true
  privilages: any[] = privilages;
  suadminId: string = ''
  subadminData: any;
  constructor(
    private fb: FormBuilder,
    private ApiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private routes: ActivatedRoute,
    private notification: NotificationService,
  ) {
    // Initialize the form with required validators by default

    this.routes.params.subscribe(res => {
      if (res && res['id']) {
        this.suadminId = res['id']
      }
    })
    this.adminForm = this.fb.group({
      username: ['', [Validators.required]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required]],
      // phoneNumberCode: [''],
      // password: ['', [Validators.required]],
      // confirmPassword: ['', [Validators.required]]
    });

    // console.log("privilages", privilages)
    this.getsubadminData()
  }

  ngOnInit() {


    // console.log("this.subadminData", this.subadminData)

    setTimeout(() => {
      this.adminForm.patchValue({
        username: this.subadminData.userName || '',
        firstName: this.subadminData.firstName || '',
        lastName: this.subadminData.lastName || '',
        email: this.subadminData.email || '',
        phoneNumber: this.subadminData.phone || '',

      });

      this.privilages = this.subadminData.privileges
    }, 500);



  }

  onSubmit() {
    if (this.adminForm.valid) {

      let payload = { ...this.adminForm.value };

      // If passwords are empty (when editing), remove them
      if (this.suadminId) {
        // delete payload.password;
        // delete payload.confirmPassword;
        payload._id = this.suadminId
      }

      payload.privileges = this.privilages
      payload.role = 'subadmin'
      let checkPrivilege = this.privilages.some(x => x.status == true)

      if (!checkPrivilege) {

        this.notification.showColoredNotification(
          'Atleast one role should be selected',
          'top-end',
          5000,
          true,
          'danger'
        );


        return
      }

      this.ApiService.CommonApi(Apiconfig.saveAdmin.method, Apiconfig.saveAdmin.url, payload).subscribe(res => {
        if (res && res.status == 1) {
          this.notification.showColoredNotification(
            res.message || 'updated successfully',
            'top-end',
            5000,
            true,
            'success'
          );
          this.router.navigate(['/app/administrators/subadmin-list']);
        } else {
          this.notification.showColoredNotification(
            res.message || 'something went wrong',
            'top-end',
            5000,
            true,
            'error'
          );
          // Handle failure case
        }
      });
    }
  }


  backPreviousPage() {
    this.router.navigate(['/app/administrators']);
  }
  toggleModule(index: number) {

    // this.privilages[index].status = !this.privilages[index].status

    this.cdr.detectChanges()




  }

  getsubadminData() {

    this.ApiService.CommonApi(Apiconfig.getAdminEdit.method, Apiconfig.getAdminEdit.url, { id: this.suadminId }).subscribe(res => {
      // console.log("check result", res.result.result)
      if (res && res.status == 1) {
        this.subadminData = res.result.result

      }

    })

  }
}
