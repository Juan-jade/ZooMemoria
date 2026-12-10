import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    title: 'Iniciar sesión · ZooMemoria',
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  // Comodín (404): cualquier ruta desconocida redirige.
  { path: '**', redirectTo: 'login' },
];
