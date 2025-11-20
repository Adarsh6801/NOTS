import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { LogoutPopupComponent } from "../../Layout/logout-popup/logout-popup/logout-popup.component";
import { CommonModule } from '@angular/common';
import { NgbCollapse } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-profilesidebar',
  standalone: true,
  imports: [LogoutPopupComponent, CommonModule, NgbCollapse],
  templateUrl: './profilesidebar.component.html',
  styleUrl: './profilesidebar.component.scss'
})
export class ProfilesidebarComponent implements OnInit {
  currentRoute: string = '';
  showLogout = false;
  constructor(private router: Router, private userService: UserService, private eRef: ElementRef,) { }

  ngOnInit(): void {
    this.currentRoute = this.router.url;

    this.router.events.subscribe((event: any) => {
      if (event?.url) {
        this.currentRoute = event.url;
      }
    });
  }

  navigate(path: string) {
    this.router.navigate([path]);
    this.isCollapsed = true;
  }

  logout() {
    this.userService.clearUser();
    this.showLogout = false;
    this.router.navigate(['/']);
  }



  isActive(path: string): boolean {
    return this.currentRoute === path;
  }
  isCollapsed = true;
  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;

    if (!this.eRef.nativeElement.contains(target) && !this.isCollapsed) {
      this.isCollapsed = true;
    }
  }

}
function Output(): (target: ProfilesidebarComponent, propertyKey: "sidebarToggle") => void {
  throw new Error('Function not implemented.');
}

