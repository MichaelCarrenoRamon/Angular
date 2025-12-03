import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DevolucionService } from '../../services/devolucion.service';
import { AlquilerService } from '../../services/alquiler.service';
import { ClienteService } from '../../services/cliente.service';
import { VehiculoService } from '../../services/vehiculo.service';
import { Devolucion } from '../../models/devolucion.model';
import { Alquiler } from '../../models/alquiler.model';

@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>Gestión de Devoluciones</h2>
        <button class="btn btn-primary" (click)="mostrarFormulario()">
          {{ mostrarForm ? 'Cancelar' : '+ Nueva Devolución' }}
        </button>
      </div>

      <!-- Formulario -->
      <div class="card" *ngIf="mostrarForm">
        <h3>Registrar Devolución</h3>
        <form (ngSubmit)="registrarDevolucion()">
          <div class="form-row">
            <div class="form-group">
              <label>Alquiler Activo:</label>
              <select [(ngModel)]="alquilerSeleccionadoId" name="alquiler" required 
                      (change)="onAlquilerChange()">
                <option value="">Seleccione un alquiler</option>
                <option *ngFor="let alquiler of alquileresActivos" [value]="alquiler.id">
                  {{ obtenerNombreCliente(alquiler.clienteId) }} - 
                  {{ obtenerNombreVehiculo(alquiler.vehiculoId) }} - 
                  Inicio: {{ alquiler.fechaInicio | date:'dd/MM/yyyy' }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Fecha de Devolución:</label>
              <input type="date" [(ngModel)]="fechaDevolucion" name="fechaDevolucion" required>
            </div>
          </div>

          <!-- Información del Alquiler -->
          <div class="info-alquiler" *ngIf="alquilerSeleccionado">
            <h4>📋 Información del Alquiler</h4>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Cliente:</span>
                <span class="info-value">{{ obtenerNombreCliente(alquilerSeleccionado.clienteId) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Vehículo:</span>
                <span class="info-value">{{ obtenerNombreVehiculo(alquilerSeleccionado.vehiculoId) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Fecha Inicio:</span>
                <span class="info-value">{{ alquilerSeleccionado.fechaInicio | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Fecha Tentativa:</span>
                <span class="info-value">{{ alquilerSeleccionado.fechaTentativa | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Días Alquilados:</span>
                <span class="info-value">{{ alquilerSeleccionado.dias }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Depósito:</span>
                <span class="info-value">\${{ alquilerSeleccionado.deposito.toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Vista Previa del Cálculo -->
          <div class="preview" *ngIf="alquilerSeleccionado && fechaDevolucion">
            <h4>💰 Cálculo de Devolución</h4>
            <div class="preview-content">
              <div class="calc-row">
                <span>Fecha Tentativa:</span>
                <span>{{ alquilerSeleccionado.fechaTentativa | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="calc-row">
                <span>Fecha Devolución:</span>
                <span>{{ fechaDevolucion | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="calc-row" [class.warning]="calcularDiasRetraso() > 0">
                <span>Días de Mora:</span>
                <span class="badge-mora">{{ calcularDiasRetraso() }}</span>
              </div>
              
              <div class="divider"></div>
              
              <div class="calc-row">
                <span>Tarifa Diaria del Vehículo:</span>
                <span>\${{ obtenerTarifaVehiculo() }}</span>
              </div>
              <div class="calc-row" *ngIf="calcularMultaPorRetraso() > 0" [class.danger]="true">
                <span>Multa por Retraso (10% tarifa × días mora):</span>
                <span>\${{ calcularMultaPorRetraso().toFixed(2) }}</span>
              </div>
              
              <div class="divider"></div>
              
              <div class="calc-row">
                <span>Depósito Original:</span>
                <span>\${{ alquilerSeleccionado.deposito.toFixed(2) }}</span>
              </div>
              <div class="calc-row" [class.success]="calcularDepositoDevuelto() > 0">
                <span>Depósito a Devolver:</span>
                <span>\${{ calcularDepositoDevuelto().toFixed(2) }}</span>
              </div>
              
              <div class="divider"></div>
              
              <div class="calc-row total" [class.danger]="calcularTotalAPagar() > 0" 
                   [class.success]="calcularTotalAPagar() === 0">
                <span><strong>TOTAL A PAGAR POR CLIENTE:</strong></span>
                <span><strong>\${{ calcularTotalAPagar().toFixed(2) }}</strong></span>
              </div>
              
              <div class="alert" *ngIf="calcularTotalAPagar() > 0">
                ⚠️ La multa supera el depósito. El cliente debe pagar la diferencia.
              </div>
              <div class="alert success" *ngIf="calcularTotalAPagar() === 0 && calcularDiasRetraso() === 0">
                ✅ Devolución a tiempo. Se devolverá el depósito completo.
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-success" 
                    [disabled]="!alquilerSeleccionadoId || !fechaDevolucion">
              Registrar Devolución
            </button>
            <button type="button" class="btn btn-secondary" (click)="cancelar()">
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Tabla de Devoluciones -->
      <div class="card">
        <h3>Historial de Devoluciones</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Vehículo</th>
              <th>Fecha Tentativa</th>
              <th>Fecha Devolución</th>
              <th>Días Mora</th>
              <th>Multa</th>
              <th>Depósito Devuelto</th>
              <th>Total a Pagar</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let devolucion of devoluciones">
              <td>{{ obtenerNombreClientePorDevolucion(devolucion) }}</td>
              <td>{{ obtenerNombreVehiculoPorDevolucion(devolucion) }}</td>
              <td>{{ obtenerFechaTentativa(devolucion) | date:'dd/MM/yyyy' }}</td>
              <td>{{ devolucion.fechaDevolucion | date:'dd/MM/yyyy' }}</td>
              <td>
                <span class="badge" [class.badge-warning]="devolucion.diasRetraso > 0"
                      [class.badge-success]="devolucion.diasRetraso === 0">
                  {{ devolucion.diasRetraso }}
                </span>
              </td>
              <td>
                <span [class.text-danger]="devolucion.multaPorRetraso > 0">
                  \${{ devolucion.multaPorRetraso.toFixed(2) }}
                </span>
              </td>
              <td>
                <span class="text-success">
                  \${{ devolucion.depositoDevuelto.toFixed(2) }}
                </span>
              </td>
              <td>
                <span class="total-col" [class.text-danger]="devolucion.totalAPagar > 0">
                  \${{ devolucion.totalAPagar.toFixed(2) }}
                </span>
              </td>
            </tr>
            <tr *ngIf="devoluciones.length === 0">
              <td colspan="8" class="text-center">No hay devoluciones registradas</td>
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

    .info-alquiler {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 1.5rem;
      margin: 1.5rem 0;
      border-left: 4px solid #17a2b8;
    }

    .info-alquiler h4 {
      margin: 0 0 1rem 0;
      color: #17a2b8;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }

    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem;
      background: white;
      border-radius: 5px;
    }

    .info-label {
      font-weight: 500;
      color: #666;
    }

    .info-value {
      font-weight: 600;
      color: #333;
    }

    .preview {
      background: #fff3cd;
      border-radius: 8px;
      padding: 1.5rem;
      margin: 1.5rem 0;
      border-left: 4px solid #ffc107;
    }

    .preview h4 {
      margin: 0 0 1rem 0;
      color: #856404;
    }

    .preview-content {
      background: white;
      padding: 1rem;
      border-radius: 5px;
    }

    .calc-row {
      display: flex;
      justify-content: space-between;
      padding: 0.7rem;
      border-bottom: 1px solid #f0f0f0;
    }

    .calc-row.warning {
      background: #fff3cd;
      font-weight: 500;
    }

    .calc-row.danger {
      background: #f8d7da;
      color: #721c24;
    }

    .calc-row.success {
      background: #d4edda;
      color: #155724;
    }

    .calc-row.total {
      background: #e7f3ff;
      font-size: 1.1rem;
      margin-top: 0.5rem;
      border: none;
    }

    .divider {
      height: 2px;
      background: #ddd;
      margin: 0.5rem 0;
    }

    .badge-mora {
      background: #dc3545;
      color: white;
      padding: 0.3rem 0.8rem;
      border-radius: 15px;
      font-weight: 600;
    }

    .alert {
      margin-top: 1rem;
      padding: 1rem;
      border-radius: 5px;
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .alert.success {
      background: #d4edda;
      color: #155724;
      border-color: #c3e6cb;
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

    .badge-warning {
      background: #fff3cd;
      color: #856404;
    }

    .text-danger {
      color: #dc3545;
      font-weight: 600;
    }

    .text-success {
      color: #28a745;
      font-weight: 600;
    }

    .total-col {
      font-weight: 700;
      font-size: 1.05rem;
    }

    .text-center {
      text-align: center;
      color: #6c757d;
      padding: 2rem;
    }
  `]
})
export class DevolucionesComponent implements OnInit {
  devoluciones: Devolucion[] = [];
  alquileresActivos: Alquiler[] = [];
  alquilerSeleccionadoId: string = '';
  alquilerSeleccionado: Alquiler | null = null;
  fechaDevolucion: string = '';
  mostrarForm = false;

  constructor(
    private devolucionService: DevolucionService,
    private alquilerService: AlquilerService,
    private clienteService: ClienteService,
    private vehiculoService: VehiculoService
  ) {}

  ngOnInit(): void {
    this.devolucionService.getDevoluciones().subscribe(
      devoluciones => this.devoluciones = devoluciones
    );
    this.cargarAlquileresActivos();
  }

  mostrarFormulario(): void {
    this.mostrarForm = !this.mostrarForm;
    if (this.mostrarForm) {
      this.cargarAlquileresActivos();
    } else {
      this.cancelar();
    }
  }

  cargarAlquileresActivos(): void {
    this.alquileresActivos = this.alquilerService.getAlquileresActivos();
  }

  onAlquilerChange(): void {
    this.alquilerSeleccionado = this.alquileresActivos.find(
      a => a.id === this.alquilerSeleccionadoId
    ) || null;
  }

  registrarDevolucion(): void {
    const devolucion = this.devolucionService.registrarDevolucion(
      this.alquilerSeleccionadoId,
      new Date(this.fechaDevolucion)
    );

    if (devolucion) {
      alert('Devolución registrada exitosamente');
      this.cancelar();
      this.cargarAlquileresActivos();
    } else {
      alert('Error al registrar la devolución');
    }
  }

  calcularDiasRetraso(): number {
    if (!this.alquilerSeleccionado || !this.fechaDevolucion) return 0;
    const tentativa = new Date(this.alquilerSeleccionado.fechaTentativa).getTime();
    const devolucion = new Date(this.fechaDevolucion).getTime();
    const diferencia = devolucion - tentativa;
    const dias = Math.ceil(diferencia / (1000 * 60 * 60 * 24));
    return dias > 0 ? dias : 0;
  }

  obtenerTarifaVehiculo(): number {
    if (!this.alquilerSeleccionado) return 0;
    const vehiculo = this.vehiculoService.getVehiculoById(this.alquilerSeleccionado.vehiculoId);
    return vehiculo ? vehiculo.tarifaDiaria : 0;
  }

  calcularMultaPorRetraso(): number {
    const diasRetraso = this.calcularDiasRetraso();
    const tarifa = this.obtenerTarifaVehiculo();
    return diasRetraso > 0 ? (tarifa * 0.10) * diasRetraso : 0;
  }

  calcularDepositoDevuelto(): number {
    if (!this.alquilerSeleccionado) return 0;
    const multa = this.calcularMultaPorRetraso();
    const deposito = this.alquilerSeleccionado.deposito;
    
    if (multa > deposito) {
      return 0;
    } else {
      return deposito - multa;
    }
  }

  calcularTotalAPagar(): number {
    if (!this.alquilerSeleccionado) return 0;
    const multa = this.calcularMultaPorRetraso();
    const deposito = this.alquilerSeleccionado.deposito;
    
    if (multa > deposito) {
      return multa - deposito;
    } else {
      return 0;
    }
  }

  obtenerNombreCliente(clienteId: string): string {
    const cliente = this.clienteService.getClienteById(clienteId);
    return cliente ? `${cliente.nombre} ${cliente.apellido}` : 'N/A';
  }

  obtenerNombreVehiculo(vehiculoId: string): string {
    const vehiculo = this.vehiculoService.getVehiculoById(vehiculoId);
    return vehiculo ? `${vehiculo.codigo} - ${vehiculo.nombre}` : 'N/A';
  }

  obtenerNombreClientePorDevolucion(devolucion: Devolucion): string {
    const alquiler = this.alquilerService.getAlquilerById(devolucion.alquilerId);
    return alquiler ? this.obtenerNombreCliente(alquiler.clienteId) : 'N/A';
  }

  obtenerNombreVehiculoPorDevolucion(devolucion: Devolucion): string {
    const alquiler = this.alquilerService.getAlquilerById(devolucion.alquilerId);
    return alquiler ? this.obtenerNombreVehiculo(alquiler.vehiculoId) : 'N/A';
  }

  obtenerFechaTentativa(devolucion: Devolucion): Date {
    const alquiler = this.alquilerService.getAlquilerById(devolucion.alquilerId);
    return alquiler ? alquiler.fechaTentativa : new Date();
  }

  cancelar(): void {
    this.alquilerSeleccionadoId = '';
    this.alquilerSeleccionado = null;
    this.fechaDevolucion = '';
    this.mostrarForm = false;
  }
}