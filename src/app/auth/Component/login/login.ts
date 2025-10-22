import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../Services/auth.service';
import { LoginRequest } from '../../Services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
  standalone: true
})
export class Login implements OnInit {
  loginForm: FormGroup;
  hidePassword = true;
  errorMessage = '';
  returnUrl: string = '/user';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit() {
    // Get return url from route parameters or default to '/user'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/user';
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const payload: LoginRequest = this.loginForm.value;
      
      console.log('Attempting login with:', { email: payload.email });
      
      this.authService.login(payload).subscribe({
        next: (response) => {
          console.log('Login successful:', {
            hasToken: !!response.token,
            role: response.role,
            returnUrl: this.returnUrl
          });
          
          // Verify we have required data
          if (!response.token || !response.role) {
            this.errorMessage = 'Invalid login response from server';
            return;
          }

          const role = response.role.toLowerCase();
          if (role === 'admin') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate([this.returnUrl]);
          }
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      });
    } else {
      this.errorMessage = 'Please fill all required fields correctly';
    }
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }
}
