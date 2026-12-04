import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useProyectos } from '../../context/ProyectosContext.jsx';
import { EVENTOS, JOVENES, RAMAS } from '../../data/mockData.js';
import { BarraProgreso, Card, EtiquetaEstado, formatoMoneda, porcentaje } from '../../components/ui.jsx';
import TarjetaCumpleanios from '../../components/TarjetaCumpleanios.jsx';
import { ramaDeAlcance, ROLES_NOMBRES } from '../../lib/permisos.js';
import InicioJP from './InicioJP.jsx';

export default function Bienvenida() {
  const { user } = useAuth();
  if (user.tipo === 'jp') return <InicioJP />;
  return <InicioStaff />;
}

function InicioStaff() {
  const { user } = useAuth();
  const { proyectos } = useProyectos();
  const rama = ramaDeAlcance(user);
  const jpEnAlcance = rama ? JOVENES.filter((j) => j.rama === rama).length : JOVENES.length;
  const nombreRama = RAMAS.find((r) => r.id === rama)?.nombre;
  const proyectosActivos = proyectos.filter((p) => p.estado === 'activo').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Hola, {user.nombre} 👋</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          {user.roles.map((r) => (
            <span key={r} className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              {ROLES_NOMBRES[r]}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">JP en tu alcance{nombreRama ? ` (${nombreRama})` : ''}</p>
          <p className="mt-1 text-3xl font-extrabold">{jpEnAlcance}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Proyectos activos</p>
          <p className="mt-1 text-3xl font-extrabold">{proyectosActivos}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Eventos de recaudación abiertos</p>
          <p className="mt-1 text-3xl font-extrabold">{EVENTOS.length}</p>
        </Card>
      </div>

      <TarjetaCumpleanios rama={rama} />

      <Card className="border-sky-200 bg-sky-50 text-sm text-sky-900">
        Etapa 1: datos de prueba. Los módulos de cada sección se completan en la Etapa 2 (conexión a Supabase, carga de pagos, auditoría y exportación).
      </Card>
    </div>
  );
}

export function ResumenJP() {
  const { user } = useAuth();
  const jp = JOVENES.find((j) => j.id === user.jpId);
  if (!jp) return <Card>No encontramos tu ficha. Consultá con tu Educador.</Card>;

  const coopOk = jp.cooperadora.pagado >= jp.cooperadora.cuota;
  const campPct = porcentaje(jp.campamentoLargo.pagado, jp.campamentoLargo.meta);
  const campOk = campPct >= 100;
  const rama = RAMAS.find((r) => r.id === jp.rama)?.nombre;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Hola, {user.nombre} 👋</h1>
        <p className="text-sm text-slate-500">Rama {rama} · Tu estado de cuenta</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Cooperadora</h2>
            <EtiquetaEstado alDia={coopOk} />
          </div>
          <BarraProgreso valor={jp.cooperadora.pagado} max={jp.cooperadora.cuota} color={coopOk ? 'bg-emerald-500' : 'bg-orange-500'} />
          <p className="mt-2 text-xs text-slate-500">Cuota anual: {formatoMoneda(jp.cooperadora.cuota)}</p>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Campamento largo</h2>
            <EtiquetaEstado alDia={campOk} />
          </div>
          <BarraProgreso valor={jp.campamentoLargo.pagado} max={jp.campamentoLargo.meta} color={campOk ? 'bg-emerald-500' : 'bg-orange-500'} />
          <p className="mt-2 text-xs text-slate-500">
            Restan {formatoMoneda(Math.max(0, jp.campamentoLargo.meta - jp.campamentoLargo.pagado))}
          </p>
        </Card>

        <Card>
          <h2 className="font-bold">Saldo a favor</h2>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">{formatoMoneda(jp.saldoFavor)}</p>
          <p className="mt-2 text-xs text-slate-500">Ganancias de recaudación acreditadas en tu cuenta.</p>
        </Card>

        <Card>
          <h2 className="mb-3 font-bold">Documentación</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between"><span>Ficha médica al día</span><span className="font-semibold">{jp.fichaMedica ? 'Sí' : 'No'}</span></li>
            <li className="flex justify-between"><span>Autorización de salida</span><span className="font-semibold">{jp.autorizacionSalida ? 'Sí' : 'No'}</span></li>
          </ul>
        </Card>

        <Card className="md:col-span-2 xl:col-span-2">
          <h2 className="font-bold">Avances del grupo</h2>
          <p className="mt-1 text-sm text-slate-500">Proyectos y eventos abiertos están disponibles en la página pública.</p>
          <Link to="/" className="mt-3 inline-block text-sm font-semibold text-emerald-700 hover:underline">Ver página pública →</Link>
        </Card>
      </div>
    </div>
  );
}
