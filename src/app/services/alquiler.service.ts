import { Injectable } from '@angular/core';
import { Alquiler } from '../models/alquiler.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { VehiculoService } from './vehiculo.service';
import { ClienteService } from './cliente.service';

@Injectable({
  providedIn: 'root'
})
export class AlquilerService {
  private alquileres: Alquiler[] = [];
  private alquileresSubject = new BehaviorSubject<Alquiler[]>(this.alquileres);

  constructor(
    private vehiculoService: VehiculoService,
    private clienteService: ClienteService
  ) {}

  getAlquileres(): Observable<Alquiler[]> {
    return this.alquileresSubject.asObservable();
  }

  getAlquilerById(id: string): Alquiler | undefined {
    return this.alquileres.find(a => a.id === id);
  }

  crearAlquiler(alquiler: Omit<Alquiler, 'id' | 'dias' | 'diasMora' | 'importe' | 'descuentoUsoExtendido' | 'descuentoClienteFrecuente' | 'deposito' | 'subtotal' | 'estado'>): Alquiler | null {
    const cliente = this.clienteService.getClienteById(alquiler.clienteId);
    const vehiculo = this.vehiculoService.getVehiculoById(alquiler.vehiculoId);

    if (!cliente || !vehiculo) {
      return null;
    }

    // Validar edad del cliente
    if (vehiculo.edadMinima === '>Edad' && cliente.edad <= 18) {
      alert('El cliente no cumple con la edad mínima para alquilar este vehículo');
      return null;
    }

    if (vehiculo.estado === 'Alquilado') {
      alert('El vehículo no está disponible');
      return null;
    }

    // Calcular días
    const dias = this.calcularDias(alquiler.fechaInicio, alquiler.fechaTentativa);
    
    // Calcular importe
    const importe = dias * vehiculo.tarifaDiaria;

    // Calcular descuento por uso extendido
    const descuentoUsoExtendido = dias > 5 ? importe * 0.15 : 0;

    // Calcular descuento cliente frecuente
    const descuentoClienteFrecuente = cliente.esFrecuente ? importe * 0.10 : 0;

    // Calcular depósito
    const deposito = importe * 0.12;

    // Calcular subtotal
    const subtotal = importe - descuentoUsoExtendido - descuentoClienteFrecuente + deposito;

    const nuevoAlquiler: Alquiler = {
      id: this.generateId(),
      clienteId: alquiler.clienteId,
      vehiculoId: alquiler.vehiculoId,
      fechaInicio: alquiler.fechaInicio,
      fechaTentativa: alquiler.fechaTentativa,
      dias,
      diasMora: 0,
      importe,
      descuentoUsoExtendido,
      descuentoClienteFrecuente,
      deposito,
      subtotal,
      estado: 'Activo'
    };

    this.alquileres.push(nuevoAlquiler);
    this.vehiculoService.cambiarEstado(alquiler.vehiculoId, 'Alquilado');
    this.alquileresSubject.next(this.alquileres);

    return nuevoAlquiler;
  }

  getAlquileresActivos(): Alquiler[] {
    return this.alquileres.filter(a => a.estado === 'Activo');
  }

  devolverVehiculo(alquilerId: string): void {
    const alquiler = this.getAlquilerById(alquilerId);
    if (alquiler) {
      alquiler.estado = 'Devuelto';
      this.vehiculoService.cambiarEstado(alquiler.vehiculoId, 'Disponible');
      this.alquileresSubject.next(this.alquileres);
    }
  }

  private calcularDias(fechaInicio: Date, fechaFin: Date): number {
    const inicio = new Date(fechaInicio).getTime();
    const fin = new Date(fechaFin).getTime();
    const diferencia = fin - inicio;
    return Math.ceil(diferencia / (1000 * 60 * 60 * 24));
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Consultas LINQ to Object

  // 1. Clientes que alquilaron más de un vehículo
  getClientesConMasDeUnAlquiler(): any[] {
    const clientesMap = new Map<string, number>();
    
    this.alquileres.forEach(alquiler => {
      const count = clientesMap.get(alquiler.clienteId) || 0;
      clientesMap.set(alquiler.clienteId, count + 1);
    });

    const resultado: any[] = [];
    clientesMap.forEach((count, clienteId) => {
      if (count > 1) {
        const cliente = this.clienteService.getClienteById(clienteId);
        if (cliente) {
          resultado.push({
            cliente: `${cliente.nombre} ${cliente.apellido}`,
            cantidadAlquileres: count
          });
        }
      }
    });

    return resultado;
  }

  // 2. Vehículos más alquilados
  getVehiculosMasAlquilados(): any[] {
    const vehiculosMap = new Map<string, number>();
    
    this.alquileres.forEach(alquiler => {
      const count = vehiculosMap.get(alquiler.vehiculoId) || 0;
      vehiculosMap.set(alquiler.vehiculoId, count + 1);
    });

    const resultado: any[] = [];
    vehiculosMap.forEach((count, vehiculoId) => {
      const vehiculo = this.vehiculoService.getVehiculoById(vehiculoId);
      if (vehiculo) {
        resultado.push({
          vehiculo: vehiculo.nombre,
          codigo: vehiculo.codigo,
          vecesAlquilado: count
        });
      }
    });

    return resultado.sort((a, b) => b.vecesAlquilado - a.vecesAlquilado);
  }

  // 3. Alquileres con descuento de cliente frecuente y uso extendido
  getAlquileresConDescuentos(): any[] {
    return this.alquileres
      .filter(a => a.descuentoClienteFrecuente > 0 && a.descuentoUsoExtendido > 0)
      .map(alquiler => {
        const cliente = this.clienteService.getClienteById(alquiler.clienteId);
        const vehiculo = this.vehiculoService.getVehiculoById(alquiler.vehiculoId);
        
        return {
          cliente: cliente ? `${cliente.nombre} ${cliente.apellido}` : 'N/A',
          vehiculo: vehiculo ? vehiculo.nombre : 'N/A',
          descuentoUsoExtendido: alquiler.descuentoUsoExtendido,
          descuentoClienteFrecuente: alquiler.descuentoClienteFrecuente,
          totalDescuentos: alquiler.descuentoUsoExtendido + alquiler.descuentoClienteFrecuente
        };
      });
  }
}