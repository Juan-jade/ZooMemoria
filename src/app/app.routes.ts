import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'juego' },
  {
    path: 'login',
    title: 'Iniciar sesión · ZooMemoria',
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    path: 'juego',
    title: 'Juego · ZooMemoria',
    canActivate: [authGuard],
    loadComponent: () => import('./features/game/game').then((m) => m.Game),
  },
  {
    path: 'contacto',
    title: 'Contacto · ZooMemoria',
    canActivate: [authGuard],
    loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
  },
  // Comodín (404): cualquier ruta desconocida redirige.
  { path: '**', redirectTo: 'juego' },
];
