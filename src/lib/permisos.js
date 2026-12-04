import {
  Home, Wallet, Tent, Flag, Ticket, Target, IdCard, CalendarDays,
  FileSpreadsheet, ShieldCheck, Users, Settings, UserCircle,
} from 'lucide-react';
import { RAMAS } from '../data/mockData.js';

export const ROLES_NOMBRES = {
  jp: 'Joven Protagonista / Familia',
  educador: 'Educador de Rama',
  jefe_rama: 'Jefe / Subjefe de Rama',
  equipo_rama: 'Equipo de Rama',
  tesorero: 'Tesorero / Administración',
  jefe_grupo: 'Jefe / Subjefe de Grupo',
  admin: 'Administrador',
};

// Roles que puede tener una cuenta del staff (el JP no es staff).
export const ROLES_VALIDOS = Object.keys(ROLES_NOMBRES).filter((r) => r !== 'jp');

// Jefe de Rama y Equipo de Rama: mismos permisos sobre su rama.
export const ROLES_LIDER_RAMA = ['jefe_rama', 'equipo_rama'];

const ROLES_GESTION_RAMA = ['educador', ...ROLES_LIDER_RAMA];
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

const ACCESOS_LIDER_RAMA = [
  'inicio', 'nomina', 'calendario', 'recaudacion', 'campamentos', 'proyectos', 'cooperadora', 'campamento-largo',
];

// Matriz de permisos por rol. Un usuario con varios roles suma las secciones de todos.
const POR_ROL = {
  jp: ['inicio', 'mi-cuenta', 'cooperadora', 'campamento-largo'],
  educador: ['inicio', 'nomina', 'calendario', 'recaudacion', 'campamentos'],
  jefe_rama: ACCESOS_LIDER_RAMA,
  equipo_rama: ACCESOS_LIDER_RAMA,
  tesorero: ['inicio', 'cooperadora', 'campamento-largo', 'reportes', 'auditoria'],
  jefe_grupo: ['inicio', 'nomina', 'calendario', 'recaudacion', 'campamentos', 'proyectos', 'cooperadora', 'campamento-largo', 'reportes', 'auditoria', 'usuarios'],
  admin: SECCIONES.map((s) => s.id),
};

export function seccionesPara(user) {
  if (!user) return [];
  const ids = new Set();
  user.roles.forEach((rol) => (POR_ROL[rol] || []).forEach((id) => ids.add(id)));
  return SECCIONES.filter((s) => ids.has(s.id));
}

export function puedeVer(user, seccionId) {
  return seccionesPara(user).some((s) => s.id === seccionId);
}

// True si el usuario es Jefe de Rama o Equipo de Rama.
export function esLiderDeRama(user) {
  return !!user && user.roles.some((r) => ROLES_LIDER_RAMA.includes(r));
}

// Jefe / Equipo de Rama: solo lectura en cooperadora y campamento largo, salvo que tengan rol de gestión.
export function esSoloLectura(user, seccionId) {
  if (!user) return false;
  const gestiona = user.roles.some((r) => ROLES_FINANZAS.includes(r));
  return !gestiona && esLiderDeRama(user) && ['cooperadora', 'campamento-largo'].includes(seccionId);
}

// Alcance de cumpleaños: grupo completo para Jefe de Grupo / Admin, solo su rama para el resto.
export function ramaDeAlcance(user) {
  if (!user) return null;
  if (user.roles.some((r) => ROLES_GLOBALES.includes(r))) return null;
  return user.rama || null;
}

// Ramas que el usuario puede ver en la nómina y en campamentos.
export function ramasVisibles(user) {
  if (!user) return [];
  if (user.roles.some((r) => ROLES_GLOBALES.includes(r))) return RAMAS.map((r) => r.id);
  return user.rama ? [user.rama] : [];
}

// Ramas que el usuario puede ver en cooperadora y campamento largo.
// Tesorería ve todas las ramas; Jefe / Equipo de Rama solo la suya.
export function ramasFinanzas(user) {
  if (!user) return [];
  if (user.roles.some((r) => ROLES_FINANZAS.includes(r))) return RAMAS.map((r) => r.id);
  if (esLiderDeRama(user) && user.rama) return [user.rama];
  return [];
}

// Agregar y editar datos de JP: Educador y Jefe/Equipo de su rama, Jefe de Grupo y Admin.
export function puedeEditarNomina(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (user.roles.some((r) => ROLES_GLOBALES.includes(r))) return true;
  return user.rama === rama && user.roles.some((r) => ROLES_GESTION_RAMA.includes(r));
}

// Fichas médicas y autorizaciones: Educador y Jefe/Equipo de su rama. Admin siempre.
export function puedeEditarFichas(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (user.roles.includes('admin')) return true;
  return user.rama === rama && user.roles.some((r) => ROLES_GESTION_RAMA.includes(r));
}

// Cargar pagos y editar montos de cooperadora / campamento largo.
export function puedeGestionarPagos(user) {
  if (!user || user.tipo === 'jp') return false;
  return user.roles.some((r) => ROLES_FINANZAS.includes(r));
}

// Crear campamentos, agregar JP y registrar pagos: Educador y Jefe/Equipo de su rama; Jefe de Grupo y Admin de cualquiera.
export function puedeGestionarCampamento(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (user.roles.some((r) => ROLES_GLOBALES.includes(r))) return true;
  return user.rama === rama && user.roles.some((r) => ROLES_GESTION_RAMA.includes(r));
}

// Historial de auditoría: Tesorería, Jefe de Grupo y Admin.
export function puedeVerAuditoria(user) {
  if (!user) return false;
  return user.roles.some((r) => ROLES_FINANZAS.includes(r));
}

// Crear y editar eventos: Jefe/Subjefe de Grupo y Admin en cualquier ámbito;
// Jefe/Equipo de Rama solo en su rama.
export function puedeCrearEvento(user, ambito) {
  if (!user || user.tipo === 'jp') return false;
  if (user.roles.some((r) => ROLES_GLOBALES.includes(r))) return true;
  return ambito === user.rama && esLiderDeRama(user);
}

// Cargar ventas de JP: Educador y Jefe/Equipo de la rama del JP; Jefe de Grupo y Admin de cualquiera.
export function puedeCargarVenta(user, rama) {
  if (!user || user.tipo === 'jp') return false;
  if (user.roles.some((r) => ROLES_GLOBALES.includes(r))) return true;
  return user.rama === rama && user.roles.some((r) => ROLES_GESTION_RAMA.includes(r));
}
