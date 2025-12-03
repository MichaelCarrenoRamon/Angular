import { Injectable } from '@angular/core';
import { Vehiculo, VEHICULOS_INICIALES } from '../models/vehiculo.model';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VehiculoService {
  private vehiculos: Vehiculo[] = [...VEHICULOS_INICIALES];
  private vehiculosSubject = new BehaviorSubject<Vehiculo[]>(this.vehiculos);

  getVehiculos(): Observable<Vehiculo[]> {
    return this.vehiculosSubject.asObservable();
  }

  getVehiculosDisponibles(): Vehiculo[] {
    return this.vehiculos.filter(v => v.estado === 'Disponible');
  }

  getVehiculoById(id: string): Vehiculo | undefined {
    return this.vehiculos.find(v => v.id === id);
  }

  agregarVehiculo(vehiculo: Vehiculo): void {
    vehiculo.id = this.generateId();
    vehiculo.estado = 'Disponible';
    this.vehiculos.push(vehiculo);
    this.vehiculosSubject.next(this.vehiculos);
  }

  actualizarVehiculo(vehiculo: Vehiculo): void {
    const index = this.vehiculos.findIndex(v => v.id === vehiculo.id);
    if (index !== -1) {
      this.vehiculos[index] = vehiculo;
      this.vehiculosSubject.next(this.vehiculos);
    }
  }

  eliminarVehiculo(id: string): boolean {
    const index = this.vehiculos.findIndex(v => v.id === id);
    if (index !== -1) {
      this.vehiculos.splice(index, 1);
      this.vehiculosSubject.next(this.vehiculos);
      return true;
    }
    return false;
  }

  cambiarEstado(id: string, estado: 'Disponible' | 'Alquilado'): void {
    const vehiculo = this.getVehiculoById(id);
    if (vehiculo) {
      vehiculo.estado = estado;
      this.vehiculosSubject.next(this.vehiculos);
    }
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}