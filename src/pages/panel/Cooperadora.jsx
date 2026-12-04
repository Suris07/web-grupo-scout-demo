import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Lock, PlusCircle, Pencil } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePagos } from '../../context/PagosContext.jsx';
import { RAMAS } from '../../data/mockData.js';
import { BarraProgreso, Card, EtiquetaEstado, formatoMoneda } from '../../components/ui.jsx';
import ModalMonto from '../../components/ModalMonto.jsx';
import { esSoloLectura, puedeGestionarPagos, puedeVerAuditoria, ramasFinanzas } from '../../lib/permisos.js';
import { NOMBRE_ENTIDAD, metaDe, pagadoDe, estaAlDia, fechaHora } from '../../lib/pagos.js';

export default function Cooperadora({ tipo }) {
  const { user } = useAuth();
  if (user.tipo === 'jp') return <VistaJP tipo={tipo} />;
  return <GestionCuotas tipo={tipo} />;
}

/* ---------- Vista del JP / Familia ---------- */
function VistaJP({ tipo }) {
  const { user } = useAuth();
  const { jovenes, auditoria } = usePagos();
  const jp = jovenes.find((j) => j.id === user.jpId);
  if (!jp) return <Card>No encontramos tu ficha. Consultá con tu Educador.</Card>;

  const meta = metaDe(jp, tipo);
  const pagado = pagadoDe(jp, tipo);
  const pendiente = Math.max(0, meta - pagado);
  const ok = estaAlDia(meta, pagado);
  const nombre = `${jp.nombre} ${jp.apellido}`;
  const movimientos = auditoria.filter((a) => a.jp === nombre && a.entidad === NOMBRE_ENTIDAD[tipo]).slice(0, 20);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{NOMBRE_ENTIDAD[tipo]}</h1>
        <p className="text-sm text-slate-500">Tu estado de cuenta personal</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Total a pagar</p>
          <p className="mt-1 text-2xl font-extrabold">{formatoMoneda(meta)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Pagado</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{formatoMoneda(pagado)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Saldo pendiente</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">{formatoMoneda(pendiente)}</p>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">Avance de pagos</h2>
          <EtiquetaEstado alDia={ok} />
        </div>
        <BarraProgreso valor={pagado} max={meta} color={ok ? 'bg-emerald-500' : 'bg-orange-500'} />
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">Movimientos registrados</h2>
        {movimientos.length === 0 ? (
          <p className="text-sm text-slate-400">Todavía no hay pagos registrados.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {movimientos.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="font-medium">{a.accion}</p>
                  <p className="text-xs text-slate-500">{fechaHora(a.fecha)}</p>
                </div>
                {a.monto !== undefined && <span className="shrink-0 font-semibold text-emerald-600">+ {formatoMoneda(a.monto)}</span>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

/* ---------- Gestión (Tesorero, Jefe de Grupo, Admin) y solo lectura (Jefe de Rama) ---------- */
function GestionCuotas({ tipo }) {
  const { user } = useAuth();
  const { jovenes, registrarPago, editarTotal } = usePagos();
  const [ramaFiltro, setRamaFiltro] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [accion, setAccion] = useState(null); // { modo: 'pago' | 'monto', jp }

  const titulo = NOMBRE_ENTIDAD[tipo];
  const visibles = ramasFinanzas(user);
  const soloLectura = esSoloLectura(user, tipo);
  const puedeEditar = puedeGestionarPagos(user) && !soloLectura;

  const termino = busqueda.trim().toLowerCase();
  const lista = jovenes
    .filter((j) => visibles.includes(j.rama))
    .filter((j) => ramaFiltro === 'todas' || j.rama === ramaFiltro)
    .filter((j) => !termino || `${j.nombre} ${j.apellido} ${j.dni}`.toLowerCase().includes(termino))
    .sort((a, b) => a.apellido.localeCompare(b.apellido, 'es'));

  const totalMeta = lista.reduce((s, j) => s + metaDe(j, tipo), 0);
  const totalPagado = lista.reduce((s, j) => s + pagadoDe(j, tipo), 0);
  const alDia = lista.filter((j) => estaAlDia(metaDe(j, tipo), pagadoDe(j, tipo))).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{titulo}</h1>
          {soloLectura ? (
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              <Lock size={12} /> Solo lectura · tu rama
            </span>
          ) : (
            <p className="text-sm text-slate-500">Registrá pagos y editá montos. Cada cambio queda en el historial.</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {puedeVerAuditoria(user) && (
            <Link to="/panel/auditoria" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <History size={18} /> Ver historial
            </Link>
          )}
          <BotonesExportar
            archivo={`${tipo}-${ramaFiltro}`}
            titulo={titulo}
            filtro={ramaFiltro === 'todas' ? 'Todas las ramas' : RAMAS.find((r) => r.id === ramaFiltro)?.nombre}
            ramas={visibles}
            encabezados={['JP', 'DNI', 'Rama', 'Total', 'Pagado', 'Pendiente', 'Estado']}
            filas={filasExport}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
        <Resumen titulo="Total cobrado" valor={formatoMoneda(totalPagado)} />
        <Resumen titulo="Total a cobrar" valor={formatoMoneda(totalMeta)} />
        <Resumen titulo="Al día" valor={`${alDia} / ${lista.length}`} color="text-emerald-600" />
        <Resumen titulo="Con deuda" valor={lista.length - alDia} color="text-rose-600" />
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="search"
            placeholder="Buscar por nombre o DNI"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
          />
          <div className="flex gap-2 overflow-x-auto pb-1">
            {visibles.length > 1 && <Chip activo={ramaFiltro === 'todas'} onClick={() => setRamaFiltro('todas')}>Todas</Chip>}
            {RAMAS.filter((r) => visibles.includes(r.id)).map((r) => (
              <Chip key={r.id} activo={ramaFiltro === r.id} onClick={() => setRamaFiltro(r.id)}>{r.nombre}</Chip>
            ))}
          </div>
        </div>
      </Card>

      {lista.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">No hay JP que coincidan con la búsqueda.</Card>
      ) : (
        <>
          {/* PC: tabla */}
          <Card className="hidden overflow-hidden p-0 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">JP</th>
                    <th className="px-4 py-3">Rama</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Pagado</th>
                    <th className="px-4 py-3 text-right">Pendiente</th>
                    <th className="px-4 py-3">Avance</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lista.map((j) => {
                    const meta = metaDe(j, tipo);
                    const pagado = pagadoDe(j, tipo);
                    return (
                      <tr key={j.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-medium">{j.nombre} {j.apellido}</p>
                          <p className="text-xs text-slate-500">DNI {j.dni}</p>
                        </td>
                        <td className="px-4 py-3">{RAMAS.find((r) => r.id === j.rama)?.nombre}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{formatoMoneda(meta)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{formatoMoneda(pagado)}</td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatoMoneda(Math.max(0, meta - pagado))}</td>
                        <td className="w-40 px-4 py-3"><BarraProgreso valor={pagado} max={meta} mostrarMonto={false} /></td>
                        <td className="px-4 py-3"><EtiquetaEstado alDia={estaAlDia(meta, pagado)} /></td>
                        <td className="px-4 py-3 text-right">
                          {puedeEditar ? (
                            <div className="flex justify-end gap-1">
                              <button onClick={() => setAccion({ modo: 'pago', jp: j })} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50">
                                <PlusCircle size={15} /> Pago
                              </button>
                              <button onClick={() => setAccion({ modo: 'monto', jp: j })} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">
                                <Pencil size={15} /> Monto
                              </button>
                            </div>
                          ) : (
                            <Lock className="ml-auto text-slate-300" size={16} />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Celular: tarjetas */}
          <div className="space-y-3 md:hidden">
            {lista.map((j) => {
              const meta = metaDe(j, tipo);
              const pagado = pagadoDe(j, tipo);
              const ok = estaAlDia(meta, pagado);
              return (
                <Card key={j.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{j.nombre} {j.apellido}</p>
                      <p className="text-xs text-slate-500">{RAMAS.find((r) => r.id === j.rama)?.nombre}</p>
                    </div>
                    <EtiquetaEstado alDia={ok} />
                  </div>
                  <div className="mt-3">
                    <BarraProgreso valor={pagado} max={meta} color={ok ? 'bg-emerald-500' : 'bg-orange-500'} />
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    Pendiente: <span className="font-semibold">{formatoMoneda(Math.max(0, meta - pagado))}</span> de {formatoMoneda(meta)}
                  </p>
                  {puedeEditar ? (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button onClick={() => setAccion({ modo: 'pago', jp: j })} className="rounded-xl bg-emerald-600 py-2 text-sm font-semibold text-white">Registrar pago</button>
                      <button onClick={() => setAccion({ modo: 'monto', jp: j })} className="rounded-xl border border-slate-300 py-2 text-sm font-semibold text-slate-700">Editar total</button>
                    </div>
                  ) : (
                    <p className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-400"><Lock size={13} /> Solo lectura</p>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      {accion?.modo === 'pago' && (
        <ModalMonto
          titulo="Registrar pago"
          subtitulo={`${accion.jp.nombre} ${accion.jp.apellido} · ${titulo}`}
          etiqueta="Monto recibido"
          minimo={1}
          onCerrar={() => setAccion(null)}
          onGuardar={(monto) => {
            registrarPago({ jp: accion.jp, tipo, monto });
            setAccion(null);
          }}
        />
      )}

      {accion?.modo === 'monto' && (
        <ModalMonto
          titulo="Editar monto total"
          subtitulo={`${accion.jp.nombre} ${accion.jp.apellido} · ${titulo}`}
          etiqueta={tipo === 'cooperadora' ? 'Cuota anual' : 'Meta del campamento'}
          valorInicial={metaDe(accion.jp, tipo)}
          minimo={0}
          onCerrar={() => setAccion(null)}
          onGuardar={(total) => {
            editarTotal({ jp: accion.jp, tipo, total });
            setAccion(null);
          }}
        />
      )}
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

function Resumen({ titulo, valor, color = 'text-slate-900' }) {
  return (
    <Card className="p-4">
      <p className="truncate text-xs text-slate-500">{titulo}</p>
      <p className={`mt-1 truncate text-lg font-extrabold sm:text-xl ${color}`}>{valor}</p>
    </Card>
  );
}