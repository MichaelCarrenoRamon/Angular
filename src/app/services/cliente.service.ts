import { Injectable } from '@angular/core';
import { Cliente } from '../models/cliente.model';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private clientes: Cliente[] = [];
  private clientesSubject = new BehaviorSubject<Cliente[]>(this.clientes);

  getClientes(): Observable<Cliente[]> {
    return this.clientesSubject.asObservable();
  }

  getClienteById(id: string): Cliente | undefined {
    return this.clientes.find(c => c.id === id);
  }

  agregarCliente(cliente: Cliente): void {
    cliente.id = this.generateId();
    this.clientes.push(cliente);
    this.clientesSubject.next(this.clientes);
  }

  actualizarCliente(cliente: Cliente): void {
    const index = this.clientes.findIndex(c => c.id === cliente.id);
    if (index !== -1) {
      this.clientes[index] = cliente;
      this.clientesSubject.next(this.clientes);
    }
  }

  eliminarCliente(id: string): boolean {
    const index = this.clientes.findIndex(c => c.id === id);
    if (index !== -1) {
      this.clientes.splice(index, 1);
      this.clientesSubject.next(this.clientes);
      return true;
    }
    return false;
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}