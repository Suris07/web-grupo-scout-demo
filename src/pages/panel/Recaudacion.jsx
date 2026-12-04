import { useState } from 'react';
import { Lock, Pencil, Plus, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useEventos } from '../../context/EventosContext.jsx';
import { usePagos } from '../../context/PagosContext.jsx';
import { RAMAS } from '../../data/mockData.js';
import { BarraProgreso, Card, formatoMoneda } from '../../components/ui.jsx';
import FormEvento from '../../components/FormEvento.jsx';
import FormVenta from '../../components/FormVenta.jsx';
import { DESTINOS, DEUDAS, nombreAmbito, resumenEvento } from '../../lib/eventos.js';
import { fechaCorta, fechaHora } from '../../lib/pagos.js';
import { puedeCrearEvento, puedeCargarVenta, ramasVisibles } from '../../lib/permisos.js';

export default function Recaudacion() {
  const { user } = useAuth();
  const { eventos, ventas, crearEvento, editarEvento, registrarVenta } = useEventos();
  const { jovenes, campamentos } = usePagos();
  const [seleccionadoId, setSeleccionadoId] = useState(null);
  const [modal, setModal] = useState(null); // { tipo: 'nuevo' | 'editar' | 'venta' , evento? }

  const visibles = ramasVisibles(user);
  const listaEventos = eventos.filter((e) => e.ambito === 'grupo' || visibles.includes(e.ambito));
  const seleccionado = listaEventos.find((e) => e.id === seleccionadoId) ?? listaEventos[0] ?? null;

  // Ámbitos donde el usuario puede crear eventos
  const ambitosCrear = [
    ...(puedeCrearEvento(user, 'grupo') ? [{ id: 'grupo', nombre: 'Grupo' }] : []),
    ...RAMAS.filter((r) => puedeCrearEvento(user, r.id)),
  ];

  const ventasEvento = seleccionado
    ? ventas.filter((v) => v.eventoId === seleccionado.id && visibles.includes(v.rama))
    : [];
  const resumen = seleccionado ? resumenEvento(ventasEvento) : null;

  // JP a los que el usuario puede cargar ventas para este evento
  const jovenesVenta = seleccionado
    ? jovenes
        .filter((j) => puedeCargarVenta(user, j.rama))
        .filter((j) => seleccionado.ambito === 'grupo' || j.rama === seleccionado.ambito)
        .sort((a, b) => a.apellido.localeCompare(b.apellido, 'es'))
    : [];

  const guardarEvento = (datos) => {
    if (modal.tipo === 'editar') editarEvento(modal.evento, datos);
    else crearEvento(datos);
    setModal(null);
  };

  const nombreJP = (v) => v.jpNombre;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Eventos de recaudación</h1>
          <p className="text-sm text-slate-500">Pizzas, rifas, locro y ventas de cada JP.</p>
        </div>
        {ambitosCrear.length > 0 && (
          <button onClick={() => setModal({ tipo: 'nuevo' })} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700">
            <Plus size={18} /> Nuevo evento
          </button>
        )}
      </div>

      {listaEventos.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">No hay eventos para tus ramas todavía.</Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Lista de eventos */}
          <div className="space-y-3">
            {listaEventos.map((e) => {
              const activo = seleccionado?.id === e.id;
              const r = resumenEvento(ventas.filter((v) => v.eventoId === e.id && visibles.includes(v.rama)));
              return (
                <button
                  key={e.id}
                  onClick={() => setSeleccionadoId(e.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    activo ? 'border-emerald-500 bg-emerald-50 shadow' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-bold">{e.titulo}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${e.estado === 'abierto' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                      {e.estado === 'abierto' ? 'Abierto' : 'Cerrado'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{nombreAmbito(e.ambito)} · {formatoMoneda(e.precio)} c/u</p>
                  <div className="mt-3">
                    <BarraProgreso valor={r.recaudado} max={e.meta} mostrarMonto={false} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detalle del evento */}
          {seleccionado && (
            <div className="space-y-4 lg:col-span-2">
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{nombreAmbito(seleccionado.ambito)}</p>
                    <h2 className="text-xl font-extrabold">{seleccionado.titulo}</h2>
                    <p className="mt-1 text-sm text-slate-600">{seleccionado.descripcion}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatoMoneda(seleccionado.precio)} por unidad · Cierra el {fechaCorta(seleccionado.cierre)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {puedeCrearEvento(user, seleccionado.ambito) && (
                      <button onClick={() => setModal({ tipo: 'editar', evento: seleccionado })} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                        <Pencil size={15} /> Editar
                      </button>
                    )}
                    {seleccionado.estado === 'abierto' && jovenesVenta.length > 0 && (
                      <button onClick={() => setModal({ tipo: 'venta' })} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-700">
                        <ShoppingCart size={15} /> Cargar venta
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <BarraProgreso valor={resumen.recaudado} max={seleccionado.meta} mostrarMonto={false} />
                  <p className="mt-2 text-sm text-slate-600">
                    Recaudado <span className="font-semibold">{formatoMoneda(resumen.recaudado)}</span> de {formatoMoneda(seleccionado.meta)}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <MiniStat titulo="Caja común" valor={formatoMoneda(resumen.caja)} />
                  <MiniStat titulo="A saldo de JP" valor={formatoMoneda(resumen.saldo)} />
                  <MiniStat titulo="Ventas" valor={resumen.cantidad} />
                </div>
              </Card>

              <Card className="p-0 overflow-hidden">
                <div className="border-b border-slate-200 px-4 py-3">
                  <h3 className="font-bold">Ventas cargadas</h3>
                </div>
                {ventasEvento.length === 0 ? (
                  <p className="p-4 text-sm text-slate-400">Todavía no hay ventas registradas.</p>
                ) : (
                  <>
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full min-w-[720px] text-sm">
                        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                          <tr>
                            <th className="px-4 py-3">Fecha</th>
                            <th className="px-4 py-3">JP</th>
                            <th className="px-4 py-3">Cant.</th>
                            <th className="px-4 py-3 text-right">Importe</th>
                            <th className="px-4 py-3">Destino</th>
                            <th className="px-4 py-3">Cargó</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {ventasEvento.map((v) => (
                            <tr key={v.id} className="hover:bg-slate-50">
                              <td className="whitespace-nowrap px-4 py-3 tabular-nums">{fechaHora(v.fecha)}</td>
                              <td className="px-4 py-3 font-medium">{nombreJP(v)}</td>
                              <td className="px-4 py-3">{v.cantidad}</td>
                              <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatoMoneda(v.importe)}</td>
                              <td className="px-4 py-3">
                                <p>{DESTINOS[v.destino]}</p>
                                {v.deuda && <p className="text-xs text-slate-500">→ {DEUDAS[v.deuda]}</p>}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-500">{v.cargadoPor}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <ul className="divide-y divide-slate-100 md:hidden">
                      {ventasEvento.map((v) => (
                        <li key={v.id} className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold">{nombreJP(v)}</p>
                            <p className="font-semibold tabular-nums">{formatoMoneda(v.importe)}</p>
                          </div>
                          <p className="text-xs text-slate-500">{v.cantidad} u. · {fechaHora(v.fecha)}</p>
                          <p className="mt-1 text-sm">{DESTINOS[v.destino]}{v.deuda ? ` → ${DEUDAS[v.deuda]}` : ''}</p>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </Card>

              {jovenesVenta.length === 0 && seleccionado.estado === 'abierto' && (
                <p className="flex items-center gap-2 text-xs text-slate-400"><Lock size={13} /> Solo podés ver este evento. Para cargar ventas necesitás ser Educador o Jefe de la rama.</p>
              )}
            </div>
          )}
        </div>
      )}

      {modal?.tipo === 'nuevo' || modal?.tipo === 'editar' ? (
        <FormEvento
          evento={modal.tipo === 'editar' ? modal.evento : null}
          ambitos={modal.tipo === 'editar' ? [{ id: modal.evento.ambito, nombre: nombreAmbito(modal.evento.ambito) }] : ambitosCrear}
          onGuardar={guardarEvento}
          onCerrar={() => setModal(null)}
        />
      ) : null}

      {modal?.tipo === 'venta' && seleccionado && (
        <FormVenta
          evento={seleccionado}
          jovenes={jovenesVenta}
          campamentos={campamentos}
          onCerrar={() => setModal(null)}
          onGuardar={(datos) => {
            registrarVenta({ evento: seleccionado, ...datos });
            setModal(null);
          }}
        />
      )}
    </div>
  );
}

function MiniStat({ titulo, valor }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="truncate text-xs text-slate-500">{titulo}</p>
      <p className="mt-1 truncate text-base font-extrabold">{valor}</p>
    </div>
  );
}