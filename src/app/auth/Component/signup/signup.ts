import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../Services/auth.service';

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
}

@Component({
  selector: 'app-signup',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
  standalone: true
})
export class Signup {
  signupForm: FormGroup;
  hidePassword = true;
  hideConfirm = true;
  errorMessage = '';

  constructor(private fb: FormBuilder, private router: Router, private auth: AuthService) {
    this.signupForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: ['User']
    }, { validators: this.passwordsMatchValidator });
  }

  passwordsMatchValidator(group: FormGroup) {
    const p = group.get('password')?.value;
    const cp = group.get('confirmPassword')?.value;
    return p === cp ? null : { passwordsMismatch: true };
  }

  onSubmit() {
    if (this.signupForm.valid) {
      this.errorMessage = '';
      const payload: SignupPayload = {
        name: this.signupForm.get('name')?.value,
        email: this.signupForm.get('email')?.value,
        password: this.signupForm.get('password')?.value,
        role: this.signupForm.get('role')?.value || 'User'
      };
      this.auth.signup(payload).subscribe({
        next: () => {
          // registration successful
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.errorMessage = err?.message || 'Registration failed';
        }
      });
    } else {
      this.errorMessage = 'Please fix the errors in the form';
    }
  }

  togglePassword() { this.hidePassword = !this.hidePassword; }
  toggleConfirm() { this.hideConfirm = !this.hideConfirm; }
}
