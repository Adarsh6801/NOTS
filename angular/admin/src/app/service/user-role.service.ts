import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {

  private userSubject = new BehaviorSubject<any>(null)

  user$ = this.userSubject.asObservable();
  constructor() { }


  setUser(user: any) {
    this.userSubject.next(user); // set user after login
  }

  clearUser() {
    this.userSubject.next(null); // clear user on logout
  }

  getUserValue() {
    return this.userSubject.value; // get current value
  }

}
