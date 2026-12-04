import { createContext, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const CalendarioContext = createContext(null);
const KEY_ACTIVIDADES = 'grupo_scout_actividades';

const ACTIVIDADES_INICIALES = [
  { id: 'a1', titulo: 'Reunión de Grupo', fecha: '2026-11-27', hora: '19:00', horaFin: '21:00', lugar: 'Sede', descripcion: 'Reunión general de educadores y jefes.', ambito: 'grupo' },
  { id: 'a2', titulo: 'Salida al río', fecha: '2026-11-29', hora: '09:00', horaFin: '18:00', lugar: 'Costanera', descripcion: 'Jornada de juegos y caminata.', ambito: 'manada' },
  { id: 'a3', titulo: 'Taller de nudos', fecha: '2026-12-04', hora: '18:30', horaFin: '', lugar: 'Sede, salón 2', descripcion: 'Práctica de nudos básicos.', ambito: 'unidad' },
  { id: 'a4', titulo: 'Entrenamiento de travesía', fecha: '2026-12-12', hora: '08:00', horaFin: '13:00', lugar: 'Cerro cercano', descripcion: 'Mapas y orientación.', ambito: 'caminantes' },
];

function leer() {
  try {
    const valor = JSON.parse(localStorage.getItem(KEY_ACTIVIDADES));
    return Array.isArray(valor) ? valor : ACTIVIDADES_INICIALES;
  } catch {
    return ACTIVIDADES_INICIALES;
  }
}

export function CalendarioProvider({ children }) {
  const { user } = useAuth();
  const [actividades, setActividades] = useState(leer);

  const guardar = (lista) => {
    setActividades(lista);
    localStorage.setItem(KEY_ACTIVIDADES, JSON.stringify(lista));
  };

  const crearActividad = (datos) => {
    const nueva = {
      ...datos,
      id: `act-${Date.now()}`,
      horaFin: datos.horaFin ?? '',
      creadoPor: user?.nombre ?? '—',
    };
    guardar([...actividades, nueva]);
  };

  const editarActividad = (actividad, cambios) => {
    guardar(actividades.map((a) => (a.id === actividad.id ? { ...a, ...cambios, horaFin: cambios.horaFin ?? '' } : a)));
  };

  const eliminarActividad = (actividad) => {
    guardar(actividades.filter((a) => a.id !== actividad.id));
  };

  const value = useMemo(
    () => ({ actividades, crearActividad, editarActividad, eliminarActividad }),
    [actividades]
  );

  return <CalendarioContext.Provider value={value}>{children}</CalendarioContext.Provider>;
}

export function useCalendario() {
  const ctx = useContext(CalendarioContext);
  if (!ctx) throw new Error('useCalendario debe usarse dentro de <CalendarioProvider>');
  return ctx;
}
