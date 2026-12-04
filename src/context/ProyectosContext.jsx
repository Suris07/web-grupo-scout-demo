import { createContext, useContext, useMemo, useState } from 'react';
import { PROYECTOS as PROYECTOS_INICIALES } from '../data/mockData.js';
import { usePagos } from './PagosContext.jsx';

const ProyectosContext = createContext(null);
const KEY_PROYECTOS = 'grupo_scout_proyectos';

function leer() {
  try {
    const valor = JSON.parse(localStorage.getItem(KEY_PROYECTOS));
    return Array.isArray(valor) ? valor : PROYECTOS_INICIALES;
  } catch {
    return PROYECTOS_INICIALES;
  }
}

const ramaDe = (ambito) => (ambito === 'grupo' ? null : ambito);

export function ProyectosProvider({ children }) {
  const { registrarEnAuditoria } = usePagos();
  const [proyectos, setProyectos] = useState(leer);

  const guardar = (lista) => {
    setProyectos(lista);
    localStorage.setItem(KEY_PROYECTOS, JSON.stringify(lista));
  };

  const crearProyecto = (datos) => {
    const nuevo = {
      ...datos,
      id: `pr-${Date.now()}`,
      meta: Number(datos.meta),
      recaudado: 0,
      estado: datos.estado ?? 'activo',
    };
    guardar([nuevo, ...proyectos]);
    registrarEnAuditoria({
      accion: 'Proyecto creado',
      entidad: 'Proyectos',
      rama: ramaDe(nuevo.ambito),
      detalle: `${nuevo.titulo} · meta ${nuevo.meta}`,
    });
  };

  const editarProyecto = (proyecto, cambios) => {
    const datos = { ...cambios, meta: Number(cambios.meta) };
    guardar(proyectos.map((p) => (p.id === proyecto.id ? { ...p, ...datos } : p)));
    const accion =
      datos.estado !== proyecto.estado
        ? datos.estado === 'finalizado' ? 'Proyecto finalizado' : 'Proyecto reactivado'
        : 'Proyecto modificado';
    registrarEnAuditoria({
      accion,
      entidad: 'Proyectos',
      rama: ramaDe(datos.ambito),
      detalle: datos.titulo,
    });
  };

  // El avance es el monto recaudado total hasta hoy (no se suma), por eso queda el anterior y el nuevo.
  const actualizarAvance = (proyecto, nuevoMonto) => {
    guardar(proyectos.map((p) => (p.id === proyecto.id ? { ...p, recaudado: nuevoMonto } : p)));
    registrarEnAuditoria({
      accion: 'Avance de proyecto actualizado',
      entidad: 'Proyectos',
      rama: ramaDe(proyecto.ambito),
      detalle: proyecto.titulo,
      anterior: proyecto.recaudado,
      nuevo: nuevoMonto,
    });
  };

  const value = useMemo(
    () => ({ proyectos, crearProyecto, editarProyecto, actualizarAvance }),
    [proyectos, registrarEnAuditoria]
  );

  return <ProyectosContext.Provider value={value}>{children}</ProyectosContext.Provider>;
}

export function useProyectos() {
  const ctx = useContext(ProyectosContext);
  if (!ctx) throw new Error('useProyectos debe usarse dentro de <ProyectosProvider>');
  return ctx;
}
