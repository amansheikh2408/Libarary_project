import { Routes } from '@angular/router';
import { Login } from './auth/Component/login/login';
import { Signup } from './auth/Component/signup/signup';
import { BrowseBooksComponent } from './user/components/browse-books/browse-books.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'user', component: BrowseBooksComponent },
  {
    path: 'user',
    loadChildren: () => import('./user/components/browse-books/browse-books.component').then(m => m.BrowseBooksComponent)
  },
  //{
//     path: 'admin',
//     loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES)
//   },
  // Catch all route - redirect to login
  { path: '**', redirectTo: '/login' }
];
