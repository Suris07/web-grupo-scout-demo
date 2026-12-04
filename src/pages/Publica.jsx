import { Link } from 'react-router-dom';
import { LogIn, Users, Target, Ticket, MapPin, Mail } from 'lucide-react';
import { GRUPO, RAMAS, EVENTOS } from '../data/mockData.js';
import { BarraProgreso, Card, formatoMoneda } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useProyectos } from '../context/ProyectosContext.jsx';
import { nombreAmbito } from '../lib/eventos.js';

const fechaCorta = (iso) =>
  new Date(iso + 'T00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });

export default function Publica() {
  const { user } = useAuth();
  const { proyectos } = useProyectos();
  const activos = proyectos.filter((p) => p.estado === 'activo');

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white">GS</div>
            <div>
              <p className="font-bold leading-tight">{GRUPO.nombre}</p>
              <p className="text-xs text-slate-500">{GRUPO.lema}</p>
            </div>
          </div>
          <Link
            to={user ? '/panel' : '/ingresar'}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-700"
          >
            <LogIn size={18} /> {user ? 'Mi Panel' : 'Ingresar / Mi Cuenta'}
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-br from-emerald-600 to-sky-600 px-4 py-14 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-100">Desde {GRUPO.fundado}</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">{GRUPO.nombre}</h1>
          <p className="mt-4 max-w-2xl text-base text-emerald-50 sm:text-lg">{GRUPO.mision}</p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold"><Users className="text-emerald-600" /> Nuestras ramas</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {RAMAS.map((r) => (
              <Card key={r.id} className="flex items-center gap-4">
                <span className={`h-12 w-12 shrink-0 rounded-2xl ${r.color}`} />
                <div>
                  <p className="font-bold">{r.nombre}</p>
                  <p className="text-sm text-slate-500">{r.edades}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold"><Target className="text-emerald-600" /> Proyectos activos</h2>
          {activos.length === 0 ? (
            <Card className="text-sm text-slate-500">Por el momento no hay proyectos activos.</Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {activos.map((p) => (
                <Card key={p.id}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{nombreAmbito(p.ambito)}</p>
                  <h3 className="mt-1 font-bold">{p.titulo}</h3>
                  <p className="mt-1 text-sm text-slate-600">{p.descripcion}</p>
                  <div className="mt-4">
                    <BarraProgreso valor={p.recaudado} max={p.meta} mostrarMonto={false} />
                    <p className="mt-2 text-xs text-slate-500">Objetivo: {formatoMoneda(p.meta)}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold"><Ticket className="text-emerald-600" /> Eventos de recaudación abiertos</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {EVENTOS.map((e) => (
              <Card key={e.id} className="border-l-4 border-l-amber-400">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold">{e.titulo}</h3>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Abierto</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{e.descripcion}</p>
                <p className="mt-3 text-sm">
                  <span className="font-bold">{formatoMoneda(e.precio)}</span> · Cierra el {fechaCorta(e.cierre)}
                </p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <span className="flex items-center gap-2"><MapPin size={16} /> {GRUPO.sede}</span>
          <span className="flex items-center gap-2"><Mail size={16} /> {GRUPO.contacto}</span>
        </div>
      </footer>
    </div>
  );
}
