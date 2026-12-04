import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, IdCard, Mail, KeyRound, Zap, User, Shield, Loader2 } from 'lucide-react';
import { ACCESOS_RAPIDOS } from '../data/mockData.js';
import { useAuth } from '../context/AuthContext.jsx';
import { supabaseConfigurado } from '../lib/supabase.js';

function Campo({ icono: Icono, ...props }) {
  return (
    <label className="block">
      <div className="relative">
        <Icono className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          {...props}
          className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
        />
      </div>
    </label>
  );
}

export default function Ingresar() {
  const { user, loginDni, loginEmail } = useAuth();
  const navigate = useNavigate();
  const [modo, setModo] = useState('dni');
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (user) return <Navigate to="/panel" replace />;

  // Espera el resultado del login (Supabase o modo de prueba) y navega si fue correcto.
  const procesar = async (intento) => {
    setError('');
    setEnviando(true);
    const resultado = await intento();
    setEnviando(false);
    if (resultado.ok) navigate('/panel');
    else setError(resultado.error);
  };

  const enviar = (e) => {
    e.preventDefault();
    procesar(() => (modo === 'dni' ? loginDni(dni) : loginEmail(email, password)));
  };

  const accesoRapido = (a) => {
    procesar(() => (a.tipo === 'dni' ? loginDni(a.valor) : loginEmail(a.valor, 'demo123')));
  };

  const cambiarModo = (nuevo) => {
    setModo(nuevo);
    setError('');
  };

  const claseTab = (activo) =>
    `flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition ${
      activo ? 'bg-white text-emerald-700 shadow' : 'text-slate-500 hover:text-slate-700'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-sky-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-emerald-700">
          <ArrowLeft size={16} /> Volver a la página pública
        </Link>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-extrabold">Ingresar / Mi Cuenta</h1>
            <p className="mt-1 text-sm text-slate-500">Elegí cómo querés ingresar.</p>

            <div className="mt-5 flex gap-2 rounded-2xl bg-slate-100 p-1">
              <button type="button" className={claseTab(modo === 'dni')} onClick={() => cambiarModo('dni')}>
                Familias / JP (DNI)
              </button>
              <button type="button" className={claseTab(modo === 'correo')} onClick={() => cambiarModo('correo')}>
                Equipo (correo)
              </button>
            </div>

            <form onSubmit={enviar} className="mt-6 space-y-4">
              {modo === 'dni' ? (
                <Campo
                  icono={IdCard}
                  type="text"
                  inputMode="numeric"
                  placeholder="DNI del Joven Protagonista"
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  required
                />
              ) : (
                <>
                  <Campo
                    icono={Mail}
                    type="email"
                    autoComplete="email"
                    placeholder="correo@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Campo
                    icono={KeyRound}
                    type="password"
                    autoComplete="current-password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </>
              )}

              {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

              <button
                type="submit"
                disabled={enviando}
                className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={16} /> Ingresando…
                  </span>
                ) : (
                  'Ingresar'
                )}
              </button>
            </form>

            <p className="mt-4 text-xs text-slate-400">
              Las cuentas solo pueden crearse si tu DNI o correo fue dado de alta previamente en la nómina por un Jefe de Rama o de Grupo.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Zap className="text-amber-500" /> Acceso rápido</h2>
            <p className="mt-1 text-sm text-slate-500">
              {supabaseConfigurado
                ? 'Entrá con un clic usando las cuentas reales del equipo (contraseña de prueba: demo123, si no la cambiaste).'
                : 'Probá cada rol con un clic. Modo de prueba: contraseña del staff demo123.'}
            </p>
            <div className="mt-5 grid gap-3">
              {ACCESOS_RAPIDOS.map((a) => (
                <button
                  key={a.etiqueta}
                  type="button"
                  disabled={enviando}
                  onClick={() => accesoRapido(a)}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {a.tipo === 'dni' ? <User className="shrink-0 text-sky-600" /> : <Shield className="shrink-0 text-emerald-600" />}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{a.etiqueta}</span>
                    <span className="block truncate text-xs text-slate-500">{a.detalle}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
