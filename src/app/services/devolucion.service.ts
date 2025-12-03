import { Injectable } from '@angular/core';
import { Devolucion } from '../models/devolucion.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { AlquilerService } from './alquiler.service';
import { VehiculoService } from './vehiculo.service';
import { ClienteService } from './cliente.service';

@Injectable({
  providedIn: 'root'
})
export class DevolucionService {
  private devoluciones: Devolucion[] = [];
  private devolucionesSubject = new BehaviorSubject<Devolucion[]>(this.devoluciones);

  constructor(
    private alquilerService: AlquilerService,
    private vehiculoService: VehiculoService,
    private clienteService: ClienteService
  ) {}

  getDevoluciones(): Observable<Devolucion[]> {
    return this.devolucionesSubject.asObservable();
  }

  registrarDevolucion(alquilerId: string, fechaDevolucion: Date): Devolucion | null {
    const alquiler = this.alquilerService.getAlquilerById(alquilerId);
    
    if (!alquiler || alquiler.estado === 'Devuelto') {
      return null;
    }

    const vehiculo = this.vehiculoService.getVehiculoById(alquiler.vehiculoId);
    if (!vehiculo) return null;

    // Calcular días de retraso
    const diasRetraso = this.calcularDiasRetraso(alquiler.fechaTentativa, fechaDevolucion);
    
    // Calcular multa por retraso
    const tarifaDiaria = vehiculo.tarifaDiaria;
    const multaPorRetraso = diasRetraso > 0 ? (tarifaDiaria * 0.10) * diasRetraso : 0;

    // Calcular depósito devuelto
    let depositoDevuelto = alquiler.deposito;
    let totalAPagar = 0;

    if (multaPorRetraso > alquiler.deposito) {
      // La multa supera el depósito
      totalAPagar = multaPorRetraso - alquiler.deposito;
      depositoDevuelto = 0;
    } else {
      // El depósito cubre la multa
      depositoDevuelto = alquiler.deposito - multaPorRetraso;
      totalAPagar = 0;
    }

    const devolucion: Devolucion = {
      id: this.generateId(),
      alquilerId,
      fechaDevolucion,
      diasRetraso,
      multaPorRetraso,
      depositoDevuelto,
      totalAPagar
    };

    this.devoluciones.push(devolucion);
    this.alquilerService.devolverVehiculo(alquilerId);
    this.devolucionesSubject.next(this.devoluciones);

    return devolucion;
  }

  private calcularDiasRetraso(fechaTentativa: Date, fechaDevolucion: Date): number {
    const tentativa = new Date(fechaTentativa).getTime();
    const devolucion = new Date(fechaDevolucion).getTime();
    const diferencia = devolucion - tentativa;
    const dias = Math.ceil(diferencia / (1000 * 60 * 60 * 24));
    return dias > 0 ? dias : 0;
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Consultas LINQ to Object

  // 4. Total recaudado por ECO-MOVE (importe neto + depósitos + multas)
  getTotalRecaudado(): any {
    const alquileres = this.alquilerService.getAlquileres();
    let totalImportes = 0;
    let totalDepositos = 0;
    let totalMultas = 0;

    alquileres.subscribe(alqs => {
      alqs.forEach(alq => {
        totalImportes += alq.importe - alq.descuentoUsoExtendido - alq.descuentoClienteFrecuente;
        totalDepositos += alq.deposito;
      });
    });

    this.devoluciones.forEach(dev => {
      totalMultas += dev.multaPorRetraso;
    });

    return {
      totalImportes,
      totalDepositos,
      totalMultas,
      totalRecaudado: totalImportes + totalDepositos + totalMultas
    };
  }

  // 5. Clientes que devolvieron tarde y pagaron multa mayor al depósito
  getClientesConMultaMayorAlDeposito(): any[] {
    return this.devoluciones
      .filter(dev => dev.totalAPagar > 0)
      .map(devolucion => {
        const alquiler = this.alquilerService.getAlquilerById(devolucion.alquilerId);
        if (!alquiler) return null;

        const cliente = this.clienteService.getClienteById(alquiler.clienteId);
        const vehiculo = this.vehiculoService.getVehiculoById(alquiler.vehiculoId);

        return {
          cliente: cliente ? `${cliente.nombre} ${cliente.apellido}` : 'N/A',
          vehiculo: vehiculo ? vehiculo.nombre : 'N/A',
          diasRetraso: devolucion.diasRetraso,
          multaPorRetraso: devolucion.multaPorRetraso,
          deposito: alquiler.deposito,
          totalAPagar: devolucion.totalAPagar
        };
      })
      .filter(item => item !== null);
  }
}