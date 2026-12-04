import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES_NOMBRES, seccionesPara } from '../../lib/permisos.js';
import { GRUPO } from '../../data/mockData.js';
import ErrorBoundary from '../../components/ErrorBoundary.jsx';

// Colores de cada rama para el recuadro del JP (clases completas para que Tailwind las genere).
const ESTILO_RAMA = {
  manada: 'bg-amber-400 text-amber-950',
  unidad: 'bg-emerald-500 text-white',
  caminantes: 'bg-sky-500 text-white',
  rovers: 'bg-rose-500 text-white',
};

const claseLink = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    isActive ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function PanelLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const secciones = seccionesPara(user);

  useEffect(() => {
    setMenuAbierto(false);
  }, [location.pathname]);

  const salir = () => {
    logout();
    navigate('/');
  };

  const ListaNav = ({ onNavegar }) => (
    <nav className="space-y-1">
      {secciones.map((s) => {
        const Icono = s.icono;
        return (
          <NavLink
            key={s.id}
            to={s.id === 'inicio' ? '/panel' : `/panel/${s.id}`}
            end={s.id === 'inicio'}
            className={claseLink}
            onClick={onNavegar}
          >
            <Icono size={18} /> {s.nombre}
          </NavLink>
        );
      })}
    </nav>
  );

  const PerfilUsuario = () => {
    if (user?.tipo === 'jp') {
      return (
        <div className={`rounded-xl p-3 shadow-sm ${ESTILO_RAMA[user.rama] ?? 'bg-slate-200 text-slate-800'}`}>
          <p className="truncate text-sm font-bold">{user.nombre}</p>
          <p className="text-xs opacity-90">Joven Protagonista</p>
        </div>
      );
    }

    // Violeta para todo el equipo educativo: Educador, Jefe/Subjefe de Rama y Jefe/Subjefe de Grupo.
    const esVioleta = user?.roles.some((r) => ['educador', 'jefe_rama', 'jefe_grupo'].includes(r));

    return (
      <div className={`rounded-xl p-3 shadow-sm ${esVioleta ? 'bg-violet-500 text-white' : 'bg-slate-50'}`}>
        <p className="truncate text-sm font-semibold">{user?.nombre}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {user?.roles.map((r) => (
            <span key={r} className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 shadow-sm">
              {ROLES_NOMBRES[r]}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Menú lateral (PC) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-72 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="border-b border-slate-200 p-5">
          <p className="font-extrabold text-emerald-700">{GRUPO.nombre}</p>
          <p className="text-xs text-slate-500">Panel privado</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4"><ListaNav /></div>
        <div className="space-y-3 border-t border-slate-200 p-4">
          <PerfilUsuario />
          <button onClick={salir} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Barra superior (móvil) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-emerald-700">{GRUPO.nombre}</p>
          <p className="truncate text-xs text-slate-500">{user?.nombre}</p>
        </div>
        <button onClick={() => setMenuAbierto((v) => !v)} aria-label="Abrir menú" className="rounded-xl border border-slate-300 p-2">
          {menuAbierto ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      {menuAbierto && (
        <div className="sticky top-[61px] z-20 space-y-4 border-b border-slate-200 bg-white p-4 shadow-lg lg:hidden">
          <ListaNav onNavegar={() => setMenuAbierto(false)} />
          <PerfilUsuario />
          <button onClick={salir} className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2 text-sm font-semibold text-white">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      )}

      {/* Contenido */}
      <main className="lg:pl-72">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <ErrorBoundary resetKey={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
