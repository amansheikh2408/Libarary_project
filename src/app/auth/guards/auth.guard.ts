import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../Services/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    return true;
  }

  // Store the attempted URL for redirecting
  const currentUrl = router.getCurrentNavigation()?.finalUrl?.toString();
  if (currentUrl) {
    router.navigate(['/login'], { 
      queryParams: { returnUrl: currentUrl }
    });
  } else {
    router.navigate(['/login']);
  }
  
  return false;
};