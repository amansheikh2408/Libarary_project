import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { AuthService } from '../../auth/Services/auth.service';

export interface BorrowRequest {
  bookId: number;
  userId?: string; // Will be handled by the backend using JWT token
}

export interface Reservation {
  reservationId: number;
  bookId: number;
  bookName: string;
  borrowDate: Date;
  returnDate: Date;
  isReturned: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private baseUrl = 'http://localhost:21562/api/Reservations';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }


  // Borrow a book
  
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      errorMessage = error.error?.message || error.message;
    }
    console.error('Reservation service error:', errorMessage);
    return throwError(() => errorMessage);
  }

  borrowBook(bookId: number): Observable<any> {
    // Debug auth state
    const token = this.authService.getToken();
    const authState = {
      isLoggedIn: this.authService.isLoggedIn(),
      token: token ? `${token.substring(0, 20)}...` : 'no token',
      role: this.authService.getUserRole(),
      storedUser: localStorage.getItem('user')
    };
    console.log('Auth state before borrow:', authState);

    if (!this.authService.isLoggedIn() || !token) {
      console.log('Attempting to borrow without valid auth');
      return throwError(() => new Error('Please log in to borrow books'));
    }

    const request: BorrowRequest = { bookId };
    // console.log('Sending borrow request:', { 
    //   request,
    //   headers: {
    //     Authorization: `Bearer ${token.replace('Bearer ', '')}`
    //   }
    // });


    return this.http.post(`${this.baseUrl}/borrow`, request).pipe(
      catchError((error: HttpErrorResponse) => {
        console.log('Borrow request error:', error);
        if (error.status === 401) {
          this.authService.logout(); // Clear invalid auth state
          throw new Error('Please log in to borrow books');
        }
        throw new Error(error.error || 'Failed to borrow book');
      })
    );
  }

  getUserReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.baseUrl);
  }
}