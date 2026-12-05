import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'Finance Manager',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    title: 'Log in · Finance Manager',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'signup',
    title: 'Sign up · Finance Manager',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/signup/signup').then((m) => m.Signup),
  },
  {
    path: 'dashboard',
    title: 'Dashboard · Finance Manager',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'records',
    title: 'Monthly records · Finance Manager',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/records/records').then((m) => m.Records),
  },
  { path: '**', redirectTo: '' },
];
