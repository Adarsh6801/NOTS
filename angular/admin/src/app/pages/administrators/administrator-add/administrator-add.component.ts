import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InputComponent } from 'src/app/components/modules/input/input.component';
import { PageTitleComponent } from 'src/app/shared/page-title/page-title.component';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { NgxIntlTelInputModule, CountryISO, SearchCountryField } from 'ngx-intl-tel-input';
import { UserRoleService } from 'src/app/service/user-role.service';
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
  selector: 'app-administrator-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxIntlTelInputModule, InputComponent, PageTitleComponent],
  templateUrl: './administrator-add.component.html',
  styleUrls: ['./administrator-add.component.scss'],
})
export class AdministratorAddComponent {
  SearchCountryField = SearchCountryField;
  CountryISO = CountryISO;
  adminForm: FormGroup;
  usernamePatterns = usernamePatterns;
  namePatterns = namePatterns;
  emailPatterns = emailPatterns;
  passwordPatterns = passwordPatterns;
  phoneCountryISO: CountryISO = CountryISO.India;
  editMode: boolean = false
  adminId: string = ''
  adminData: any;
  buttonName: any = 'Add'
  constructor(
    private fb: FormBuilder,
    private ApiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private routes: ActivatedRoute,
    private UserRoleService: UserRoleService,
    private notification: NotificationService
  ) {

    this.routes.params.subscribe(res => {
      if (res && res['id']) {
        this.adminId = res['id']
        this.editMode = true;
        this.buttonName = "Update"
      }
    })


    this.getadminData()
    // Initialize the form with required validators by default
    this.adminForm = this.fb.group({
      username: ['', [Validators.required]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.maxLength(10)]],
      // phoneNumberCode: [''],
      // password: ['', [Validators.required]],
      // confirmPassword: ['', [Validators.required]]
    });

    // Check if in edit mode
    const state = history.state;
    if (state && state.rowData) {
      const data = state.rowData;
      this.editMode = true;
      this.adminId = data._id
      // console.log('Row Data:', data);
      // console.log('Context:', state.context);

      // Patch form values with data





      // Clear required validators for password and confirmPassword in edit mode
      // this.adminForm.get('password')?.setValidators([]); // Clear all validators
      // this.adminForm.get('confirmPassword')?.setValidators([]); // Clear all validators
      // this.adminForm.get('password')?.updateValueAndValidity();
      // this.adminForm.get('confirmPassword')?.updateValueAndValidity();
    }
    this.UserRoleService.user$.subscribe(res => {

      // console.log("res from administrator list", res.privileges)

      if (res && res.role == 'subadmin') {
        res.privilege.forEach((c: any) => {

          if (c.name == 'Administrator') {

            if (c.status == true) {
              c.children.forEach((y: any) => {


                if (y.name == 'Admin List') {

                  if (y.statu.view == true) {
                    if (y.status.add == false) {

                      if (this.adminId == '' || !this.adminId) {
                        this.router.navigate(['/'])
                      }


                      // this.addButton = true
                    }
                  } else {
                    // this.router.navigate(['/'])
                    // return
                  }




                }
                //  else {
                //   this.router.navigate(['/'])
                // }


              })
            }
            else {
              // this.router.navigate(['/'])
            }


          }



        });
      }

    })
  }

  ngOnInit() {
    setTimeout(() => {
      this.adminForm.patchValue({
        username: this.adminData.userName || '',
        firstName: this.adminData.firstName || '',
        lastName: this.adminData.lastName || '',
        email: this.adminData.email || '',
        phoneNumber: this.adminData.phone || '',

      });
    }, 500);
  }


  onSubmit() {
    if (this.adminForm.valid) {

      let payload = { ...this.adminForm.value };

      // If passwords are empty (when editing), remove them
      if (this.adminId) {
        // delete payload.password;
        // delete payload.confirmPassword;
        payload._id = this.adminId
      }


      this.ApiService.CommonApi(Apiconfig.saveAdmin.method, Apiconfig.saveAdmin.url, payload).subscribe(res => {
        if (res && res.status == 1) {
          this.router.navigate(['/app/administrators']);
          this.notification.showColoredNotification(
            res.message || 'Sucess',
            'top-end',
            5000,
            true,
            'success'
          );
        } else {
          this.notification.showColoredNotification(
            res.message || 'Something went wrong',
            'top-end',
            5000,
            true,
            'Error'
          );
          // Handle failure case
        }
      });
    }
  }


  get passwordMismatch(): boolean {
    return this.adminForm.hasError('mismatch') && !!this.adminForm.get('confirmPassword')?.touched;
  }

  backPreviousPage() {
    this.router.navigate(['/app/administrators']);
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
  getadminData() {

    this.ApiService.CommonApi(Apiconfig.getAdminEdit.method, Apiconfig.getAdminEdit.url, { id: this.adminId }).subscribe(res => {
      // console.log("check result", res.result.result)
      if (res && res.status == 1) {
        this.adminData = res.result.result



      }


    })

  }
}