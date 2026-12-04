import { useState } from 'react';
import { X } from 'lucide-react';
import { formatoMoneda } from './ui.jsx';

const inputClase =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-lg font-semibold outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';

export default function ModalMonto({ titulo, subtitulo = '', etiqueta, valorInicial = 0, minimo = 1, onGuardar, onCerrar }) {
  const [valor, setValor] = useState(String(valorInicial));
  const [error, setError] = useState('');

  const enviar = (e) => {
    e.preventDefault();
    const n = Number(valor);
    if (!Number.isFinite(n) || n < minimo) {
      return setError(`Ingresá un monto mayor o igual a ${formatoMoneda(minimo)}.`);
    }
    onGuardar(Math.round(n));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onCerrar}>
      <form onSubmit={enviar} onClick={(e) => e.stopPropagation()} className="w-full rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{titulo}</h2>
            {subtitulo && <p className="text-sm text-slate-500">{subtitulo}</p>}
          </div>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <label className="mt-5 block space-y-1">
          <span className="text-xs font-semibold text-slate-600">{etiqueta}</span>
          <input type="number" inputMode="numeric" min={minimo} className={inputClase} value={valor} onChange={(e) => setValor(e.target.value)} autoFocus required />
        </label>

        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onCerrar} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700">Guardar</button>
        </div>
      </form>
    </div>
  );
}