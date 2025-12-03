import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlquilerService } from '../../services/alquiler.service';
import { DevolucionService } from '../../services/devolucion.service';

@Component({
  selector: 'app-consultas',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <h2>📊 Consultas y Reportes</h2>

      <!-- Consulta 1: Clientes con más de un alquiler -->
      <div class="card">
        <div class="card-header">
          <h3>1️⃣ Clientes que alquilaron más de un vehículo</h3>
          <span class="badge-count">{{ consulta1.length }} resultados</span>
        </div>
        <div class="card-body">
          <table class="table" *ngIf="consulta1.length > 0">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Cantidad de Alquileres</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of consulta1">
                <td>{{ item.cliente }}</td>
                <td>
                  <span class="badge badge-primary">{{ item.cantidadAlquileres }}</span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="no-data" *ngIf="consulta1.length === 0">
            No hay clientes con más de un alquiler
          </div>
        </div>
      </div>

      <!-- Consulta 2: Vehículos más alquilados -->
      <div class="card">
        <div class="card-header">
          <h3>2️⃣ Vehículos más alquilados</h3>
          <span class="badge-count">{{ consulta2.length }} resultados</span>
        </div>
        <div class="card-body">
          <table class="table" *ngIf="consulta2.length > 0">
            <thead>
              <tr>
                <th>Ranking</th>
                <th>Código</th>
                <th>Vehículo</th>
                <th>Veces Alquilado</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of consulta2; let i = index" 
                  [class.top-1]="i === 0" 
                  [class.top-2]="i === 1" 
                  [class.top-3]="i === 2">
                <td>
                  <span class="ranking" [class.gold]="i === 0" 
                        [class.silver]="i === 1" 
                        [class.bronze]="i === 2">
                    {{ i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1) }}
                  </span>
                </td>
                <td>{{ item.codigo }}</td>
                <td>{{ item.vehiculo }}</td>
                <td>
                  <span class="badge badge-success">{{ item.vecesAlquilado }}</span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="no-data" *ngIf="consulta2.length === 0">
            No hay vehículos alquilados aún
          </div>
        </div>
      </div>

      <!-- Consulta 3: Alquileres con descuentos -->
      <div class="card">
        <div class="card-header">
          <h3>3️⃣ Alquileres con descuento de cliente frecuente y uso extendido</h3>
          <span class="badge-count">{{ consulta3.length }} resultados</span>
        </div>
        <div class="card-body">
          <table class="table" *ngIf="consulta3.length > 0">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Vehículo</th>
                <th>Desc. Uso Extendido</th>
                <th>Desc. Cliente Frecuente</th>
                <th>Total Descuentos</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of consulta3">
                <td>{{ item.cliente }}</td>
                <td>{{ item.vehiculo }}</td>
                <td class="text-success">\${{ item.descuentoUsoExtendido.toFixed(2) }}</td>
                <td class="text-success">\${{ item.descuentoClienteFrecuente.toFixed(2) }}</td>
                <td>
                  <span class="badge badge-success">
                    \${{ item.totalDescuentos.toFixed(2) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="no-data" *ngIf="consulta3.length === 0">
            No hay alquileres con ambos descuentos aplicados
          </div>
        </div>
      </div>

      <!-- Consulta 4: Total recaudado -->
      <div class="card highlight">
        <div class="card-header">
          <h3>4️⃣ Total recaudado por ECO-MOVE S.A.</h3>
        </div>
        <div class="card-body">
          <div class="totales-grid">
            <div class="total-item">
              <div class="total-icon">💰</div>
              <div class="total-info">
                <span class="total-label">Importes Netos</span>
                <span class="total-value">\${{ consulta4.totalImportes.toFixed(2) }}</span>
              </div>
            </div>
            <div class="total-item">
              <div class="total-icon">🏦</div>
              <div class="total-info">
                <span class="total-label">Depósitos</span>
                <span class="total-value">\${{ consulta4.totalDepositos.toFixed(2) }}</span>
              </div>
            </div>
            <div class="total-item">
              <div class="total-icon">⚠️</div>
              <div class="total-info">
                <span class="total-label">Multas</span>
                <span class="total-value">\${{ consulta4.totalMultas.toFixed(2) }}</span>
              </div>
            </div>
            <div class="total-item grand-total">
              <div class="total-icon">🎯</div>
              <div class="total-info">
                <span class="total-label">TOTAL RECAUDADO</span>
                <span class="total-value">\${{ consulta4.totalRecaudado.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Consulta 5: Clientes con multa mayor al depósito -->
      <div class="card">
        <div class="card-header">
          <h3>5️⃣ Clientes que devolvieron tarde y pagaron multa mayor al depósito</h3>
          <span class="badge-count">{{ consulta5.length }} resultados</span>
        </div>
        <div class="card-body">
          <table class="table" *ngIf="consulta5.length > 0">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Vehículo</th>
                <th>Días de Retraso</th>
                <th>Multa</th>
                <th>Depósito</th>
                <th>Total a Pagar</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of consulta5">
                <td>{{ item.cliente }}</td>
                <td>{{ item.vehiculo }}</td>
                <td>
                  <span class="badge badge-warning">{{ item.diasRetraso }} días</span>
                </td>
                <td class="text-danger">\${{ item.multaPorRetraso.toFixed(2) }}</td>
                <td>\${{ item.deposito.toFixed(2) }}</td>
                <td>
                  <span class="badge badge-danger">
                    \${{ item.totalAPagar.toFixed(2) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="no-data" *ngIf="consulta5.length === 0">
            No hay clientes con multas mayores al depósito
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1400px;
      margin: 2rem auto;
      padding: 0 2rem;
    }

    h2 {
      color: #333;
      margin-bottom: 2rem;
      font-size: 2rem;
    }

    .card {
      background: white;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
      overflow: hidden;
    }

    .card.highlight {
      border: 2px solid #667eea;
    }

    .card-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1.5rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-header h3 {
      margin: 0;
      font-size: 1.3rem;
    }

    .badge-count {
      background: rgba(255,255,255,0.3);
      padding: 0.4rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .card-body {
      padding: 2rem;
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

    .table tbody tr {
      transition: background 0.2s;
    }

    .table tbody tr:hover {
      background: #f8f9fa;
    }

    .table tbody tr.top-1 {
      background: rgba(255, 215, 0, 0.1);
    }

    .table tbody tr.top-2 {
      background: rgba(192, 192, 192, 0.1);
    }

    .table tbody tr.top-3 {
      background: rgba(205, 127, 50, 0.1);
    }

    .ranking {
      font-size: 1.5rem;
      font-weight: bold;
    }

    .ranking.gold {
      color: #FFD700;
    }

    .ranking.silver {
      color: #C0C0C0;
    }

    .ranking.bronze {
      color: #CD7F32;
    }

    .badge {
      padding: 0.4rem 0.8rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .badge-primary {
      background: #667eea;
      color: white;
    }

    .badge-success {
      background: #28a745;
      color: white;
    }

    .badge-warning {
      background: #ffc107;
      color: #856404;
    }

    .badge-danger {
      background: #dc3545;
      color: white;
    }

    .text-success {
      color: #28a745;
      font-weight: 600;
    }

    .text-danger {
      color: #dc3545;
      font-weight: 600;
    }

    .no-data {
      text-align: center;
      padding: 3rem;
      color: #6c757d;
      font-style: italic;
    }

    .totales-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .total-item {
      background: #f8f9fa;
      border-radius: 10px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: transform 0.3s, box-shadow 0.3s;
    }

    .total-item:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }

    .total-item.grand-total {
      background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
      color: white;
      grid-column: 1 / -1;
    }

    .total-icon {
      font-size: 3rem;
    }

    .total-info {
      display: flex;
      flex-direction: column;
    }

    .total-label {
      font-size: 0.9rem;
      opacity: 0.8;
      margin-bottom: 0.3rem;
    }

    .total-item.grand-total .total-label {
      opacity: 1;
      font-weight: 600;
    }

    .total-value {
      font-size: 1.8rem;
      font-weight: bold;
    }

    @media (max-width: 768px) {
      .table {
        font-size: 0.85rem;
      }

      .table th,
      .table td {
        padding: 0.5rem;
      }

      .totales-grid {
        grid-template-columns: 1fr;
      }

      .total-item.grand-total {
        grid-column: 1;
      }
    }
  `]
})
export class ConsultasComponent implements OnInit {
  consulta1: any[] = [];
  consulta2: any[] = [];
  consulta3: any[] = [];
  consulta4: any = {
    totalImportes: 0,
    totalDepositos: 0,
    totalMultas: 0,
    totalRecaudado: 0
  };
  consulta5: any[] = [];

  constructor(
    private alquilerService: AlquilerService,
    private devolucionService: DevolucionService
  ) {}

  ngOnInit(): void {
    this.cargarConsultas();
  }

  cargarConsultas(): void {
    // Consulta 1: Clientes con más de un alquiler
    this.consulta1 = this.alquilerService.getClientesConMasDeUnAlquiler();

    // Consulta 2: Vehículos más alquilados
    this.consulta2 = this.alquilerService.getVehiculosMasAlquilados();

    // Consulta 3: Alquileres con descuentos
    this.consulta3 = this.alquilerService.getAlquileresConDescuentos();

    // Consulta 4: Total recaudado
    this.consulta4 = this.devolucionService.getTotalRecaudado();

    // Consulta 5: Clientes con multa mayor al depósito
    this.consulta5 = this.devolucionService.getClientesConMultaMayorAlDeposito();
  }
}