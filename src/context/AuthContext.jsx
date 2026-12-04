import { createContext, useContext, useEffect, useState } from 'react';
import { JOVENES, USUARIOS } from '../data/mockData.js';
import { supabase, supabaseConfigurado } from '../lib/supabase.js';
import { ROLES_STAFF } from '../lib/permisos.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'grupo_scout_usuario';

const MSG_DNI = 'Ese DNI no figura en la nómina. Consultá con tu Educador o Jefe de Rama.';
const MSG_CREDENCIALES = 'Correo o contraseña incorrectos.';
const MSG_RED = 'No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.';

/* ---------- Persistencia local (sesión de JP y modo de prueba) ---------- */

function leerLocal() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function guardarLocal(u) {
  if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  else localStorage.removeItem(STORAGE_KEY);
}

/* ---------- Conversión a formato de la app ---------- */

// Fila de `perfiles` → usuario del staff.
function usuarioDesdePerfil(perfil) {
  return {
    tipo: 'staff',
    id: perfil.id,
    email: perfil.email,
    nombre: perfil.nombre,
    roles: (perfil.roles ?? []).filter((r) => ROLES_STAFF.includes(r)),
    rama: perfil.rama ?? null,
  };
}

// Respuesta de ingresar_jp → usuario de familia. `datos` guarda la ficha que devuelve la base.
function usuarioDesdeJP(datos, dni) {
  return {
    tipo: 'jp',
    id: datos.id,
    jpId: datos.id,
    dni,
    nombre: `${datos.nombre} ${datos.apellido}`,
    roles: ['jp'],
    rama: datos.rama,
    datos,
  };
}

/* ---------- Consultas a Supabase ---------- */

// Perfil del usuario logueado. La política RLS deja leer solo su propio perfil.
async function cargarPerfil(userId) {
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, email, nombre, roles, rama')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ? usuarioDesdePerfil(data) : null;
}

// Función RPC de la Parte 1. Devuelve la ficha del JP, o null si el DNI no existe.
async function consultarJP(dni) {
  const { data, error } = await supabase.rpc('ingresar_jp', { p_dni: dni });
  if (error) throw error;
  return data;
}

/* ---------- Proveedor ---------- */

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (supabaseConfigurado ? null : leerLocal()));
  const [cargando, setCargando] = useState(supabaseConfigurado);

  const guardar = (u) => {
    setUser(u);
    guardarLocal(u);
  };

  // Al abrir la app: restaura la sesión del staff (Supabase Auth) o revalida el DNI del JP.
  useEffect(() => {
    if (!supabaseConfigurado) return;
    let activo = true;

    const restaurar = async () => {
      try {
        const guardado = leerLocal();

        if (guardado?.tipo === 'jp' && guardado.dni) {
          const datos = await consultarJP(guardado.dni);
          if (!activo) return;
          if (datos) {
            setUser(usuarioDesdeJP(datos, guardado.dni));
          } else {
            guardarLocal(null);
            setUser(null);
          }
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (!activo) return;
        if (session) {
          const perfil = await cargarPerfil(session.user.id);
          setUser(perfil);
        } else {
          guardarLocal(null);
        }
      } catch (e) {
        console.error('No se pudo restaurar la sesión:', e.message);
      } finally {
        if (activo) setCargando(false);
      }
    };
    restaurar();

    // Si Supabase cierra la sesión (token vencido o cierre en otra pestaña), se corta la sesión del staff.
    const { data: suscripcion } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') {
        setUser((previo) => (previo?.tipo === 'staff' ? null : previo));
      }
    });

    return () => {
      activo = false;
      suscripcion.subscription.unsubscribe();
    };
  }, []);

  // Familia / JP: valida el DNI con la función segura ingresar_jp.
  const loginDni = async (dniIngresado) => {
    const dni = String(dniIngresado).replace(/\D/g, '');

    if (supabaseConfigurado) {
      try {
        const datos = await consultarJP(dni);
        if (!datos) return { ok: false, error: MSG_DNI };
        // Un JP no debe heredar una sesión de staff abierta en el mismo navegador.
        await supabase.auth.signOut();
        guardar(usuarioDesdeJP(datos, dni));
        return { ok: true };
      } catch (e) {
        console.error('Error al ingresar con DNI:', e.message);
        return { ok: false, error: MSG_RED };
      }
    }

    // Modo de prueba: nómina de mockData.
    const jp = JOVENES.find((j) => j.dni === dni);
    if (!jp) return { ok: false, error: MSG_DNI };
    guardar({
      tipo: 'jp',
      id: jp.id,
      jpId: jp.id,
      dni,
      nombre: `${jp.nombre} ${jp.apellido}`,
      roles: ['jp'],
      rama: jp.rama,
    });
    return { ok: true };
  };

  // Staff: correo y contraseña con Supabase Auth.
  const loginEmail = async (email, password) => {
    const correo = String(email).trim().toLowerCase();

    if (supabaseConfigurado) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email: correo, password });
        if (error) {
          const sinConfirmar = /not confirmed/i.test(error.message);
          return {
            ok: false,
            error: sinConfirmar
              ? 'Tu correo todavía no está confirmado en Supabase (marcá "Auto Confirm User" al crearlo).'
              : MSG_CREDENCIALES,
          };
        }

        const perfil = await cargarPerfil(data.user.id);
        if (!perfil) {
          await supabase.auth.signOut();
          return { ok: false, error: 'Tu cuenta no tiene perfil asignado. Pedile al Admin que la configure.' };
        }

        guardar(perfil);
        return { ok: true };
      } catch (e) {
        console.error('Error al ingresar con correo:', e.message);
        return { ok: false, error: MSG_RED };
      }
    }

    // Modo de prueba: usuarios de mockData.
    const u = USUARIOS.find((x) => x.email === correo);
    if (!u || u.password !== password) return { ok: false, error: MSG_CREDENCIALES };
    const { password: _ignorada, ...seguro } = u;
    guardar({ tipo: 'staff', ...seguro });
    return { ok: true };
  };

  const logout = async () => {
    guardar(null);
    if (supabaseConfigurado) await supabase.auth.signOut();
  };

  // No se muestra nada hasta saber si hay sesión, para no redirigir al login por error.
  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Cargando…
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loginDni, loginEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
