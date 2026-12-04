import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useProyectos } from '../../context/ProyectosContext.jsx';
import { EVENTOS, RAMAS } from '../../data/mockData.js';
import { BarraProgreso, Card, formatoMoneda } from '../../components/ui.jsx';

const fechaCorta = (iso) =>
  new Date(iso + 'T00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });

export default function InicioJP() {
  const { user } = useAuth();
  const { proyectos } = useProyectos();
  const activos = proyectos.filter((p) => p.estado === 'activo');
  const rama = RAMAS.find((r) => r.id === user.rama)?.nombre;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Hola, {user.nombre} 👋</h1>
        <p className="text-sm text-slate-500">Rama {rama} · Novedades del grupo</p>
      </div>

      <Card>
        <h2 className="mb-3 font-bold">Eventos de recaudación abiertos</h2>
        <ul className="divide-y divide-slate-100">
          {EVENTOS.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <div className="min-w-0">
                <p className="font-medium">{e.titulo}</p>
                <p className="text-xs text-slate-500">{e.descripcion}</p>
              </div>
              <span className="shrink-0 text-right text-xs text-slate-500">
                {formatoMoneda(e.precio)}
                <br />
                Cierra {fechaCorta(e.cierre)}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">Avances de proyectos</h2>
        {activos.length === 0 ? (
          <p className="text-sm text-slate-400">No hay proyectos activos.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {activos.map((p) => (
              <div key={p.id}>
                <p className="font-semibold">{p.titulo}</p>
                <p className="mb-2 text-xs text-slate-500">{p.descripcion}</p>
                <BarraProgreso valor={p.recaudado} max={p.meta} mostrarMonto={false} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Link
        to="/panel/mi-cuenta"
        className="block rounded-2xl bg-emerald-600 p-5 text-center font-semibold text-white shadow hover:bg-emerald-700"
      >
        Ver mi estado de cuenta →
      </Link>
    </div>
  );
}
