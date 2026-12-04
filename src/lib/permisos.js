import {
  Home, Wallet, Tent, Flag, Ticket, Target, IdCard, CalendarDays,
  FileSpreadsheet, ShieldCheck, Users, Settings, UserCircle,
} from 'lucide-react';
import { RAMAS } from '../data/mockData.js';

export const ROLES_NOMBRES = {
  jp: 'Joven Protagonista',
  educador: 'Educador de Rama',
  jefe_rama: 'Jefe / Subjefe de Rama',
  equipo_rama: 'Equipo de Rama',
  tesorero: 'Tesorero / Administración',
  jefe_grupo: 'Jefe / Subjefe de Grupo',
  admin: 'Administrador',
};

// Roles válidos del staff. Coincide con la constraint roles_validos de la base.
export const ROLES_STAFF = ['educador', 'jefe_rama', 'equipo_rama', 'tesorero', 'jefe_grupo', 'admin'];

// Roles de rama: tienen exactamente los mismos accesos sobre su propia rama.
// Educador, Jefe/Subjefe de Rama y Equipo de Rama (cuenta compartida de la rama).
export const ROLES_RAMA = ['educador', 'jefe_rama', 'equipo_rama'];

const ROLES_GLOBALES = ['jefe_grupo', 'admin'];
const ROLES_FINANZAS = ['tesorero', 'jefe_grupo', 'admin'];

export const SECCIONES = [
  { id: 'inicio', nombre: 'Inicio', icono: Home },
  { id: 'mi-cuenta', nombre: 'Mi estado de cuenta', icono: UserCircle },
  { id: 'cooperadora', nombre: 'Cooperadora', icono: Wallet },
  { id: 'campamento-largo', nombre: 'Campamento largo', icono: Tent },
  { id: 'campamentos', nombre: 'Campamentos de rama', icono: Flag },
  { id: 'recaudacion', nombre: 'Recaudación', icono: Ticket },
  { id: 'proyectos', nombre: 'Proyectos', icono: Target },
  { id: 'nomina', nombre: 'Nómina y documentación', icono: IdCard },
  { id: 'calendario', nombre: 'Calendario', icono: CalendarDays },
  { id: 'reportes', nombre: 'Reportes', icono: FileSpreadsheet },
  { id: 'auditoria', nombre: 'Auditoría', icono: ShieldCheck },
  { id: 'usuarios', nombre: 'Usuarios y roles', icono: Users },
  { id: 'configuracion', nombre: 'Configuración', icono: Settings },
];

// Secciones de cualquier rol de rama (Educador, Jefe/Subjefe y Equipo de Rama).
const SECCIONES_RAMA = [
  'inicio', 'nomina', 'calendario', 'recaudacion', 'campamentos',
  'proyectos', 'cooperadora', 'campamento-largo',
];

// Matriz de permisos por rol. Un usuario con varios roles suma las secciones de todos.
const POR_ROL = {
  jp: ['inicio', 'mi-cuenta', 'cooperadora', 'campamento-largo', 'calendario'],
  educador: SECCIONES_RAMA,
  jefe_rama: SECCIONES_RAMA,
  equipo_rama: SECCIONES_RAMA,
  tesorero: ['inicio', 'cooperadora', 'campamento-largo', 'reportes', 'auditoria', 'calendario'],
  jefe_grupo: [
    'inicio', 'nomina', 'calendario', 'recaudacion', 'campamentos', 'proyectos',
    'cooperadora', 'campamento-largo', 'reportes', 'auditoria', 'usuarios',
  ],
  admin: SECCIONES.map((s) => s.id),
};

/* ---------- Helpers internos ---------- */

const esGlobal = (user) => !!user && user.roles.some((r) => ROLES_GLOBALES.includes(r));

// Responsable de una rama concreta: rol de rama y rama asignada igual a la de la rama consultada.
const esResponsableDeRama = (user, rama) =>
  !!user && user.tipo !== 'jp' && user.rama === rama && user.roles.some((r) => ROLES_RAMA.includes(r));

/* ---------- Secciones y menú ---------- */

export function seccionesPara(user) {
  if (!user) return [];
  const ids = new Set();
  user.roles.forEach((rol) => (POR_ROL[rol] || []).forEach((id) => ids.add(id)));
  return SECCIONES.filter((s) => ids.has(s.id));
}

export function puedeVer(user, seccionId) {
  return seccionesPara(user).some((s) => s.id === seccionId);
}

// Recuadro violeta del menú: todo el equipo educativo (Educador, Equipo de Rama, Jefe/Subjefe de Rama y de Grupo).
export function esEquipoEducativo(user) {
  if (!user || user.tipo === 'jp') return false;
  return user.roles.some((r) => [...ROLES_RAMA, 'jefe_grupo'].includes(r));
}

// Solo lectura en cooperadora y campamento largo para roles de rama,
// salvo que también tengan un rol de finanzas (Tesorería, Jefe de Grupo, Admin).
export function esSoloLectura(user, seccionId) {
  if (!user) return false;
  const gestiona = user.roles.some((r) => ROLES_FINANZAS.includes(r));
  const esEquipoRama = user.roles.some((r) => ROLES_RAMA.includes(r));
  return !gestiona && esEquipoRama && ['cooperadora', 'campamento-largo'].includes(seccionId);
}

// Alcance de cumpleaños: grupo completo para Jefe de Grupo / Admin, solo su rama para el resto.
export function ramaDeAlcance(user) {
  if (!user) return null;
  if (esGlobal(user)) return null;
  return user.rama || null;
}

/* ---------- Ramas visibles ---------- */

// Ramas que el usuario puede ver en la nómina y en campamentos.
export function ramasVisibles(user) {
  if (!user) return [];
  if (esGlobal(user)) return RAMAS.map((r) => r.id);
  return user.rama ? [user.rama] : [];
}

// Ramas que el usuario puede ver en cooperadora y campamento largo.
// Tesorería, Jefe de Grupo y Admin ven todas; los roles de rama solo la suya.
export function ramasFinanzas(user) {
  if (!user || user.tipo === 'jp') return [];
  if (user.roles.some((r) => ROLES_FINANZAS.includes(r))) return RAMAS.map((r) => r.id);
  if (user.rama && user.roles.some((r) => ROLES_RAMA.includes(r))) return [user.rama];
  return [];
}

// Exportar listados: Tesorería, Jefe de Grupo y Admin exportan todo; roles de rama, su rama. Los JP no exportan.
export function ramasExportables(user) {
  if (!user || user.tipo === 'jp') return [];
  if (user.roles.some((r) => [...ROLES_GLOBALES, 'tesorero'].includes(r))) {
    return RAMAS.map((r) => r.id);
  }
  return user.rama ? [user.rama] : [];
}

/* ---------- Nómina y documentación ---------- */

// Agregar y editar datos de JP: roles de rama de su rama; Jefe de Grupo y Admin en cualquiera.
export function puedeEditarNomina(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (esGlobal(user)) return true;
  return esResponsableDeRama(user, rama);
}

// Fichas médicas y autorizaciones: las controla el equipo de la rama. Admin siempre.
export function puedeEditarFichas(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (user.roles.includes('admin')) return true;
  return esResponsableDeRama(user, rama);
}

/* ---------- Cooperadora, campamento largo y campamentos ---------- */

// Cargar pagos y editar montos de cooperadora / campamento largo.
export function puedeGestionarPagos(user) {
  if (!user || user.tipo === 'jp') return false;
  return user.roles.some((r) => ROLES_FINANZAS.includes(r));
}

// Crear campamentos, agregar JP y registrar pagos: roles de rama de su rama; Jefe de Grupo y Admin de cualquiera.
export function puedeGestionarCampamento(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (esGlobal(user)) return true;
  return esResponsableDeRama(user, rama);
}

// Historial de auditoría: Tesorería, Jefe de Grupo y Admin.
export function puedeVerAuditoria(user) {
  if (!user) return false;
  return user.roles.some((r) => ROLES_FINANZAS.includes(r));
}

/* ---------- Proyectos ---------- */

// Gestionar proyectos: Jefe de Grupo y Admin en cualquier ámbito; roles de rama solo en su rama.
export function puedeGestionarProyecto(user, ambito) {
  if (!user || user.tipo === 'jp') return false;
  if (esGlobal(user)) return true;
  return esResponsableDeRama(user, ambito);
}

/* ---------- Recaudación ---------- */

// Crear y editar eventos: Jefe de Grupo y Admin en cualquier ámbito;
// Jefe/Subjefe de Rama y Equipo de Rama solo en su rama (el Educador no crea eventos).
export function puedeCrearEvento(user, ambito) {
  if (!user || user.tipo === 'jp') return false;
  if (esGlobal(user)) return true;
  return user.rama === ambito && user.roles.some((r) => ['jefe_rama', 'equipo_rama'].includes(r));
}

// Cargar ventas de un JP: roles de rama de la rama del JP; Jefe de Grupo y Admin de cualquiera.
export function puedeCargarVenta(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (esGlobal(user)) return true;
  return esResponsableDeRama(user, rama);
}

/* ---------- Calendario ---------- */

// Consultar el calendario: los roles internos ven todo; el JP ve el grupo y su rama.
export function puedeVerActividad(user, ambito) {
  if (!user) return false;
  if (user.tipo === 'jp') return ambito === 'grupo' || ambito === user.rama;
  return true;
}

// Crear, editar y eliminar: Grupo solo Jefe de Grupo y Admin;
// una rama, sus roles de rama, además de Jefe de Grupo y Admin.
export function puedeGestionarActividad(user, ambito) {
  if (!user || user.tipo === 'jp') return false;
  if (esGlobal(user)) return true;
  if (ambito === 'grupo') return false;
  return esResponsableDeRama(user, ambito);
}

// Alcances que el usuario puede elegir al cargar una actividad.
export function ambitosActividad(user) {
  const ambitos = [];
  if (puedeGestionarActividad(user, 'grupo')) ambitos.push({ id: 'grupo', nombre: 'Grupo' });
  RAMAS.forEach((r) => {
    if (puedeGestionarActividad(user, r.id)) ambitos.push({ id: r.id, nombre: r.nombre });
  });
  return ambitos;
}
