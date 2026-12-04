import { createContext, useContext, useEffect, useState } from 'react';
import { JOVENES, USUARIOS } from '../data/mockData.js';
import { supabase, supabaseConfigurado } from '../lib/supabase.js';
import { ROLES_VALIDOS } from '../lib/permisos.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'grupo_scout_usuario';

const MSG_DNI_NO_EXISTE = 'Ese DNI no figura en la nómina. Consultá con tu Educador o Jefe de Rama.';
const MSG_CREDENCIALES = 'Correo o contraseña incorrectos.';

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

// Lee la fila de `perfiles` y arma el usuario de la app (roles y rama).
async function cargarPerfil(uid, emailAuth) {
  const { data, error } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', uid)
    .maybeSingle();

  if (error) {
    console.error('Error al leer perfiles:', error);
    return { ok: false, error: 'No pudimos cargar tu perfil. Probá de nuevo en unos minutos.' };
  }
  if (!data) {
    return { ok: false, error: 'Tu cuenta todavía no tiene perfil asignado. Consultá con el Jefe de Grupo.' };
  }
  if (data.activo === false) {
    return { ok: false, error: 'Tu cuenta está desactivada. Consultá con el Jefe de Grupo.' };
  }

  const crudos = Array.isArray(data.roles) ? data.roles : [data.rol];
  const roles = crudos.filter((r) => ROLES_VALIDOS.includes(r));
  if (roles.length === 0) {
    return { ok: false, error: 'Tu cuenta no tiene un rol válido asignado.' };
  }

  return {
    ok: true,
    user: {
      tipo: 'staff',
      id: uid,
      nombre: data.nombre || emailAuth,
      email: data.email || emailAuth,
      roles,
      rama: data.rama ?? null,
    },
  };
}

// Consulta la función segura ingresar_jp, que valida el DNI contra la nómina.
async function consultarJP(dni) {
  const { data, error } = await supabase.rpc('ingresar_jp', { p_dni: dni });
  if (error) {
    console.error('Error en ingresar_jp:', error);
    return { ok: false, error: 'No pudimos verificar el DNI en este momento. Probá de nuevo.' };
  }
  const fila = Array.isArray(data) ? data[0] : data;
  if (!fila || !fila.id) return { ok: false, error: MSG_DNI_NO_EXISTE };

  return {
    ok: true,
    user: {
      tipo: 'jp',
      id: fila.id,
      jpId: fila.id,
      nombre: `${fila.nombre ?? ''} ${fila.apellido ?? ''}`.trim(),
      roles: ['jp'],
      rama: fila.rama ?? null,
    },
  };
}

export function AuthProvider({ children }) {
  // Modo prueba (sin variables de Supabase): la sesión vive en localStorage, como antes.
  // Con Supabase: el staff usa su sesión de Supabase Auth; las familias quedan guardadas localmente.
  const [user, setUser] = useState(() => (supabaseConfigurado ? null : leerLocal()));
  const [cargando, setCargando] = useState(supabaseConfigurado);

  const setSesion = (u) => {
    setUser(u);
    guardarLocal(u);
  };

  // Al abrir la app, restaura la sesión de Supabase (staff) o la de familia guardada.
  useEffect(() => {
    if (!supabaseConfigurado) return undefined;
    let vigente = true;

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        let siguiente = null;
        if (data.session) {
          const r = await cargarPerfil(data.session.user.id, data.session.user.email);
          if (r.ok) siguiente = r.user;
          else await supabase.auth.signOut();
        } else {
          const local = leerLocal();
          if (local?.tipo === 'jp') siguiente = local;
        }
        if (vigente) setUser(siguiente);
      } catch (err) {
        console.error('No se pudo restaurar la sesión:', err);
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    // Si Supabase cierra la sesión del staff (token vencido, otra pestaña), volvemos al ingreso.
    const { data: suscripcion } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') setUser((prev) => (prev?.tipo === 'staff' ? null : prev));
    });

    return () => {
      vigente = false;
      suscripcion.subscription.unsubscribe();
    };
  }, []);

  // Familias / JP: se valida el DNI con la RPC ingresar_jp (o con la nómina de prueba).
  const loginDni = async (dniIngresado) => {
    const dni = String(dniIngresado).replace(/\D/g, '');
    if (!dni) return { ok: false, error: MSG_DNI_NO_EXISTE };

    if (supabaseConfigurado) {
      const r = await consultarJP(dni);
      if (!r.ok) return r;
      setSesion(r.user);
      return { ok: true };
    }

    const jp = JOVENES.find((j) => j.dni === dni);
    if (!jp) return { ok: false, error: MSG_DNI_NO_EXISTE };
    setSesion({
      tipo: 'jp',
      id: jp.id,
      jpId: jp.id,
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
      const { data, error } = await supabase.auth.signInWithPassword({ email: correo, password });
      if (error) {
        const sinConfirmar = /not confirmed/i.test(error.message ?? '');
        return {
          ok: false,
          error: sinConfirmar ? 'Tenés que confirmar tu correo antes de ingresar.' : MSG_CREDENCIALES,
        };
      }
      const r = await cargarPerfil(data.user.id, data.user.email);
      if (!r.ok) {
        await supabase.auth.signOut();
        return r;
      }
      setSesion(r.user);
      return { ok: true };
    }

    const u = USUARIOS.find((x) => x.email === correo);
    if (!u || u.password !== password) return { ok: false, error: MSG_CREDENCIALES };
    const { password: _ignorada, ...seguro } = u;
    setSesion({ tipo: 'staff', ...seguro });
    return { ok: true };
  };

  const logout = async () => {
    if (supabaseConfigurado && user?.tipo === 'staff') {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Error al cerrar sesión:', err);
      }
    }
    setSesion(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, cargando, modoPrueba: !supabaseConfigurado, loginDni, loginEmail, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
