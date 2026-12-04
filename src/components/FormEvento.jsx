import { useState } from 'react';
import { X } from 'lucide-react';

const inputClase =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 disabled:bg-slate-100 disabled:text-slate-500';

function Campo({ label, children, className = '' }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}

export default function FormEvento({ evento = null, ambitos, onGuardar, onCerrar }) {
  const [form, setForm] = useState({
    titulo: evento?.titulo ?? '',
    descripcion: evento?.descripcion ?? '',
    ambito: evento?.ambito ?? ambitos[0]?.id ?? '',
    precio: evento?.precio ?? '',
    meta: evento?.meta ?? '',
    cierre: evento?.cierre ?? '',
    estado: evento?.estado ?? 'abierto',
  });
  const [error, setError] = useState('');
  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    if (!form.titulo.trim()) return setError('Poné un título para el evento.');
    if (!(Number(form.precio) > 0)) return setError('El precio por unidad tiene que ser mayor a 0.');
    if (Number(form.meta) < 0) return setError('La meta no puede ser negativa.');
    onGuardar({
      ...form,
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim(),
      precio: Math.round(Number(form.precio)),
      meta: Math.round(Number(form.meta) || 0),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onCerrar}>
      <form
        onSubmit={enviar}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{evento ? 'Editar evento' : 'Nuevo evento de recaudación'}</h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Título" className="sm:col-span-2">
            <input className={inputClase} value={form.titulo} onChange={set('titulo')} placeholder="Ej.: Venta de pizzas" required />
          </Campo>
          <Campo label="Descripción" className="sm:col-span-2">
            <textarea className={inputClase} rows={2} value={form.descripcion} onChange={set('descripcion')} />
          </Campo>
          <Campo label="Ámbito">
            <select className={inputClase} value={form.ambito} onChange={set('ambito')} disabled={!!evento || ambitos.length === 1}>
              {ambitos.map((a) => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
          </Campo>
          <Campo label="Precio por unidad ($)">
            <input type="number" min="1" className={inputClase} value={form.precio} onChange={set('precio')} required />
          </Campo>
          <Campo label="Meta recaudación ($)">
            <input type="number" min="0" className={inputClase} value={form.meta} onChange={set('meta')} />
          </Campo>
          <Campo label="Fecha de cierre">
            <input type="date" className={inputClase} value={form.cierre} onChange={set('cierre')} />
          </Campo>
          {evento && (
            <Campo label="Estado" className="sm:col-span-2">
              <select className={inputClase} value={form.estado} onChange={set('estado')}>
                <option value="abierto">Abierto</option>
                <option value="cerrado">Cerrado</option>
              </select>
            </Campo>
          )}
        </div>

        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onCerrar} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700">Guardar</button>
        </div>
      </form>
    </div>
  );
}