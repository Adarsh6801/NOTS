import {
  Component,
  Input,
  Output,
  EventEmitter,
  TemplateRef,
  signal,
  WritableSignal,
  inject,
  ChangeDetectionStrategy,
  ViewChild,
  computed,
  PLATFORM_ID
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NgbOffcanvas, NgbDatepickerModule, NgbOffcanvasModule, OffcanvasDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-sidebar-offcanvas',
  standalone: true,
  imports: [CommonModule, NgbDatepickerModule, NgbOffcanvasModule],
  templateUrl: './sidebar-offcanvas.component.html',
  styleUrl: './sidebar-offcanvas.component.scss'
})
export class SidebarOffcanvasComponent {
  private offcanvas = inject(NgbOffcanvas);
  private router = inject(Router);
  private userService = inject(UserService);
    private platformId = inject(PLATFORM_ID);
  
  public isBrowser = isPlatformBrowser(this.platformId);

  @Output() sideclose = new EventEmitter<void>();

  @ViewChild('offcanvasContent') offcanvasContent!: TemplateRef<any>;
  moreDropdown: boolean = false;

  deviceDropdown = signal(false);
  user = toSignal<any>(this.userService.user$, { initialValue: null });
  isDropdownOpen = signal(true);


  username = computed(() => {
    const currentUser = this.user();
    return currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : '';
  });
  open() {
    this.offcanvas.open(this.offcanvasContent, { ariaLabelledBy: 'offcanvas-basic-title' }).result.then(
      (result) => {
        console.log(`Closed with: ${result}`);
      },
      (reason) => {
        console.log(`Dismissed ${this.getDismissReason(reason)}`);
      }
    );
  }

  toggleDeviceDropdown = () => this.deviceDropdown.update(v => !v);
  hideDeviceDropdown = () => setTimeout(() => this.deviceDropdown.set(false), 150);
  navigate = (path: string) => {
    this.sideclose.emit()
    this.router.navigate([path])
  };
  toggleDropdown = () => this.isDropdownOpen.update(v => !v);

  hideDropdown = () => setTimeout(() => this.isDropdownOpen.set(true), 150);

  close() {
    this.offcanvas.dismiss('Cross click');
  }
  logout() {
    this.userService.clearUser();
    this.router.navigate(['/']);
  }


  private getDismissReason(reason: any): string {
    if (reason === OffcanvasDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === OffcanvasDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on the backdrop';
    } else {
      return `with: ${reason}`;
    }
  }


  toggleMoreDropdown() {
    this.moreDropdown = !this.moreDropdown;
  }
  hideMoreDropdown() {
    setTimeout(() => this.moreDropdown = false, 150);
  }
}