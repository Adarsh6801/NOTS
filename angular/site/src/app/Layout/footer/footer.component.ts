import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { Router } from '@angular/router';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [ RouterModule,RouterLink,CommonModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  showContactUs = false;

    constructor(private router:Router){

  }


  navigate = (path: string) => this.router.navigate([path]);
//   navigation(){
//    this.router.navigate(['/privacy_policy']);

   
// }



toggleContactUs() {
  
  this.showContactUs = !this.showContactUs;
}



}


