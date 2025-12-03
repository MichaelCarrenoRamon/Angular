import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehiculoService } from '../../services/vehiculo.service';
import { Vehiculo } from '../../models/vehiculo.model';

@Component({
  selector: 'app-vehiculos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>Gestión de Vehículos</h2>
        <button class="btn btn-primary" (click)="mostrarFormulario()">
          {{ modoEdicion ? 'Cancelar' : '+ Nuevo Vehículo' }}
        </button>
      </div>

      <!-- Formulario -->
      <div class="card" *ngIf="mostrarForm">
        <h3>{{ modoEdicion ? 'Editar Vehículo' : 'Nuevo Vehículo' }}</h3>
        <form (ngSubmit)="guardarVehiculo()">
          <div class="form-row">
            <div class="form-group">
              <label>Código:</label>
              <input type="text" [(ngModel)]="vehiculoActual.codigo" name="codigo" required>
            </div>
            <div class="form-group">
              <label>Nombre:</label>
              <input type="text" [(ngModel)]="vehiculoActual.nombre" name="nombre" required>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Tarifa Diaria ($):</label>
              <input type="number" [(ngModel)]="vehiculoActual.tarifaDiaria" name="tarifa" required min="0">
            </div>
            <div class="form-group">
              <label>Edad Mínima:</label>
              <select [(ngModel)]="vehiculoActual.edadMinima" name="edad" required>
                <option value="Cualquier edad">Cualquier edad</option>
                <option value=">Edad">Mayor de 18 años</option>
              </select>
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
              <th>Código</th>
              <th>Vehículo</th>
              <th>Tarifa/Día</th>
              <th>Edad Mínima</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let vehiculo of vehiculos">
              <td>{{ vehiculo.codigo }}</td>
              <td>{{ vehiculo.nombre }}</td>
              <td>\${{ vehiculo.tarifaDiaria }}</td>
              <td>{{ vehiculo.edadMinima }}</td>
              <td>
                <span class="badge" [class.badge-success]="vehiculo.estado === 'Disponible'" 
                      [class.badge-danger]="vehiculo.estado === 'Alquilado'">
                  {{ vehiculo.estado }}
                </span>
              </td>
              <td>
                <button class="btn-icon btn-edit" (click)="editarVehiculo(vehiculo)" title="Editar">
                  ✏️
                </button>
                <button class="btn-icon btn-delete" (click)="eliminarVehiculo(vehiculo.id)" 
                        [disabled]="vehiculo.estado === 'Alquilado'" title="Eliminar">
                  🗑️
                </button>
              </td>
            </tr>
            <tr *ngIf="vehiculos.length === 0">
              <td colspan="6" class="text-center">No hay vehículos registrados</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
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

    .form-group input:focus,
    .form-group select:focus {
      outline: none;
      border-color: #667eea;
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

    .badge-success {
      background: #d4edda;
      color: #155724;
    }

    .badge-danger {
      background: #f8d7da;
      color: #721c24;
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

    .btn-icon:hover:not(:disabled) {
      transform: scale(1.2);
    }

    .btn-icon:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .text-center {
      text-align: center;
      color: #6c757d;
      padding: 2rem;
    }
  `]
})
export class VehiculosComponent implements OnInit {
  vehiculos: Vehiculo[] = [];
  vehiculoActual: Vehiculo = this.getVehiculoVacio();
  mostrarForm = false;
  modoEdicion = false;

  constructor(private vehiculoService: VehiculoService) {}

  ngOnInit(): void {
    this.vehiculoService.getVehiculos().subscribe(
      vehiculos => this.vehiculos = vehiculos
    );
  }

  mostrarFormulario(): void {
    this.mostrarForm = !this.mostrarForm;
    if (!this.mostrarForm) {
      this.cancelar();
    }
  }

  guardarVehiculo(): void {
    if (this.modoEdicion) {
      this.vehiculoService.actualizarVehiculo(this.vehiculoActual);
      alert('Vehículo actualizado exitosamente');
    } else {
      this.vehiculoService.agregarVehiculo(this.vehiculoActual);
      alert('Vehículo agregado exitosamente');
    }
    this.cancelar();
  }

  editarVehiculo(vehiculo: Vehiculo): void {
    this.vehiculoActual = { ...vehiculo };
    this.modoEdicion = true;
    this.mostrarForm = true;
  }

  eliminarVehiculo(id: string): void {
    if (confirm('¿Está seguro de eliminar este vehículo?')) {
      if (this.vehiculoService.eliminarVehiculo(id)) {
        alert('Vehículo eliminado exitosamente');
      }
    }
  }

  cancelar(): void {
    this.vehiculoActual = this.getVehiculoVacio();
    this.mostrarForm = false;
    this.modoEdicion = false;
  }

  private getVehiculoVacio(): Vehiculo {
    return {
      id: '',
      codigo: '',
      nombre: '',
      tarifaDiaria: 0,
      edadMinima: 'Cualquier edad',
      estado: 'Disponible'
    };
  }
}