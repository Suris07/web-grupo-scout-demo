import { RAMAS } from '../data/mockData.js';

// Color de cada alcance (clases completas para que Tailwind las genere).
export const COLOR_AMBITO = {
  grupo: 'bg-violet-500',
  manada: 'bg-amber-400',
  unidad: 'bg-emerald-500',
  caminantes: 'bg-sky-500',
  rovers: 'bg-rose-500',
};

export function nombreAmbitoCal(id) {
  if (id === 'grupo') return 'Grupo';
  return RAMAS.find((r) => r.id === id)?.nombre ?? id;
}

export function isoDeFecha(d) {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export function hoyISO() {
  return isoDeFecha(new Date());
}

// Celdas del mes en semanas de lunes a domingo. null = espacio vacío.
export function celdasDelMes(anio, mes) {
  const primero = new Date(anio, mes, 1);
  const espacios = (primero.getDay() + 6) % 7;
  const dias = new Date(anio, mes + 1, 0).getDate();
  const celdas = Array(espacios).fill(null);
  for (let d = 1; d <= dias; d++) celdas.push(isoDeFecha(new Date(anio, mes, d)));
  while (celdas.length % 7 !== 0) celdas.push(null);
  return celdas;
}

export function ordenar(lista) {
  return [...lista].sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
}

export function formatoDiaLargo(iso) {
  return new Date(iso + 'T00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function tituloMes(anio, mes) {
  return new Date(anio, mes, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
}

export function rangoHora(a) {
  return a.horaFin ? `${a.hora} a ${a.horaFin} hs` : `${a.hora} hs`;
}
