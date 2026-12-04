import { useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePagos } from '../../context/PagosContext.jsx';
import { RAMAS } from '../../data/mockData.js';
import { Card, formatoMoneda } from '../../components/ui.jsx';
import { ENTIDADES, fechaHora } from '../../lib/pagos.js';
import { puedeVerAuditoria } from '../../lib/permisos.js';

const selectClase =
  'rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';

export default function Auditoria() {
  const { user } = useAuth();
  const { auditoria } = usePagos();
  const [entidad, setEntidad] = useState('todas');
  const [rama, setRama] = useState('todas');
  const [busqueda, setBusqueda] = useState('');

  if (!puedeVerAuditoria(user)) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <Lock className="mx-auto mb-3 text-slate-400" size={40} />
        <h1 className="text-xl font-bold">Sin acceso</h1>
        <p className="mt-2 text-sm text-slate-500">El historial es visible solo para Tesorería, Jefes de Grupo y Admin.</p>
      </Card>
    );
  }

  const t = busqueda.trim().toLowerCase();
  const lista = auditoria.filter(
    (a) =>
      (entidad === 'todas' || a.entidad === entidad) &&
      (rama === 'todas' || a.rama === rama) &&
      (!t || `${a.usuario} ${a.jp ?? ''} ${a.accion} ${a.detalle ?? ''}`.toLowerCase().includes(t))
  );

  const cambio = (a) => {
    if (a.monto !== undefined) return `+ ${formatoMoneda(a.monto)}`;
    if (a.anterior !== undefined && a.nuevo !== undefined) {
      return `${formatoMoneda(a.anterior)} → ${formatoMoneda(a.nuevo)}`;
    }
    return '—';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Historial de movimientos</h1>
        <p className="text-sm text-slate-500">Quién cargó o modificó cada pago, cuándo y qué cambió.</p>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="search"
              placeholder="Buscar por usuario, JP o acción"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            />
          </div>
          <select className={selectClase} value={entidad} onChange={(e) => setEntidad(e.target.value)}>
            <option value="todas">Todos los tipos</option>
            {ENTIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
          <select className={selectClase} value={rama} onChange={(e) => setRama(e.target.value)}>
            <option value="todas">Todas las ramas</option>
            {RAMAS.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
          </select>
        </div>
      </Card>

      {lista.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">No hay movimientos que coincidan con el filtro.</Card>
      ) : (
        <>
          {/* PC: tabla */}
          <Card className="hidden overflow-hidden p-0 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Fecha y hora</th>
                    <th className="px-4 py-3">Cargado por</th>
                    <th className="px-4 py-3">Acción</th>
                    <th className="px-4 py-3">Tipo / JP</th>
                    <th className="px-4 py-3 text-right">Cambio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lista.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 tabular-nums">{fechaHora(a.fecha)}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{a.usuario}</p>
                        <p className="text-xs text-slate-500">{a.roles.join(' · ')}</p>
                      </td>
                      <td className="px-4 py-3">{a.accion}</td>
                      <td className="px-4 py-3">
                        <p>{a.entidad}</p>
                        <p className="text-xs text-slate-500">{[a.jp, a.detalle].filter(Boolean).join(' · ')}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{cambio(a)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Celular: tarjetas */}
          <div className="space-y-3 md:hidden">
            {lista.map((a) => (
              <Card key={a.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-slate-500">{fechaHora(a.fecha)}</p>
                  <p className="text-sm font-semibold tabular-nums">{cambio(a)}</p>
                </div>
                <p className="mt-1 font-semibold">{a.accion}</p>
                <p className="text-sm text-slate-600">{a.entidad}{a.jp ? ` · ${a.jp}` : ''}{a.detalle ? ` · ${a.detalle}` : ''}</p>
                <p className="mt-2 text-xs text-slate-500">Por {a.usuario} ({a.roles.join(', ')})</p>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}