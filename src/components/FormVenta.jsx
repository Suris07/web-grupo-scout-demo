import { useState } from 'react';
import { X } from 'lucide-react';
import { DEUDAS, pendienteDeuda } from '../lib/eventos.js';
import { formatoMoneda } from './ui.jsx';

const inputClase =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 disabled:bg-slate-100';

function Opcion({ activa, onClick, titulo, texto }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl border-2 p-3 text-left transition ${
        activa ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <p className="text-sm font-bold">{titulo}</p>
      <p className="text-xs text-slate-500">{texto}</p>
    </button>
  );
}

export default function FormVenta({ evento, jovenes, campamentos, onGuardar, onCerrar }) {
  const [jpId, setJpId] = useState(jovenes[0]?.id ?? '');
  const [cantidad, setCantidad] = useState(1);
  const [destino, setDestino] = useState('caja');
  const [deuda, setDeuda] = useState('cooperadora');
  const [campamentoId, setCampamentoId] = useState('');
  const [error, setError] = useState('');

  const jp = jovenes.find((j) => j.id === jpId);
  const campamentosJP = jp ? campamentos.filter((c) => c.rama === jp.rama) : [];
  const campamento = campamentosJP.find((c) => c.id === campamentoId) ?? campamentosJP[0] ?? null;
  const importe = (Number(cantidad) || 0) * evento.precio;

  // Vista previa del saldo a favor
  const pendiente = jp ? pendienteDeuda(jp, deuda, deuda === 'campamento-rama' ? campamento : null) : 0;
  const disponible = (jp?.saldoFavor ?? 0) + importe;
  const descontado = Math.min(disponible, pendiente);
  const quedaSaldo = disponible - descontado;

  const enviar = (e) => {
    e.preventDefault();
    if (!jp) return setError('Elegí un JP.');
    const n = Math.floor(Number(cantidad));
    if (!(n >= 1)) return setError('La cantidad tiene que ser al menos 1.');
    if (destino === 'saldo' && deuda === 'campamento-rama' && !campamento) {
      return setError('Este JP no tiene campamentos de su rama.');
    }
    onGuardar({
      jp,
      cantidad: n,
      destino,
      deuda: destino === 'saldo' ? deuda : null,
      campamentoId: destino === 'saldo' && deuda === 'campamento-rama' ? campamento.id : null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onCerrar}>
      <form onSubmit={enviar} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Cargar venta</h2>
            <p className="text-sm text-slate-500">{evento.titulo} · {formatoMoneda(evento.precio)} por unidad</p>
          </div>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-semibold text-slate-600">JP que vendió</span>
            <select className={inputClase} value={jpId} onChange={(e) => setJpId(e.target.value)}>
              {jovenes.map((j) => (
                <option key={j.id} value={j.id}>{j.apellido}, {j.nombre}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Cantidad vendida</span>
            <input type="number" min="1" className={inputClase} value={cantidad} onChange={(e) => setCantidad(e.target.value)} required />
          </label>
          <div className="flex flex-col justify-end">
            <span className="text-xs font-semibold text-slate-600">Importe</span>
            <p className="py-2.5 text-lg font-extrabold">{formatoMoneda(importe)}</p>
          </div>
        </div>

        <p className="mt-6 text-xs font-semibold text-slate-600">¿A dónde va la ganancia?</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <Opcion activa={destino === 'caja'} onClick={() => setDestino('caja')} titulo="A. Caja común" texto="Suma al progreso del evento y a la caja de la rama." />
          <Opcion activa={destino === 'saldo'} onClick={() => setDestino('saldo')} titulo="B. Saldo a favor del JP" texto="Se acredita en su cuenta y descuenta su deuda." />
        </div>

        {destino === 'saldo' && jp && (
          <div className="mt-4 space-y-4 rounded-xl bg-slate-50 p-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">Descontar de</span>
              <select className={inputClase} value={deuda} onChange={(e) => setDeuda(e.target.value)}>
                {Object.entries(DEUDAS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>

            {deuda === 'campamento-rama' && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600">Campamento</span>
                <select className={inputClase} value={campamento?.id ?? ''} onChange={(e) => setCampamentoId(e.target.value)} disabled={campamentosJP.length === 0}>
                  {campamentosJP.length === 0 && <option value="">Sin campamentos en su rama</option>}
                  {campamentosJP.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </label>
            )}

            <div className="space-y-1 text-sm">
              <p>Deuda pendiente en {DEUDAS[deuda]}: <span className="font-semibold">{formatoMoneda(pendiente)}</span></p>
              <p>Se descuentan: <span className="font-semibold text-emerald-600">{formatoMoneda(descontado)}</span></p>
              <p>Queda como saldo a favor: <span className="font-semibold">{formatoMoneda(quedaSaldo)}</span></p>
            </div>
          </div>
        )}

        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onCerrar} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700">Registrar venta</button>
        </div>
      </form>
    </div>
  );
}