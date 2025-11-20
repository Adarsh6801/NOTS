import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { Observable, Subject, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Store } from '@ngrx/store';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private tap = new Subject<any>();
  tapObservable$ = this.tap.asObservable();
  constructor(
    @Inject(DOCUMENT) private _document: HTMLDocument,
    private http: HttpClient,
    public storeData: Store<any>
  ) { }


  public CommonApi(method: any, url: any, data: any): Observable<any> {
    // this.showspinner();
    this.storeData.dispatch({ type: 'toggleMainLoader', payload: true });
    if (method === 'get') {
      // let params = new HttpParams();
      // Object.keys(data).forEach(key => {
      //   params = params.set(key, data[key]);
      // });
      const params = new HttpParams()
        .set('orderId', `${data.orderId}`)
      // .set('type', 'active');
      console.log("params", params)
      return this.http.get(`${environment.apiUrl}${url}`, { params })
        .pipe(
          tap( // Log the result or error
            data => {
              setTimeout(() => {
                this.storeData.dispatch({ type: 'toggleMainLoader', payload: false });
                // this.hidespinner()
              }, 1000);
            },
            error => this.handleError(error)
          )
        );
    } else if (method === 'post') {
      return this.http.post(`${environment.apiUrl}${url}`, data)
        .pipe(
          tap( // Log the result or error
            data => {
              setTimeout(() => {
                this.storeData.dispatch({ type: 'toggleMainLoader', payload: false });

                // this.hidespinner()
              }, 1000);
            },
            error => this.handleError(error)
          )
        );
    } else if (method === 'put') {
      return this.http.put(`${environment.apiUrl}${url}`, data)
        .pipe(
          tap( // Log the result or error
            data => {
              setTimeout(() => {
                this.storeData.dispatch({ type: 'toggleMainLoader', payload: false });

                // this.hidespinner()
              }, 1000);
            },
            error => this.handleError(error)
          )
        );
    } else if (method === 'delete') {
      return this.http.delete(`${environment.apiUrl}${url}`, data)
        .pipe(
          tap( // Log the result or error
            data => {
              setTimeout(() => {
                this.storeData.dispatch({ type: 'toggleMainLoader', payload: false });

                // this.hidespinner()
              }, 1000);
            },
            error => this.handleError(error)
          )
        );
    } else {
      this.storeData.dispatch({ type: 'toggleMainLoader', payload: false });

      throw new Error('Unsupported HTTP method');
    }

  };


  private handleError(error: HttpErrorResponse) {
    if (error.error instanceof ErrorEvent) {
      // A client-side or network error occurred. Handle it accordingly.
      console.error('An error occurred:', error.error.message);

    } else {
      // The backend returned an unsuccessful response code.
      // The response body may contain clues as to what went wrong.
      console.log(
        `Backend returned code ${error.status}, ` +
        `body was: ${error}`);
      setTimeout(() => {
        // this.hidespinner()
      }, 1000);
    }

    // Return an observable with a user-facing error message.
    return throwError({ message: error });
  };
}

