import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-page404',
    standalone: true,
    imports: [],
    templateUrl: './page404.component.html',
    styles: ``
})
export class Page404Component {
    store: any;
    constructor(public router: Router, public storeData: Store<any>) {
        this.initStore();
    }
    async initStore() {
        this.storeData
            .select((d) => d.index)
            .subscribe((d) => {
                this.store = d;
            });
    }

    homeRoute() {

        // this.router.navigate(['/admin/app'])
        window.location.href = environment.apiUrl + 'admin/app'



    }
}
