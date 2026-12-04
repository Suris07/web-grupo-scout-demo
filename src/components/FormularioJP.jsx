import { useState } from 'react';
import { X, Trash2 } from 'lucide-react';

const VACIO = { nombre: '', apellido: '', dni: '', email: '', fechaNacimiento: '', rama: '' };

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

export default function FormularioJP({ jp = null, ramas, existeDni, onGuardar, onEliminar, onCerrar }) {
  const [form, setForm] = useState(() => ({
    ...VACIO,
    rama: ramas[0]?.id ?? '',
    ...(jp ?? {}),
  }));
  const [error, setError] = useState('');

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    const dni = form.dni.replace(/\D/g, '');
    if (dni.length < 7 || dni.length > 8) return setError('El DNI debe tener entre 7 y 8 números.');
    if (existeDni(dni, jp?.id)) return setError('Ya existe un JP con ese DNI en la nómina.');
    if (!form.rama) return setError('Elegí una rama.');
    onGuardar({
      ...form,
      dni,
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      email: form.email.trim().toLowerCase(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4"
      onClick={onCerrar}
    >
      <form
        onSubmit={enviar}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{jp ? 'Editar JP' : 'Agregar JP a la nómina'}</h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Nombre">
            <input className={inputClase} value={form.nombre} onChange={set('nombre')} required />
          </Campo>
          <Campo label="Apellido">
            <input className={inputClase} value={form.apellido} onChange={set('apellido')} required />
          </Campo>
          <Campo label="DNI">
            <input className={inputClase} inputMode="numeric" value={form.dni} onChange={set('dni')} required />
          </Campo>
          <Campo label="Fecha de nacimiento">
            <input type="date" className={inputClase} value={form.fechaNacimiento} onChange={set('fechaNacimiento')} required />
          </Campo>
          <Campo label="Correo de contacto" className="sm:col-span-2">
            <input type="email" className={inputClase} value={form.email} onChange={set('email')} required />
          </Campo>
          <Campo label="Rama" className="sm:col-span-2">
            <select className={inputClase} value={form.rama} onChange={set('rama')} disabled={ramas.length === 1}>
              {ramas.map((r) => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </select>
          </Campo>
        </div>

        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          {jp && onEliminar && (
            <button
              type="button"
              onClick={onEliminar}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 sm:mr-auto"
            >
              <Trash2 size={16} /> Dar de baja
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
