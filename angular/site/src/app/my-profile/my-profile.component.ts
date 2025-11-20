import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ProfilesidebarComponent } from './profilesidebar/profilesidebar.component';
import { UserService } from '../core/services/user.service';
import { environment } from '../../environments/environment';
@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [RouterOutlet, ProfilesidebarComponent],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss'
})
export class MyProfileComponent implements OnInit {
  user: any;
  username: string = '';
  profileImage: string = ''
  constructor(
    private userService: UserService,
    private router: Router
  ) {

  }

  ngOnInit(): void {
    this.user = this.userService.getUser()
    if (this.user) {
      this.username = `${this.user.firstName} ${this.user.lastName || ''}`;
      if(this.user.image){

        this.profileImage = environment.s3Profileurl + this.user.image 

      }
    }
  }
  sidebarOpen: boolean = false;

  openSidebar() {
    this.sidebarOpen = !this.sidebarOpen; // Toggle visibility
  }


}
