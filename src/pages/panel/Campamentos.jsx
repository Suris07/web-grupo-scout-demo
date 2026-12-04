import { useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePagos } from '../../context/PagosContext.jsx';
import { RAMAS } from '../../data/mockData.js';
import { BarraProgreso, Card, EtiquetaEstado, formatoMoneda } from '../../components/ui.jsx';
import ModalMonto from '../../components/ModalMonto.jsx';
import { puedeGestionarCampamento, ramasVisibles } from '../../lib/permisos.js';
import { estaAlDia, fechaCorta } from '../../lib/pagos.js';
import BotonesExportar from '../../components/BotonesExportar.jsx';


const nombreRama = (id) => RAMAS.find((r) => r.id === id)?.nombre ?? id;
const inputClase =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200';

export default function Campamentos() {
  const { user } = useAuth();
  const { jovenes, campamentos, crearCampamento, registrarPagoCampamento, editarCostoCampamento } = usePagos();
  const visibles = ramasVisibles(user);
  const ramasCreables = RAMAS.filter((r) => puedeGestionarCampamento(user, r.id));
  const [ramaFiltro, setRamaFiltro] = useState('todas');
  const [abiertoId, setAbiertoId] = useState(null);
  const [creando, setCreando] = useState(false);
  const [accion, setAccion] = useState(null); // { tipo: 'pago' | 'costo', campamento, jp? }

  const lista = campamentos
    .filter((c) => visibles.includes(c.rama))
    .filter((c) => ramaFiltro === 'todas' || c.rama === ramaFiltro)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  // Una fila por JP y por campamento, solo de las ramas visibles.
  const filasExport = lista.flatMap((c) =>
    jovenes
      .filter((j) => j.rama === c.rama)
      .map((j) => {
        const pagado = c.pagos[j.id] ?? 0;
        return [
          c.nombre,
          nombreRama(c.rama),
          fechaCorta(c.fecha),
          `${j.nombre} ${j.apellido}`,
          j.dni,
          c.costo,
          pagado,
          Math.max(0, c.costo - pagado),
          estaAlDia(c.costo, pagado) ? 'Al día' : 'Con deuda',
        ];
      })
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Campamentos de rama</h1>
          <p className="text-sm text-slate-500">Creá campamentos, fijá el costo por JP y registrá los pagos.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ramasCreables.length > 0 && (
            <button onClick={() => setCreando(true)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700">
              <Plus size={18} /> Nuevo campamento
            </button>
          )}
          <BotonesExportar
            archivo={`campamentos-rama-${ramaFiltro}`}
            titulo="Pagos de campamentos de rama"
            filtro={ramaFiltro === 'todas' ? 'Todas las ramas' : nombreRama(ramaFiltro)}
            ramas={visibles}
            encabezados={['Campamento', 'Rama', 'Fecha', 'JP', 'DNI', 'Costo por JP', 'Pagado', 'Pendiente', 'Estado']}
            filas={filasExport}
          />
        </div>
      </div>

      {visibles.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip activo={ramaFiltro === 'todas'} onClick={() => setRamaFiltro('todas')}>Todas</Chip>
          {RAMAS.filter((r) => visibles.includes(r.id)).map((r) => (
            <Chip key={r.id} activo={ramaFiltro === r.id} onClick={() => setRamaFiltro(r.id)}>{r.nombre}</Chip>
          ))}
        </div>
      )}

      {lista.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">No hay campamentos para tus ramas todavía.</Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {lista.map((c) => (
            <TarjetaCampamento
              key={c.id}
              c={c}
              jovenes={jovenes.filter((j) => j.rama === c.rama)}
              editable={puedeGestionarCampamento(user, c.rama)}
              abierto={abiertoId === c.id}
              onToggle={() => setAbiertoId(abiertoId === c.id ? null : c.id)}
              onPago={(jp) => setAccion({ tipo: 'pago', campamento: c, jp })}
              onCosto={() => setAccion({ tipo: 'costo', campamento: c })}
            />
          ))}
        </div>
      )}

      {creando && (
        <FormCampamento
          ramas={ramasCreables}
          onCerrar={() => setCreando(false)}
          onGuardar={(datos) => {
            crearCampamento(datos);
            setCreando(false);
          }}
        />
      )}

      {accion?.tipo === 'pago' && (
        <ModalMonto
          titulo="Registrar pago"
          subtitulo={`${accion.jp.nombre} ${accion.jp.apellido} · ${accion.campamento.nombre}`}
          etiqueta="Monto recibido"
          minimo={1}
          onCerrar={() => setAccion(null)}
          onGuardar={(monto) => {
            registrarPagoCampamento({ campamento: accion.campamento, jp: accion.jp, monto });
            setAccion(null);
          }}
        />
      )}

      {accion?.tipo === 'costo' && (
        <ModalMonto
          titulo="Costo por JP"
          subtitulo={accion.campamento.nombre}
          etiqueta="Costo del campamento por JP"
          valorInicial={accion.campamento.costo}
          minimo={0}
          onCerrar={() => setAccion(null)}
          onGuardar={(costo) => {
            editarCostoCampamento(accion.campamento, costo);
            setAccion(null);
          }}
        />
      )}
    </div>
  );
}

function TarjetaCampamento({ c, jovenes, editable, abierto, onToggle, onPago, onCosto }) {
  const pagadoTotal = jovenes.reduce((s, j) => s + (c.pagos[j.id] ?? 0), 0);
  const metaTotal = c.costo * jovenes.length;
  const alDia = jovenes.filter((j) => estaAlDia(c.costo, c.pagos[j.id] ?? 0)).length;

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{nombreRama(c.rama)}</p>
          <h3 className="text-lg font-bold">{c.nombre}</h3>
          <p className="text-sm text-slate-500">{fechaCorta(c.fecha)} · {formatoMoneda(c.costo)} por JP</p>
        </div>
        {editable && (
          <button onClick={onCosto} className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Editar costo">
            <Pencil size={16} />
          </button>
        )}
      </div>

      <div className="mt-4">
        <BarraProgreso valor={pagadoTotal} max={metaTotal} color="bg-emerald-500" />
      </div>
      <p className="mt-2 text-xs text-slate-500">{alDia} de {jovenes.length} JP al día</p>

      <button onClick={onToggle} className="mt-4 flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
        {abierto ? 'Ocultar JP' : 'Ver pagos por JP'}
        {abierto ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {abierto && (
        <ul className="mt-3 divide-y divide-slate-100">
          {jovenes.map((j) => {
            const pagado = c.pagos[j.id] ?? 0;
            const ok = estaAlDia(c.costo, pagado);
            return (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{j.nombre} {j.apellido}</p>
                  <p className="text-xs text-slate-500">Pagado {formatoMoneda(pagado)} de {formatoMoneda(c.costo)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <EtiquetaEstado alDia={ok} />
                  {editable && (
                    <button onClick={() => onPago(j)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50">
                      <PlusCircle size={14} /> Pago
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function FormCampamento({ ramas, onCerrar, onGuardar }) {
  const [form, setForm] = useState({ rama: ramas[0]?.id ?? '', nombre: '', fecha: '', costo: '' });
  const [error, setError] = useState('');
  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return setError('Poné un nombre para el campamento.');
    if (Number(form.costo) < 0 || form.costo === '') return setError('Ingresá un costo válido.');
    onGuardar({ ...form, nombre: form.nombre.trim(), costo: Math.round(Number(form.costo)) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onCerrar}>
      <form onSubmit={enviar} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6">
        <h2 className="text-lg font-bold">Nuevo campamento</h2>
        <div className="mt-5 space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Rama</span>
            <select className={inputClase} value={form.rama} onChange={set('rama')} disabled={ramas.length === 1}>
              {ramas.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Nombre</span>
            <input className={inputClase} value={form.nombre} onChange={set('nombre')} required />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Fecha</span>
            <input type="date" className={inputClase} value={form.fecha} onChange={set('fecha')} required />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">Costo por JP ($)</span>
            <input type="number" min="0" className={inputClase} value={form.costo} onChange={set('costo')} required />
          </label>
        </div>
        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onCerrar} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700">Crear</button>
        </div>
      </form>
    </div>
  );
}

function Chip({ activo, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
        activo ? 'bg-emerald-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
      }`}
    >
      {children}
    </button>
  );
}