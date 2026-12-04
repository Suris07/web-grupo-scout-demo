import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { JOVENES as JOVENES_MOCK } from '../data/mockData.js';
import { supabaseConfigurado } from '../lib/supabase.js';
import * as nominaService from '../services/nominaService.js';

const NominaContext = createContext(null);
const STORAGE_KEY = 'grupo_scout_nomina';

function leerLocal() {
  try {
    const guardada = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(guardada) ? guardada : JOVENES_MOCK;
  } catch {
    return JOVENES_MOCK;
  }
}

const avisarError = (e) => window.alert(`No se pudo guardar en la base: ${e.message}`);

export function NominaProvider({ children }) {
  const [jovenes, setJovenes] = useState(() => (supabaseConfigurado ? [] : leerLocal()));
  const [cargando, setCargando] = useState(supabaseConfigurado);

  useEffect(() => {
    if (!supabaseConfigurado) return;
    nominaService
      .listarNomina()
      .then(setJovenes)
      .catch((e) => console.error('Error al cargar la nómina:', e.message))
      .finally(() => setCargando(false));
  }, []);

  const guardarLocal = (lista) => {
    setJovenes(lista);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  };

  const agregarJP = async (datos) => {
    const base = {
      fichaMedica: false,
      autorizacionSalida: false,
      cooperadora: { cuota: 60000, pagado: 0 },
      campamentoLargo: { meta: 150000, pagado: 0 },
      saldoFavor: 0,
      ...datos,
    };
    if (!supabaseConfigurado) {
      return guardarLocal([...jovenes, { ...base, id: `jp-${Date.now()}` }]);
    }
    try {
      const creado = await nominaService.crearJP(base);
      setJovenes((lista) => [...lista, creado]);
    } catch (e) {
      avisarError(e);
    }
  };

  const actualizarJP = async (id, cambios) => {
    if (!supabaseConfigurado) {
      return guardarLocal(jovenes.map((j) => (j.id === id ? { ...j, ...cambios } : j)));
    }
    try {
      const actualizado = await nominaService.actualizarJP(id, cambios);
      setJovenes((lista) => lista.map((j) => (j.id === id ? actualizado : j)));
    } catch (e) {
      avisarError(e);
    }
  };

  const eliminarJP = async (id) => {
    if (!supabaseConfigurado) {
      return guardarLocal(jovenes.filter((j) => j.id !== id));
    }
    try {
      await nominaService.eliminarJP(id);
      setJovenes((lista) => lista.filter((j) => j.id !== id));
    } catch (e) {
      avisarError(e);
    }
  };

  const value = useMemo(
    () => ({ jovenes, cargando, agregarJP, actualizarJP, eliminarJP }),
    [jovenes, cargando]
  );

  return <NominaContext.Provider value={value}>{children}</NominaContext.Provider>;
}

export function useNomina() {
  const ctx = useContext(NominaContext);
  if (!ctx) throw new Error('useNomina debe usarse dentro de <NominaProvider>');
  return ctx;
}
