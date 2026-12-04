import { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, List, Plus, Pencil, Clock, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCalendario } from '../../context/CalendarioContext.jsx';
import { RAMAS } from '../../data/mockData.js';
import { Card } from '../../components/ui.jsx';
import FormActividad from '../../components/FormActividad.jsx';
import {
  COLOR_AMBITO, celdasDelMes, formatoDiaLargo, hoyISO, nombreAmbitoCal, ordenar, rangoHora, tituloMes,
} from '../../lib/calendario.js';
import { ambitosActividad, puedeGestionarActividad, puedeVerActividad, ramasVisibles } from '../../lib/permisos.js';
import BotonesExportar from '../../components/BotonesExportar.jsx';


const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export default function Calendario() {
  const { user } = useAuth();
  const { actividades, crearActividad, editarActividad, eliminarActividad } = useCalendario();

  const hoy = hoyISO();
  const hoyDate = new Date();
  const [vista, setVista] = useState('mes'); // 'mes' | 'listado'
  const [cursor, setCursor] = useState({ anio: hoyDate.getFullYear(), mes: hoyDate.getMonth() });
  const [filtro, setFiltro] = useState('todas');
  const [diaSel, setDiaSel] = useState(hoy);
  const [modal, setModal] = useState(null); // { tipo: 'nuevo' | 'editar', actividad?, fecha? }

  const esJP = user.tipo === 'jp';
  const ambitosCrear = ambitosActividad(user);

  const ambitosFiltro = [
    { id: 'todas', nombre: 'Todas' },
    ...(puedeVerActividad(user, 'grupo') ? [{ id: 'grupo', nombre: 'Grupo' }] : []),
    ...RAMAS.filter((r) => puedeVerActividad(user, r.id)),
  ];

  const visibles = actividades
    .filter((a) => puedeVerActividad(user, a.ambito))
    .filter((a) => filtro === 'todas' || a.ambito === filtro);

    // Listado del mes que se está viendo, con el filtro activo.
  const prefijoMes = `${cursor.anio}-${String(cursor.mes + 1).padStart(2, '0')}`;
  const filasExport = ordenar(visibles.filter((a) => a.fecha.startsWith(prefijoMes))).map((a) => [
    a.fecha.split('-').reverse().join('/'),
    a.horaFin ? `${a.hora} a ${a.horaFin}` : a.hora,
    a.titulo,
    nombreAmbitoCal(a.ambito),
    a.lugar || '—',
    a.descripcion || '—',
  ]);


  const porDia = {};
  visibles.forEach((a) => {
    porDia[a.fecha] = [...(porDia[a.fecha] ?? []), a];
  });

  const celdas = celdasDelMes(cursor.anio, cursor.mes);
  const delDia = ordenar(porDia[diaSel] ?? []);
  const futuras = ordenar(visibles.filter((a) => a.fecha >= hoy));
  const grupos = futuras.reduce((acc, a) => {
    acc[a.fecha] = [...(acc[a.fecha] ?? []), a];
    return acc;
  }, {});

  const mover = (delta) =>
    setCursor((c) => {
      const d = new Date(c.anio, c.mes + delta, 1);
      return { anio: d.getFullYear(), mes: d.getMonth() };
    });

  const irAHoy = () => {
    setCursor({ anio: hoyDate.getFullYear(), mes: hoyDate.getMonth() });
    setDiaSel(hoy);
  };

  const guardar = (datos) => {
    if (modal.tipo === 'editar') editarActividad(modal.actividad, datos);
    else crearActividad(datos);
    setModal(null);
  };

  const eliminar = () => {
    const a = modal.actividad;
    if (window.confirm(`¿Eliminar "${a.titulo}" del calendario?`)) {
      eliminarActividad(a);
      setModal(null);
    }
  };

  const abrirEditar = (actividad) => setModal({ tipo: 'editar', actividad });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Calendario de actividades</h1>
          <p className="text-sm text-slate-500">
            {esJP
              ? 'Consultá las actividades de tu rama y del grupo.'
              : 'Planificá las actividades del ciclo por rama y de grupo.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ambitosCrear.length > 0 && (
            <button
              onClick={() => setModal({ tipo: 'nuevo', fecha: diaSel })}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700"
            >
              <Plus size={18} /> Nueva actividad
            </button>
          )}
          <BotonesExportar
            archivo={`calendario-${prefijoMes}-${filtro}`}
            titulo={`Calendario de actividades · ${tituloMes(cursor.anio, cursor.mes)}`}
            filtro={filtro === 'todas' ? 'Todas' : nombreAmbitoCal(filtro)}
            ramas={ramasVisibles(user)}
            encabezados={['Fecha', 'Horario', 'Título', 'Alcance', 'Lugar', 'Descripción']}
            filas={filasExport}
          />
        </div>
      </div>


      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="inline-flex self-start rounded-xl bg-slate-100 p-1">
            <TabVista activa={vista === 'mes'} onClick={() => setVista('mes')} icono={CalendarDays}>Mes</TabVista>
            <TabVista activa={vista === 'listado'} onClick={() => setVista('listado')} icono={List}>Próximas</TabVista>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {ambitosFiltro.map((o) => (
              <Chip key={o.id} activo={filtro === o.id} onClick={() => setFiltro(o.id)}>{o.nombre}</Chip>
            ))}
          </div>
        </div>
      </Card>

      {vista === 'mes' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-3 sm:p-4 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between gap-2">
              <button onClick={() => mover(-1)} aria-label="Mes anterior" className="rounded-lg p-2 hover:bg-slate-100">
                <ChevronLeft size={18} />
              </button>
              <div className="flex items-center gap-3">
                <p className="font-bold capitalize">{tituloMes(cursor.anio, cursor.mes)}</p>
                <button onClick={irAHoy} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50">Hoy</button>
              </div>
              <button onClick={() => mover(1)} aria-label="Mes siguiente" className="rounded-lg p-2 hover:bg-slate-100">
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase text-slate-500">
              {DIAS_SEMANA.map((d) => <div key={d} className="py-1">{d}</div>)}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {celdas.map((iso, i) =>
                iso ? (
                  <DiaCelda
                    key={iso}
                    iso={iso}
                    acts={ordenar(porDia[iso] ?? [])}
                    activo={iso === diaSel}
                    esHoy={iso === hoy}
                    onClick={() => setDiaSel(iso)}
                  />
                ) : (
                  <div key={`vacio-${i}`} />
                )
              )}
            </div>
          </Card>

          <Card className="lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold capitalize">{formatoDiaLargo(diaSel)}</h2>
              {ambitosCrear.length > 0 && (
                <button
                  onClick={() => setModal({ tipo: 'nuevo', fecha: diaSel })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  <Plus size={14} /> Agregar
                </button>
              )}
            </div>
            <div className="mt-4">
              <ListaActividades items={delDia} user={user} onEditar={abrirEditar} vacio="No hay actividades este día." />
            </div>
          </Card>
        </div>
      ) : (
        <Card>
          <h2 className="mb-4 font-bold">Próximas actividades</h2>
          {futuras.length === 0 ? (
            <p className="text-sm text-slate-400">No hay actividades próximas para mostrar.</p>
          ) : (
            <div className="space-y-6">
              {Object.entries(grupos).map(([fecha, acts]) => (
                <section key={fecha}>
                  <h3 className="mb-2 text-sm font-bold capitalize text-slate-700">{formatoDiaLargo(fecha)}</h3>
                  <ListaActividades items={acts} user={user} onEditar={abrirEditar} />
                </section>
              ))}
            </div>
          )}
        </Card>
      )}

      {modal && (
        <FormActividad
          actividad={modal.tipo === 'editar' ? modal.actividad : null}
          ambitos={ambitosCrear}
          fechaInicial={modal.fecha ?? ''}
          onGuardar={guardar}
          onEliminar={modal.tipo === 'editar' ? eliminar : undefined}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  );
}

function DiaCelda({ iso, acts, activo, esHoy, onClick }) {
  const dia = Number(iso.slice(8));
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[52px] flex-col rounded-xl border p-1.5 text-left transition sm:min-h-[92px] ${
        activo ? 'border-emerald-500 bg-emerald-50' : 'border-slate-100 hover:border-slate-300'
      }`}
    >
      <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
        esHoy ? 'bg-emerald-600 text-white' : 'text-slate-700'
      }`}>
        {dia}
      </span>

      <div className="mt-auto flex flex-wrap gap-0.5 sm:hidden">
        {acts.slice(0, 4).map((a) => (
          <span key={a.id} className={`h-1.5 w-1.5 rounded-full ${COLOR_AMBITO[a.ambito]}`} />
        ))}
      </div>

      <div className="hidden space-y-0.5 sm:block">
        {acts.slice(0, 2).map((a) => (
          <p key={a.id} className="flex items-center gap-1 truncate rounded bg-slate-100 px-1 text-[11px] text-slate-700">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${COLOR_AMBITO[a.ambito]}`} />
            <span className="truncate">{a.titulo}</span>
          </p>
        ))}
        {acts.length > 2 && <p className="text-[10px] text-slate-500">+{acts.length - 2} más</p>}
      </div>
    </button>
  );
}

function ListaActividades({ items, user, onEditar, vacio = 'Sin actividades.' }) {
  if (items.length === 0) return <p className="text-sm text-slate-400">{vacio}</p>;
  return (
    <ul className="space-y-3">
      {items.map((a) => (
        <li key={a.id} className="rounded-xl border border-slate-200 p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 font-semibold">{a.titulo}</p>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
              <span className={`h-2 w-2 rounded-full ${COLOR_AMBITO[a.ambito]}`} />
              {nombreAmbitoCal(a.ambito)}
            </span>
          </div>
          <div className="mt-2 space-y-1 text-xs text-slate-600">
            <p className="flex items-center gap-1.5"><Clock size={13} /> {rangoHora(a)}</p>
            {a.lugar && <p className="flex items-center gap-1.5"><MapPin size={13} /> {a.lugar}</p>}
          </div>
          {a.descripcion && <p className="mt-2 text-sm text-slate-600">{a.descripcion}</p>}
          {puedeGestionarActividad(user, a.ambito) && (
            <button
              onClick={() => onEditar(a)}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline"
            >
              <Pencil size={14} /> Editar
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function TabVista({ activa, onClick, icono: Icono, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
        activa ? 'bg-white text-emerald-700 shadow' : 'text-slate-500 hover:text-slate-700'
      }`}
    >
      <Icono size={16} /> {children}
    </button>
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
