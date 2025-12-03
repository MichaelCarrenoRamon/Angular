export interface Vehiculo {
    id: string;
    codigo: string;
    nombre: string;
    tarifaDiaria: number;
    edadMinima: string; // '>Edad' o 'Cualquier edad'
    estado: 'Disponible' | 'Alquilado';
  }
  
  export const VEHICULOS_INICIALES: Vehiculo[] = [
    {
      id: '1',
      codigo: 'V01',
      nombre: 'Scooter Eléctrico',
      tarifaDiaria: 25,
      edadMinima: '>Edad',
      estado: 'Disponible'
    },
    {
      id: '2',
      codigo: 'V02',
      nombre: 'Bicicleta Eléctrica',
      tarifaDiaria: 35,
      edadMinima: 'Cualquier edad',
      estado: 'Disponible'
    },
    {
      id: '3',
      codigo: 'V03',
      nombre: 'Monopatín Eléctrico',
      tarifaDiaria: 20,
      edadMinima: 'Cualquier edad',
      estado: 'Disponible'
    },
    {
      id: '4',
      codigo: 'V04',
      nombre: 'Moto Eléctrica',
      tarifaDiaria: 30,
      edadMinima: '>Edad',
      estado: 'Disponible'
    }
  ];