import { useState } from 'react';
import { Plus, Search, Pencil, Lock, Users, HeartPulse, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNomina } from '../../context/NominaContext.jsx';
import { RAMAS } from '../../data/mockData.js';
import { ramasVisibles, puedeEditarNomina, puedeEditarFichas } from '../../lib/permisos.js';
import { Card } from '../../components/ui.jsx';
import { TildeControl } from '../../components/Switch.jsx';
import FormularioJP from '../../components/FormularioJP.jsx';
import BotonesExportar from '../../components/BotonesExportar.jsx';


const nombreRama = (id) => RAMAS.find((r) => r.id === id)?.nombre ?? id;
const colorRama = (id) => RAMAS.find((r) => r.id === id)?.color ?? 'bg-slate-400';
const fechaCorta = (iso) => {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
};

export default function Nomina() {
  const { user } = useAuth();
  const { jovenes, actualizarJP, agregarJP, eliminarJP } = useNomina();

  const visibles = ramasVisibles(user);
  const ramasEditables = RAMAS.filter((r) => puedeEditarNomina(user, r.id));
  const [ramaFiltro, setRamaFiltro] = useState(visibles.length === 1 ? visibles[0] : 'todas');
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState(null); // null | 'nuevo' | objeto JP

  const termino = busqueda.trim().toLowerCase();
  const lista = jovenes
    .filter((j) => visibles.includes(j.rama))
    .filter((j) => ramaFiltro === 'todas' || j.rama === ramaFiltro)
    .filter((j) => !termino || `${j.nombre} ${j.apellido} ${j.dni}`.toLowerCase().includes(termino))
    .sort((a, b) => a.apellido.localeCompare(b.apellido, 'es'));

  const fichasOk = lista.filter((j) => j.fichaMedica).length;
  const autorizados = lista.filter((j) => j.autorizacionSalida).length;
  const filasExport = lista.map((j) => [
    j.nombre,
    j.apellido,
    j.dni,
    j.email,
    fechaCorta(j.fechaNacimiento),
    nombreRama(j.rama),
    j.fichaMedica ? 'Sí' : 'No',
    j.autorizacionSalida ? 'Sí' : 'No',
  ]);


  const cambiar = (jp, campo) => (valor) => actualizarJP(jp.id, { [campo]: valor });

  const guardar = (datos) => {
    if (editando === 'nuevo') agregarJP(datos);
    else actualizarJP(editando.id, datos);
    setEditando(null);
  };

  const darDeBaja = () => {
    if (window.confirm(`¿Dar de baja a ${editando.nombre} ${editando.apellido} de la nómina?`)) {
      eliminarJP(editando.id);
      setEditando(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Nómina y documentación</h1>
          <p className="text-sm text-slate-500">
            {ramasEditables.length > 0
              ? 'Podés editar los datos y los controles de tu alcance.'
              : 'Modo lectura: podés consultar, pero no modificar.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ramasEditables.length > 0 && (
            <button
              onClick={() => setEditando('nuevo')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700"
            >
              <Plus size={18} /> Agregar JP
            </button>
          )}
          <BotonesExportar
            archivo={`nomina-${ramaFiltro}`}
            titulo="Nómina y documentación"
            filtro={ramaFiltro === 'todas' ? 'Todas las ramas' : nombreRama(ramaFiltro)}
            ramas={visibles}
            encabezados={['Nombre', 'Apellido', 'DNI', 'Correo', 'Fecha de nacimiento', 'Rama', 'Ficha médica', 'Autorización de salida']}
            filas={filasExport}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Resumen icono={Users} titulo="JP listados" valor={lista.length} />
        <Resumen icono={HeartPulse} titulo="Ficha médica OK" valor={`${fichasOk}/${lista.length}`} />
        <Resumen icono={ShieldCheck} titulo="Autorizados" valor={`${autorizados}/${lista.length}`} />
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="search"
              placeholder="Buscar por nombre o DNI"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {visibles.length > 1 && (
              <Chip activo={ramaFiltro === 'todas'} onClick={() => setRamaFiltro('todas')}>Todas</Chip>
            )}
            {RAMAS.filter((r) => visibles.includes(r.id)).map((r) => (
              <Chip key={r.id} activo={ramaFiltro === r.id} onClick={() => setRamaFiltro(r.id)}>
                {r.nombre}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      {lista.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">No hay JP que coincidan con la búsqueda.</Card>
      ) : (
        <>
          {/* Vista PC: tabla */}
          <Card className="hidden overflow-hidden p-0 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Nombre</th>
                    <th className="px-4 py-3">Apellido</th>
                    <th className="px-4 py-3">DNI</th>
                    <th className="px-4 py-3">Correo</th>
                    <th className="px-4 py-3">Nacimiento</th>
                    <th className="px-4 py-3">Rama</th>
                    <th className="px-4 py-3">Ficha médica</th>
                    <th className="px-4 py-3">Autorización salida</th>
                    <th className="px-4 py-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lista.map((j) => {
                    const editable = puedeEditarNomina(user, j.rama);
                    const fichaEditable = puedeEditarFichas(user, j.rama);
                    return (
                      <tr key={j.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium">{j.nombre}</td>
                        <td className="px-4 py-3">{j.apellido}</td>
                        <td className="px-4 py-3 tabular-nums">{j.dni}</td>
                        <td className="max-w-[200px] truncate px-4 py-3 text-slate-600">{j.email}</td>
                        <td className="px-4 py-3">{fechaCorta(j.fechaNacimiento)}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${colorRama(j.rama)}`} />
                            {nombreRama(j.rama)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <TildeControl
                            label={`Ficha médica de ${j.nombre} ${j.apellido}`}
                            checked={j.fichaMedica}
                            disabled={!fichaEditable}
                            onChange={cambiar(j, 'fichaMedica')}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <TildeControl
                            label={`Autorización de salida de ${j.nombre} ${j.apellido}`}
                            checked={j.autorizacionSalida}
                            disabled={!fichaEditable}
                            onChange={cambiar(j, 'autorizacionSalida')}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          {editable ? (
                            <button
                              onClick={() => setEditando(j)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                            >
                              <Pencil size={15} /> Editar
                            </button>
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

          {/* Vista celular: tarjetas */}
          <div className="space-y-3 md:hidden">
            {lista.map((j) => {
              const editable = puedeEditarNomina(user, j.rama);
              const fichaEditable = puedeEditarFichas(user, j.rama);
              return (
                <Card key={j.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{j.nombre} {j.apellido}</p>
                      <p className="text-xs text-slate-500">DNI {j.dni}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      <span className={`h-2 w-2 rounded-full ${colorRama(j.rama)}`} />
                      {nombreRama(j.rama)}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-sm text-slate-600">
                    <p className="truncate">✉️ {j.email}</p>
                    <p>🎂 {fechaCorta(j.fechaNacimiento)}</p>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Ficha médica al día</span>
                      <TildeControl
                        label={`Ficha médica de ${j.nombre} ${j.apellido}`}
                        checked={j.fichaMedica}
                        disabled={!fichaEditable}
                        onChange={cambiar(j, 'fichaMedica')}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Autorización de salida</span>
                      <TildeControl
                        label={`Autorización de salida de ${j.nombre} ${j.apellido}`}
                        checked={j.autorizacionSalida}
                        disabled={!fichaEditable}
                        onChange={cambiar(j, 'autorizacionSalida')}
                      />
                    </div>
                  </div>

                  {editable ? (
                    <button
                      onClick={() => setEditando(j)}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil size={15} /> Editar datos
                    </button>
                  ) : (
                    <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
                      <Lock size={13} /> Solo lectura
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      {editando && (
        <FormularioJP
          jp={editando === 'nuevo' ? null : editando}
          ramas={ramasEditables}
          existeDni={(dni, id) => jovenes.some((j) => j.dni === dni && j.id !== id)}
          onGuardar={guardar}
          onEliminar={editando !== 'nuevo' ? darDeBaja : undefined}
          onCerrar={() => setEditando(null)}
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

function Resumen({ icono: Icono, titulo, valor }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <Icono className="shrink-0 text-emerald-600" size={22} />
        <div className="min-w-0">
          <p className="truncate text-xs text-slate-500">{titulo}</p>
          <p className="text-xl font-extrabold">{valor}</p>
        </div>
      </div>
    </Card>
  );
}
