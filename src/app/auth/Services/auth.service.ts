import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  name: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = 'http://localhost:21562/api/Auth';
  private userSubject = new BehaviorSubject<any>(null);
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    // Check if user is already logged in
    this.initializeUserFromStorage();
  }

  private initializeUserFromStorage(): void {
    try {
      const userData = localStorage.getItem('user');
      console.log('Initializing from storage:', { hasData: !!userData });
      
      if (userData) {
        const user = JSON.parse(userData);
        // Validate all required fields are present
        if (user?.token && user?.name && user?.role) {
          console.log('Found valid user session:', {
            name: user.name,
            role: user.role,
            hasToken: !!user.token
          });
          this.userSubject.next(user);
        } else {
          console.log('Invalid user data found:', {
            hasToken: !!user?.token,
            hasName: !!user?.name,
            hasRole: !!user?.role
          });
          this.logout(); // Clear invalid data
        }
      } else {
        console.log('No user session found');
      }
    } catch (error) {
      console.error('Error initializing user:', error);
      this.logout(); // Clear any corrupted data
    }
  }

  signup(payload: SignupRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/signup`, payload).pipe(
      catchError(this.handleError)
    );
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, payload).pipe(
      tap(response => {
        console.log('Raw login response:', {
          hasMessage: !!response.message,
          hasToken: !!response.token,
          hasName: !!response.name,
          hasRole: !!response.role,
          message: response.message
        });
        
        // Validate all required fields
        if (!response.token || response.token === '') {
          throw new Error('Login failed - no token received');
        }

        if (!response.role || response.role === '') {
          throw new Error('Login failed - no role information');
        }

        if (!response.name || response.name === '') {
          throw new Error('Login failed - no name information');
        }

        // Format token if needed
        const token = response.token.startsWith('Bearer ') 
          ? response.token 
          : `Bearer ${response.token}`;

        // Store user details and JWT in localStorage
        const user = {
          token: token,
          name: response.name,
          role: response.role.toLowerCase()
        };
        
        console.log('Storing user data:', { 
          name: user.name, 
          role: user.role,
          hasToken: !!user.token 
        });
        
        localStorage.setItem('user', JSON.stringify(user));
        this.userSubject.next(user);
      }),
      catchError(error => {
        console.error('Login error:', error);
        return this.handleError(error);
      })
    );
  }

  logout(): void {
    console.log('Logging out user');
    localStorage.removeItem('user');
    this.userSubject.next(null);
  }

  isLoggedIn(): boolean {
    const user = this.userSubject.value;
    const isValid = !!(user?.token && user?.role);
    console.log('Checking login status:', { 
      hasUser: !!user, 
      hasToken: !!user?.token, 
      hasRole: !!user?.role,
      isValid 
    });
    return isValid;
  }

  getUserRole(): string | null {
    const role = this.userSubject.value?.role?.toLowerCase() || null;
    console.log('Getting user role:', role);
    return role;
  }

  getToken(): string | null {
    const token = this.userSubject.value?.token || null;
    console.log('Getting token:', token ? 'Token exists' : 'No token');
    return token;
  }

  private handleError(err: HttpErrorResponse) {
    console.error('Auth error:', err);
    
    let message = 'An unknown error occurred';
    if (err.error?.message) {
      message = err.error.message;
    } else if (err.status === 0) {
      message = 'Unable to reach server';
    } else if (err.status === 401) {
      message = 'Invalid email or password';
      this.logout(); // Clear any invalid session
    } else if (err.status >= 400 && err.status < 500) {
      message = err.error || 'Bad request';
    }

    return throwError(() => ({ status: err.status, message }));
  }
}
