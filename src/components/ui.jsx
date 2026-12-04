export function formatoMoneda(n) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
}

export function porcentaje(valor, max) {
  if (!max) return 0;
  return Math.min(100, Math.round((valor / max) * 100));
}

export function Card({ children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function EtiquetaEstado({ alDia }) {
  return alDia ? (
    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
      Al día
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
      Con deuda
    </span>
  );
}

export function BarraProgreso({ valor, max, color = 'bg-emerald-500', mostrarMonto = true }) {
  const pct = porcentaje(valor, max);
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-slate-500">
        <span>{mostrarMonto ? formatoMoneda(valor) : 'Avance'}</span>
        <span className="font-semibold text-slate-700">{pct}%</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
