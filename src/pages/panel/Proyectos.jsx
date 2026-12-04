import { useState } from 'react';
import { Lock, Pencil, Plus, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useProyectos } from '../../context/ProyectosContext.jsx';
import { RAMAS } from '../../data/mockData.js';
import { BarraProgreso, Card, formatoMoneda, porcentaje } from '../../components/ui.jsx';
import FormProyecto from '../../components/FormProyecto.jsx';
import ModalMonto from '../../components/ModalMonto.jsx';
import { nombreAmbito } from '../../lib/eventos.js';
import { puedeGestionarProyecto, ramasVisibles } from '../../lib/permisos.js';

export default function Proyectos() {
  const { user } = useAuth();
  const { proyectos, crearProyecto, editarProyecto, actualizarAvance } = useProyectos();
  const [filtro, setFiltro] = useState('todos');
  const [modal, setModal] = useState(null); // { tipo: 'nuevo' | 'editar' | 'avance', proyecto? }

  const visibles = ramasVisibles(user);

  const ramasCreables = [
    ...(puedeGestionarProyecto(user, 'grupo') ? [{ id: 'grupo', nombre: 'Grupo' }] : []),
    ...RAMAS.filter((r) => puedeGestionarProyecto(user, r.id)),
  ];

  const opciones = [
    { id: 'todos', nombre: 'Todos' },
    { id: 'grupo', nombre: 'Grupo' },
    ...RAMAS.filter((r) => visibles.includes(r.id)),
  ];

  const lista = proyectos
    .filter((p) => p.ambito === 'grupo' || visibles.includes(p.ambito))
    .filter((p) => filtro === 'todos' || p.ambito === filtro)
    .sort((a, b) => (a.estado === b.estado ? 0 : a.estado === 'activo' ? -1 : 1));

  const totalMeta = lista.reduce((s, p) => s + p.meta, 0);
  const totalRecaudado = lista.reduce((s, p) => s + p.recaudado, 0);
  const activos = lista.filter((p) => p.estado === 'activo').length;

  const guardar = (datos) => {
    if (modal.tipo === 'editar') editarProyecto(modal.proyecto, datos);
    else crearProyecto(datos);
    setModal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Proyectos</h1>
          <p className="text-sm text-slate-500">
            Metas económicas y avance de cada proyecto. Lo activo se muestra en la página pública.
          </p>
        </div>
        {ramasCreables.length > 0 && (
          <button
            onClick={() => setModal({ tipo: 'nuevo' })}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700"
          >
            <Plus size={18} /> Nuevo proyecto
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Resumen titulo="Proyectos activos" valor={activos} />
        <Resumen titulo="Recaudado" valor={formatoMoneda(totalRecaudado)} />
        <Resumen titulo="Meta total" valor={formatoMoneda(totalMeta)} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {opciones.map((o) => (
          <Chip key={o.id} activo={filtro === o.id} onClick={() => setFiltro(o.id)}>
            {o.nombre}
          </Chip>
        ))}
      </div>

      {lista.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">No hay proyectos para mostrar.</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((p) => {
            const editable = puedeGestionarProyecto(user, p.ambito);
            const pct = porcentaje(p.recaudado, p.meta);
            return (
              <Card key={p.id} className={p.estado === 'finalizado' ? 'opacity-70' : ''}>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {nombreAmbito(p.ambito)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.estado === 'activo' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {p.estado === 'activo' ? 'Activo' : 'Finalizado'}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold">{p.titulo}</h3>
                <p className="mt-1 text-sm text-slate-600">{p.descripcion}</p>

                <div className="mt-4">
                  <BarraProgreso valor={p.recaudado} max={p.meta} color={pct >= 100 ? 'bg-emerald-500' : 'bg-sky-500'} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Meta: {formatoMoneda(p.meta)}{pct >= 100 ? ' · ¡Meta alcanzada!' : ''}
                </p>

                {editable ? (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setModal({ tipo: 'avance', proyecto: p })}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <TrendingUp size={15} /> Avance
                    </button>
                    <button
                      onClick={() => setModal({ tipo: 'editar', proyecto: p })}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil size={15} /> Editar
                    </button>
                  </div>
                ) : (
                  <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Lock size={13} /> Solo lectura
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {(modal?.tipo === 'nuevo' || modal?.tipo === 'editar') && (
        <FormProyecto
          proyecto={modal.tipo === 'editar' ? modal.proyecto : null}
          ambitos={ramasCreables}
          onGuardar={guardar}
          onCerrar={() => setModal(null)}
        />
      )}

      {modal?.tipo === 'avance' && (
        <ModalMonto
          titulo="Actualizar avance"
          subtitulo={modal.proyecto.titulo}
          etiqueta="Monto recaudado hasta hoy ($)"
          valorInicial={modal.proyecto.recaudado}
          minimo={0}
          onCerrar={() => setModal(null)}
          onGuardar={(monto) => {
            actualizarAvance(modal.proyecto, monto);
            setModal(null);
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

function Resumen({ titulo, valor }) {
  return (
    <Card className="p-4">
      <p className="truncate text-xs text-slate-500">{titulo}</p>
      <p className="mt-1 truncate text-lg font-extrabold sm:text-xl">{valor}</p>
    </Card>
  );
}
