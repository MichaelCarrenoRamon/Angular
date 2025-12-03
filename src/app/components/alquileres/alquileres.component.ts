import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlquilerService } from '../../services/alquiler.service';
import { ClienteService } from '../../services/cliente.service';
import { VehiculoService } from '../../services/vehiculo.service';
import { Alquiler } from '../../models/alquiler.model';
import { Cliente } from '../../models/cliente.model';
import { Vehiculo } from '../../models/vehiculo.model';

@Component({
  selector: 'app-alquileres',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>Gestión de Alquileres</h2>
        <button class="btn btn-primary" (click)="mostrarFormulario()">
          {{ mostrarForm ? 'Cancelar' : '+ Nuevo Alquiler' }}
        </button>
      </div>

      <!-- Formulario -->
      <div class="card" *ngIf="mostrarForm">
        <h3>Nuevo Alquiler</h3>
        <form (ngSubmit)="crearAlquiler()">
          <div class="form-row">
            <div class="form-group">
              <label>Cliente:</label>
              <select [(ngModel)]="nuevoAlquiler.clienteId" name="cliente" required>
                <option value="">Seleccione un cliente</option>
                <option *ngFor="let cliente of clientes" [value]="cliente.id">
                  {{ cliente.nombre }} {{ cliente.apellido }} - {{ cliente.dni }}
                  {{ cliente.esFrecuente ? '⭐' : '' }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Vehículo:</label>
              <select [(ngModel)]="nuevoAlquiler.vehiculoId" name="vehiculo" required>
                <option value="">Seleccione un vehículo</option>
                <option *ngFor="let vehiculo of vehiculosDisponibles" [value]="vehiculo.id">
                  {{ vehiculo.codigo }} - {{ vehiculo.nombre }} (\${{ vehiculo.tarifaDiaria }}/día)
                </option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Fecha de Inicio:</label>
              <input type="date" [(ngModel)]="fechaInicio" name="fechaInicio" required>
            </div>
            <div class="form-group">
              <label>Fecha Tentativa de Devolución:</label>
              <input type="date" [(ngModel)]="fechaTentativa" name="fechaTentativa" required>
            </div>
          </div>

          <div class="preview" *ngIf="nuevoAlquiler.clienteId && nuevoAlquiler.vehiculoId && fechaInicio && fechaTentativa">
            <h4>Vista Previa del Cálculo</h4>
            <div class="preview-content">
              <p><strong>Días:</strong> {{ calcularDias() }}</p>
              <p><strong>Importe:</strong> \${{ calcularImporte().toFixed(2) }}</p>
              <p *ngIf="calcularDescuentoUsoExtendido() > 0">
                <strong>Desc. Uso Extendido (15%):</strong> -\${{ calcularDescuentoUsoExtendido().toFixed(2) }}
              </p>
              <p *ngIf="calcularDescuentoClienteFrecuente() > 0">
                <strong>Desc. Cliente Frecuente (10%):</strong> -\${{ calcularDescuentoClienteFrecuente().toFixed(2) }}
              </p>
              <p><strong>Depósito (12%):</strong> \${{ calcularDeposito().toFixed(2) }}</p>
              <p class="total"><strong>TOTAL A PAGAR:</strong> \${{ calcularTotal().toFixed(2) }}</p>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-success" 
                    [disabled]="!nuevoAlquiler.clienteId || !nuevoAlquiler.vehiculoId || !fechaInicio || !fechaTentativa">
              Registrar Alquiler
            </button>
            <button type="button" class="btn btn-secondary" (click)="cancelar()">
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Tabla -->
      <div class="card">
        <h3>Lista de Alquileres</h3>
        <div class="filters">
          <button class="btn-filter" [class.active]="filtroEstado === 'Todos'" (click)="filtroEstado = 'Todos'">
            Todos ({{ alquileres.length }})
          </button>
          <button class="btn-filter" [class.active]="filtroEstado === 'Activo'" (click)="filtroEstado = 'Activo'">
            Activos ({{ contarPorEstado('Activo') }})
          </button>
          <button class="btn-filter" [class.active]="filtroEstado === 'Devuelto'" (click)="filtroEstado = 'Devuelto'">
            Devueltos ({{ contarPorEstado('Devuelto') }})
          </button>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Vehículo</th>
              <th>Fecha Inicio</th>
              <th>Fecha Tentativa</th>
              <th>Días</th>
              <th>Importe</th>
              <th>Descuentos</th>
              <th>Depósito</th>
              <th>Subtotal</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let alquiler of alquileresFiltrados()">
              <td>{{ obtenerNombreCliente(alquiler.clienteId) }}</td>
              <td>{{ obtenerNombreVehiculo(alquiler.vehiculoId) }}</td>
              <td>{{ alquiler.fechaInicio | date:'dd/MM/yyyy' }}</td>
              <td>{{ alquiler.fechaTentativa | date:'dd/MM/yyyy' }}</td>
              <td>{{ alquiler.dias }}</td>
              <td>\${{ alquiler.importe.toFixed(2) }}</td>
              <td>
                <div class="descuentos">
                  <span *ngIf="alquiler.descuentoUsoExtendido > 0" class="desc-badge">
                    Ext: \${{ alquiler.descuentoUsoExtendido.toFixed(2) }}
                  </span>
                  <span *ngIf="alquiler.descuentoClienteFrecuente > 0" class="desc-badge">
                    Frec: \${{ alquiler.descuentoClienteFrecuente.toFixed(2) }}
                  </span>
                </div>
              </td>
              <td>\${{ alquiler.deposito.toFixed(2) }}</td>
              <td class="total-col">\${{ alquiler.subtotal.toFixed(2) }}</td>
              <td>
                <span class="badge" [class.badge-success]="alquiler.estado === 'Activo'" 
                      [class.badge-secondary]="alquiler.estado === 'Devuelto'">
                  {{ alquiler.estado }}
                </span>
              </td>
            </tr>
            <tr *ngIf="alquileresFiltrados().length === 0">
              <td colspan="10" class="text-center">No hay alquileres registrados</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1600px;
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

    .preview {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 1.5rem;
      margin: 1.5rem 0;
      border-left: 4px solid #667eea;
    }

    .preview h4 {
      margin: 0 0 1rem 0;
      color: #667eea;
    }

    .preview-content p {
      margin: 0.5rem 0;
      color: #555;
    }

    .preview-content .total {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 2px solid #ddd;
      font-size: 1.2rem;
      color: #28a745;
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

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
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

    .btn-success:hover:not(:disabled) {
      background: #218838;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #5a6268;
    }

    .filters {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }

    .btn-filter {
      padding: 0.5rem 1rem;
      border: 2px solid #ddd;
      background: white;
      border-radius: 5px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-filter:hover {
      border-color: #667eea;
    }

    .btn-filter.active {
      background: #667eea;
      color: white;
      border-color: #667eea;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }

    .table thead {
      background: #f8f9fa;
    }

    .table th,
    .table td {
      padding: 0.8rem;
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

    .descuentos {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }

    .desc-badge {
      background: #d4edda;
      color: #155724;
      padding: 0.2rem 0.5rem;
      border-radius: 3px;
      font-size: 0.75rem;
      display: inline-block;
    }

    .total-col {
      font-weight: 600;
      color: #28a745;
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

    .badge-secondary {
      background: #e7e7e7;
      color: #6c757d;
    }

    .text-center {
      text-align: center;
      color: #6c757d;
      padding: 2rem;
    }
  `]
})
export class AlquileresComponent implements OnInit {
  alquileres: Alquiler[] = [];
  clientes: Cliente[] = [];
  vehiculosDisponibles: Vehiculo[] = [];
  mostrarForm = false;
  filtroEstado: string = 'Todos';

  nuevoAlquiler = {
    clienteId: '',
    vehiculoId: '',
  };

  fechaInicio: string = '';
  fechaTentativa: string = '';

  constructor(
    private alquilerService: AlquilerService,
    private clienteService: ClienteService,
    private vehiculoService: VehiculoService
  ) {}

  ngOnInit(): void {
    this.alquilerService.getAlquileres().subscribe(
      alquileres => this.alquileres = alquileres
    );
    this.clienteService.getClientes().subscribe(
      clientes => this.clientes = clientes
    );
    this.cargarVehiculosDisponibles();
  }

  mostrarFormulario(): void {
    this.mostrarForm = !this.mostrarForm;
    if (this.mostrarForm) {
      this.cargarVehiculosDisponibles();
    } else {
      this.cancelar();
    }
  }

  cargarVehiculosDisponibles(): void {
    this.vehiculosDisponibles = this.vehiculoService.getVehiculosDisponibles();
  }

  crearAlquiler(): void {
    const alquiler = this.alquilerService.crearAlquiler({
      clienteId: this.nuevoAlquiler.clienteId,
      vehiculoId: this.nuevoAlquiler.vehiculoId,
      fechaInicio: new Date(this.fechaInicio),
      fechaTentativa: new Date(this.fechaTentativa)
    });

    if (alquiler) {
      alert('Alquiler registrado exitosamente');
      this.cancelar();
      this.cargarVehiculosDisponibles();
    }
  }

  calcularDias(): number {
    if (!this.fechaInicio || !this.fechaTentativa) return 0;
    const inicio = new Date(this.fechaInicio).getTime();
    const fin = new Date(this.fechaTentativa).getTime();
    return Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24));
  }

  calcularImporte(): number {
    const vehiculo = this.vehiculosDisponibles.find(v => v.id === this.nuevoAlquiler.vehiculoId);
    if (!vehiculo) return 0;
    return this.calcularDias() * vehiculo.tarifaDiaria;
  }

  calcularDescuentoUsoExtendido(): number {
    const dias = this.calcularDias();
    return dias > 5 ? this.calcularImporte() * 0.15 : 0;
  }

  calcularDescuentoClienteFrecuente(): number {
    const cliente = this.clientes.find(c => c.id === this.nuevoAlquiler.clienteId);
    return cliente?.esFrecuente ? this.calcularImporte() * 0.10 : 0;
  }

  calcularDeposito(): number {
    return this.calcularImporte() * 0.12;
  }

  calcularTotal(): number {
    return this.calcularImporte() - this.calcularDescuentoUsoExtendido() 
           - this.calcularDescuentoClienteFrecuente() + this.calcularDeposito();
  }

  alquileresFiltrados(): Alquiler[] {
    if (this.filtroEstado === 'Todos') {
      return this.alquileres;
    }
    return this.alquileres.filter(a => a.estado === this.filtroEstado);
  }

  contarPorEstado(estado: string): number {
    return this.alquileres.filter(a => a.estado === estado).length;
  }

  obtenerNombreCliente(clienteId: string): string {
    const cliente = this.clientes.find(c => c.id === clienteId);
    return cliente ? `${cliente.nombre} ${cliente.apellido}` : 'N/A';
  }

  obtenerNombreVehiculo(vehiculoId: string): string {
    const vehiculo = this.vehiculoService.getVehiculoById(vehiculoId);
    return vehiculo ? `${vehiculo.codigo} - ${vehiculo.nombre}` : 'N/A';
  }

  cancelar(): void {
    this.nuevoAlquiler = {
      clienteId: '',
      vehiculoId: '',
    };
    this.fechaInicio = '';
    this.fechaTentativa = '';
    this.mostrarForm = false;
  }
}