import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    redirectTo: '/vehiculos', 
    pathMatch: 'full' 
  },
  { 
    path: 'vehiculos', 
    loadComponent: () => import('./components/vehiculos/vehiculos.component').then(m => m.VehiculosComponent),
    title: 'Vehículos - ECO-MOVE'
  },
  { 
    path: 'clientes', 
    loadComponent: () => import('./components/clientes/clientes.component').then(m => m.ClientesComponent),
    title: 'Clientes - ECO-MOVE'
  },
  { 
    path: 'alquileres', 
    loadComponent: () => import('./components/alquileres/alquileres.component').then(m => m.AlquileresComponent),
    title: 'Alquileres - ECO-MOVE'
  },
  { 
    path: 'devoluciones', 
    loadComponent: () => import('./components/devoluciones/devoluciones.component').then(m => m.DevolucionesComponent),
    title: 'Devoluciones - ECO-MOVE'
  },
  { 
    path: 'consultas', 
    loadComponent: () => import('./components/consultas/consultas.component').then(m => m.ConsultasComponent),
    title: 'Consultas - ECO-MOVE'
  },
  {
    path: '**',
    redirectTo: '/vehiculos'
  }
];