export interface Devolucion {
    id: string;
    alquilerId: string;
    fechaDevolucion: Date;
    diasRetraso: number;
    multaPorRetraso: number;
    depositoDevuelto: number;
    totalAPagar: number;
  }