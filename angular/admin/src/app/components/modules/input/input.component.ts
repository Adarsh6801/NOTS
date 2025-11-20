import { Component, Input, OnInit, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

interface PatternConfig {
  pattern: RegExp;
  message: string;
}

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  template: `
    <div class="form-group">
      <label [for]="id">{{ label }}</label>
      <div class="input-wrapper">
        <input
          [id]="id"
          [type]="inputType"
          [placeholder]="placeholder"
          [class]="className"
          [formControl]="control"
          [required]="required"
          (blur)="onTouched()"
          autocomplete="new-password"
        />
        <span
          *ngIf="type === 'password'"
          class="toggle-password"
          (click)="togglePasswordVisibility()"
        >

        <i
 
  
  [ngClass]="showPassword ? 'fi fi-rr-eye' : 'fi fi-rr-eye-crossed'"
 
></i>
        
        </span>
      </div>
      <div class="error" *ngIf="control.invalid && (control.dirty || control.touched)">
        <span *ngIf="control.errors?.['required']">{{ requiredMessage }}</span>
        <span *ngIf="control.errors?.['minlength']">
          {{ minLengthMessage || 'Minimum length is ' + minLength }}
        </span>
        <span *ngIf="control.errors?.['maxlength']">
          {{ maxLengthMessage || 'Maximum length is ' + maxLength }}
        </span>
        <span *ngFor="let error of customPatternErrors">
          {{ error }}
        </span>
      </div>
    </div>
  `,
  styles: [`
    .form-group {
      margin-bottom: 15px;
    }
    label {
      display: block;
      margin-bottom: 5px;
    }
    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    input {
      width: 100%;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    input.invalid-input {
      border-color: red;
    }
    .error {
      color: red;
      font-size: 12px;
      margin-top: 5px;
    }
    .toggle-password {
      position: absolute;
      right: 10px;
      cursor: pointer;
      font-size: 16px;
      user-select: none;
    }
  `]
})
export class InputComponent implements OnInit, ControlValueAccessor {
  @Input() label: string = '';
  @Input() id: string = '';
  @Input() type: string = 'text';
  @Input() placeholder: string = '';
  @Input() className: string = 'form-input';
  @Input() required: boolean = false;
  @Input() requiredMessage: string = 'This field is required';
  @Input() minLength: number | null = null;
  @Input() minLengthMessage: string = '';
  @Input() maxLength: number | null = null;
  @Input() maxLengthMessage: string = '';
  @Input() patterns: PatternConfig[] = [];

  control = new FormControl('');
  customPatternErrors: string[] = [];
  showPassword: boolean = false;

  private onChange: (value: string) => void = () => { };
  onTouched: () => void = () => { };

  get inputType(): string {
    return this.type === 'password' && this.showPassword ? 'text' : this.type;
  }

  ngOnInit() {
    const validators = [];

    if (this.required) {
      validators.push(Validators.required);
    }

    if (this.minLength !== null) {
      validators.push(Validators.minLength(this.minLength));
    }

    if (this.maxLength !== null) {
      validators.push(Validators.maxLength(this.maxLength));
    }

    this.patterns.forEach((config) => {

      validators.push(Validators.pattern(config.pattern));
    });

    this.control.setValidators(validators);

    this.control.valueChanges.subscribe((value) => {
      this.customPatternErrors = [];
      const inputValue = value ?? '';
      this.onChange(inputValue);
      if (this.control.errors && (this.control.dirty || this.control.touched)) {
        this.patterns.forEach((config) => {
          console.log("config", inputValue)
          if (inputValue && !config.pattern.test(inputValue)) {
            this.customPatternErrors.push(config.message);
          }
        });
      }
    });

    // Dynamically add/remove invalid-input class
    this.control.statusChanges.subscribe(() => {
      const inputElement = document.getElementById(this.id) as HTMLInputElement;
      if (inputElement) {
        if (this.control.invalid && (this.control.dirty || this.control.touched)) {
          inputElement.classList.add('invalid-input');
        } else {
          inputElement.classList.remove('invalid-input');
        }
      }
    });
  }

  writeValue(value: string): void {
    this.control.setValue(value, { emitEvent: false });
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    isDisabled ? this.control.disable() : this.control.enable();
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}