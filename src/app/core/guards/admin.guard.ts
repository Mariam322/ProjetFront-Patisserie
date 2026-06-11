// core/guards/admin.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const AdminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifier si connecté ET si c'est un admin
  if (authService.isLoggedIn() && authService.isAdmin()) {
    return true;
  }

  router.navigate(['/admin/login']);
  return false;
};