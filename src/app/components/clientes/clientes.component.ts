import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>Gestión de Clientes</h2>
        <button class="btn btn-primary" (click)="mostrarFormulario()">
          {{ modoEdicion ? 'Cancelar' : '+ Nuevo Cliente' }}
        </button>
      </div>

      <!-- Formulario -->
      <div class="card" *ngIf="mostrarForm">
        <h3>{{ modoEdicion ? 'Editar Cliente' : 'Nuevo Cliente' }}</h3>
        <form (ngSubmit)="guardarCliente()">
          <div class="form-row">
            <div class="form-group">
              <label>Nombre:</label>
              <input type="text" [(ngModel)]="clienteActual.nombre" name="nombre" required>
            </div>
            <div class="form-group">
              <label>Apellido:</label>
              <input type="text" [(ngModel)]="clienteActual.apellido" name="apellido" required>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>DNI:</label>
              <input type="text" [(ngModel)]="clienteActual.dni" name="dni" required>
            </div>
            <div class="form-group">
              <label>Edad:</label>
              <input type="number" [(ngModel)]="clienteActual.edad" name="edad" required min="0" max="120">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Email:</label>
              <input type="email" [(ngModel)]="clienteActual.email" name="email" required>
            </div>
            <div class="form-group">
              <label>Teléfono:</label>
              <input type="tel" [(ngModel)]="clienteActual.telefono" name="telefono" required>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group-checkbox">
              <input type="checkbox" [(ngModel)]="clienteActual.esFrecuente" name="frecuente" id="frecuente">
              <label for="frecuente">Cliente Frecuente (10% descuento)</label>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-success">
              {{ modoEdicion ? 'Actualizar' : 'Guardar' }}
            </button>
            <button type="button" class="btn btn-secondary" (click)="cancelar()">
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Tabla -->
      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>DNI</th>
              <th>Nombre Completo</th>
              <th>Edad</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Tipo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let cliente of clientes">
              <td>{{ cliente.dni }}</td>
              <td>{{ cliente.nombre }} {{ cliente.apellido }}</td>
              <td>{{ cliente.edad }} años</td>
              <td>{{ cliente.email }}</td>
              <td>{{ cliente.telefono }}</td>
              <td>
                <span class="badge" [class.badge-vip]="cliente.esFrecuente" 
                      [class.badge-normal]="!cliente.esFrecuente">
                  {{ cliente.esFrecuente ? '⭐ Frecuente' : 'Normal' }}
                </span>
              </td>
              <td>
                <button class="btn-icon btn-edit" (click)="editarCliente(cliente)" title="Editar">
                  ✏️
                </button>
                <button class="btn-icon btn-delete" (click)="eliminarCliente(cliente.id)" title="Eliminar">
                  🗑️
                </button>
              </td>
            </tr>
            <tr *ngIf="clientes.length === 0">
              <td colspan="7" class="text-center">No hay clientes registrados</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1400px;
      margin: 2rem auto;
      padding: 0 2rem;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .header h2 {
      margin: 0;
      color: #333;
    }

    .card {
      background: white;
      border-radius: 10px;
      padding: 2rem;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }

    .card h3 {
      margin-top: 0;
      color: #667eea;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: #555;
    }

    .form-group input,
    .form-group select {
      padding: 0.6rem;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 1rem;
    }

    .form-group input:focus {
      outline: none;
      border-color: #667eea;
    }

    .form-group-checkbox {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0;
    }

    .form-group-checkbox input[type="checkbox"] {
      width: 20px;
      height: 20px;
      cursor: pointer;
    }

    .form-group-checkbox label {
      cursor: pointer;
      font-weight: 500;
      color: #555;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1.5rem;
    }

    .btn {
      padding: 0.7rem 1.5rem;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 1rem;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover {
      background: #5568d3;
    }

    .btn-success {
      background: #28a745;
      color: white;
    }

    .btn-success:hover {
      background: #218838;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #5a6268;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
    }

    .table thead {
      background: #f8f9fa;
    }

    .table th,
    .table td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid #dee2e6;
    }

    .table th {
      font-weight: 600;
      color: #495057;
    }

    .table tbody tr:hover {
      background: #f8f9fa;
    }

    .badge {
      padding: 0.4rem 0.8rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-vip {
      background: #ffd700;
      color: #856404;
    }

    .badge-normal {
      background: #e7e7e7;
      color: #6c757d;
    }

    .btn-icon {
      background: none;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      padding: 0.3rem;
      margin: 0 0.2rem;
      transition: transform 0.2s;
    }

    .btn-icon:hover {
      transform: scale(1.2);
    }

    .text-center {
      text-align: center;
      color: #6c757d;
      padding: 2rem;
    }
  `]
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  clienteActual: Cliente = this.getClienteVacio();
  mostrarForm = false;
  modoEdicion = false;

  constructor(private clienteService: ClienteService) {}

  ngOnInit(): void {
    this.clienteService.getClientes().subscribe(
      clientes => this.clientes = clientes
    );
  }

  mostrarFormulario(): void {
    this.mostrarForm = !this.mostrarForm;
    if (!this.mostrarForm) {
      this.cancelar();
    }
  }

  guardarCliente(): void {
    if (this.modoEdicion) {
      this.clienteService.actualizarCliente(this.clienteActual);
      alert('Cliente actualizado exitosamente');
    } else {
      this.clienteService.agregarCliente(this.clienteActual);
      alert('Cliente agregado exitosamente');
    }
    this.cancelar();
  }

  editarCliente(cliente: Cliente): void {
    this.clienteActual = { ...cliente };
    this.modoEdicion = true;
    this.mostrarForm = true;
  }

  eliminarCliente(id: string): void {
    if (confirm('¿Está seguro de eliminar este cliente?')) {
      if (this.clienteService.eliminarCliente(id)) {
        alert('Cliente eliminado exitosamente');
      }
    }
  }

  cancelar(): void {
    this.clienteActual = this.getClienteVacio();
    this.mostrarForm = false;
    this.modoEdicion = false;
  }

  private getClienteVacio(): Cliente {
    return {
      id: '',
      nombre: '',
      apellido: '',
      dni: '',
      edad: 0,
      email: '',
      telefono: '',
      esFrecuente: false
    };
  }
}