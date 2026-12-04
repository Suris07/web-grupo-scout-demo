import { useState } from 'react';
import { X, Trash2 } from 'lucide-react';

const inputClase =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';

function Campo({ label, children, className = '' }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}

export default function FormActividad({ actividad = null, ambitos, fechaInicial = '', onGuardar, onEliminar, onCerrar }) {
  const [form, setForm] = useState({
    titulo: actividad?.titulo ?? '',
    fecha: actividad?.fecha ?? fechaInicial,
    hora: actividad?.hora ?? '',
    horaFin: actividad?.horaFin ?? '',
    lugar: actividad?.lugar ?? '',
    descripcion: actividad?.descripcion ?? '',
    ambito: actividad?.ambito ?? ambitos[0]?.id ?? '',
  });
  const [error, setError] = useState('');
  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    if (!form.titulo.trim()) return setError('Poné un título para la actividad.');
    if (!form.fecha) return setError('Elegí la fecha.');
    if (!form.hora) return setError('Elegí el horario de inicio.');
    if (form.horaFin && form.horaFin <= form.hora) return setError('La hora de fin tiene que ser posterior a la de inicio.');
    if (!form.ambito) return setError('Elegí el alcance (Grupo o una rama).');
    onGuardar({
      ...form,
      titulo: form.titulo.trim(),
      lugar: form.lugar.trim(),
      descripcion: form.descripcion.trim(),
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
          <h2 className="text-lg font-bold">{actividad ? 'Editar actividad' : 'Nueva actividad'}</h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Título" className="sm:col-span-2">
            <input className={inputClase} value={form.titulo} onChange={set('titulo')} placeholder="Ej.: Salida al río" required />
          </Campo>
          <Campo label="Alcance" className="sm:col-span-2">
            <select className={inputClase} value={form.ambito} onChange={set('ambito')} disabled={ambitos.length === 1}>
              {ambitos.map((a) => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
          </Campo>
          <Campo label="Fecha">
            <input type="date" className={inputClase} value={form.fecha} onChange={set('fecha')} required />
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo label="Inicio">
              <input type="time" className={inputClase} value={form.hora} onChange={set('hora')} required />
            </Campo>
            <Campo label="Fin (opcional)">
              <input type="time" className={inputClase} value={form.horaFin} onChange={set('horaFin')} />
            </Campo>
          </div>
          <Campo label="Lugar" className="sm:col-span-2">
            <input className={inputClase} value={form.lugar} onChange={set('lugar')} placeholder="Ej.: Sede, salón 2" />
          </Campo>
          <Campo label="Descripción" className="sm:col-span-2">
            <textarea className={inputClase} rows={3} value={form.descripcion} onChange={set('descripcion')} />
          </Campo>
        </div>

        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          {actividad && onEliminar && (
            <button
              type="button"
              onClick={onEliminar}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 sm:mr-auto"
            >
              <Trash2 size={16} /> Eliminar
            </button>
          )}
          <div className="flex gap-2 sm:ml-auto">
            <button type="button" onClick={onCerrar} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:flex-none">
              Cancelar
            </button>
            <button type="submit" className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700 sm:flex-none">
              Guardar
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
