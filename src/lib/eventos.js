import { RAMAS } from '../data/mockData.js';

export const DESTINOS = {
  caja: 'Caja común de la rama',
  saldo: 'Saldo a favor del JP',
};

export const DEUDAS = {
  cooperadora: 'Cooperadora',
  'campamento-largo': 'Campamento largo',
  'campamento-rama': 'Campamento de rama',
};

export function nombreAmbito(ambito) {
  if (ambito === 'grupo') return 'Grupo';
  return RAMAS.find((r) => r.id === ambito)?.nombre ?? ambito;
}

// Totales de un evento a partir de sus ventas.
export function resumenEvento(ventas) {
  const recaudado = ventas.reduce((s, v) => s + v.importe, 0);
  const caja = ventas.filter((v) => v.destino === 'caja').reduce((s, v) => s + v.importe, 0);
  return { recaudado, caja, saldo: recaudado - caja, cantidad: ventas.length };
}

// Cuánto le falta pagar al JP en la deuda elegida.
export function pendienteDeuda(jp, deuda, campamento = null) {
  if (deuda === 'cooperadora') return Math.max(0, jp.cooperadora.cuota - jp.cooperadora.pagado);
  if (deuda === 'campamento-largo') return Math.max(0, jp.campamentoLargo.meta - jp.campamentoLargo.pagado);
  if (deuda === 'campamento-rama' && campamento) {
    return Math.max(0, campamento.costo - (campamento.pagos[jp.id] ?? 0));
  }
  return 0;
}