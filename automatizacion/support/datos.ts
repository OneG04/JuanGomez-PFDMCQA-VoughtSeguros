import 'dotenv/config';
import { randomInt } from 'crypto';

function requerida(nombre: string): string {
  const v = process.env[nombre];
  if (!v) throw new Error(`Falta la variable de entorno ${nombre}. Revise el archivo .env (ver .env.example).`);
  return v;
}

/** Configuracion por variables de entorno (lazy: solo falla si se usa). */
export const config = {
  get baseUrl(): string { return process.env.BASE_URL || 'http://localhost:3000'; },
  get usuario(): string { return requerida('USUARIO'); },
  get clave(): string { return requerida('CLAVE'); },
  get tarjeta() {
    return {
      numero: requerida('TARJETA_NUMERO'),
      titular: requerida('TARJETA_TITULAR'),
      vencimiento: requerida('TARJETA_VENCIMIENTO'),
      cvv: requerida('TARJETA_CVV'),
    };
  },
};

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const usadas = new Set<string>();

/** Placa de 6 caracteres [A-Z0-9], unica por ejecucion (aleatoria criptografica + control en proceso). */
export function placaUnica(): string {
  for (;;) {
    let p = '';
    for (let i = 0; i < 6; i++) p += ALFABETO[randomInt(0, ALFABETO.length)];
    if (!usadas.has(p)) { usadas.add(p); return p; }
  }
}

export const CONTRATANTE = {
  dni: '45879632',
  numero: '987654321',
  nombre: 'Carlos',
  apellidos: 'Quispe Rojas',
  nombreCompleto: 'Carlos Quispe Rojas',
  edad: 35,
};

export const VEHICULO = { plan: 'Clasico', marca: 'Toyota', modelo: 'Corolla', uso: 'Particular', pasajeros: 5 };
export const COTIZANTE_COTIZAR = { dni: '45879632', nombre: 'Ana Prueba' };
export const CUOTAS_TARJETA = 4;
export const PRIMA_CLASICO = 960;

export type Medio = 'Contado' | 'Tarjeta';

export function cuerpoCotizacion(placa: string, medio: Medio, base: { dni: string; nombre: string } = { dni: CONTRATANTE.dni, nombre: CONTRATANTE.nombreCompleto }) {
  return {
    placa, dni: base.dni, nombre: base.nombre, ...VEHICULO,
    medioPago: medio,
    ...(medio === 'Tarjeta' ? { cuotas: CUOTAS_TARJETA } : {}),
  };
}

export function cuerpoEmision(placa: string, medio: Medio) {
  const contratante = {
    dni: CONTRATANTE.dni, numero: CONTRATANTE.numero, nombre: CONTRATANTE.nombre,
    apellidos: CONTRATANTE.apellidos, edad: CONTRATANTE.edad,
  };
  if (medio === 'Contado') return { placa, medioPago: 'Contado', contratante };
  return { placa, medioPago: 'Tarjeta', cuotas: CUOTAS_TARJETA, contratante, tarjeta: { ...config.tarjeta } };
}
