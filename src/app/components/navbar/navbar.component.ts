import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="container">
        <div class="navbar-brand">
          <h1>🚲 ECO-MOVE S.A.</h1>
          <p>Sistema de Gestión de Vehículos Eléctricos</p>
        </div>
        <ul class="navbar-menu">
          <li><a routerLink="/vehiculos" routerLinkActive="active">Vehículos</a></li>
          <li><a routerLink="/clientes" routerLinkActive="active">Clientes</a></li>
          <li><a routerLink="/alquileres" routerLinkActive="active">Alquileres</a></li>
          <li><a routerLink="/devoluciones" routerLinkActive="active">Devoluciones</a></li>
          <li><a routerLink="/consultas" routerLinkActive="active">Consultas</a></li>
        </ul>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1rem 0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    .navbar-brand h1 {
      color: white;
      margin: 0;
      font-size: 1.8rem;
    }

    .navbar-brand p {
      color: rgba(255,255,255,0.9);
      margin: 0.3rem 0 1rem 0;
      font-size: 0.9rem;
    }

    .navbar-menu {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .navbar-menu li a {
      color: white;
      text-decoration: none;
      padding: 0.6rem 1.2rem;
      border-radius: 5px;
      transition: all 0.3s ease;
      display: block;
      background: rgba(255,255,255,0.1);
    }

    .navbar-menu li a:hover {
      background: rgba(255,255,255,0.2);
      transform: translateY(-2px);
    }

    .navbar-menu li a.active {
      background: rgba(255,255,255,0.3);
      font-weight: bold;
    }
  `]
})
export class NavbarComponent {}