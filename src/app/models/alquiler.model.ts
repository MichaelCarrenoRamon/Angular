export interface Alquiler {
    id: string;
    clienteId: string;
    vehiculoId: string;
    fechaInicio: Date;
    fechaTentativa: Date;
    dias: number;
    diasMora: number;
    importe: number;
    descuentoUsoExtendido: number;
    descuentoClienteFrecuente: number;
    deposito: number;
    subtotal: number;
    estado: 'Activo' | 'Devuelto';
  }