import { createContext, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { usePagos } from './PagosContext.jsx';

const EventosContext = createContext(null);
const KEY_EVENTOS = 'grupo_scout_eventos';
const KEY_VENTAS = 'grupo_scout_ventas';

const EVENTOS_INICIALES = [
  {
    id: 'ev1', titulo: 'Venta de pizzas', descripcion: 'Pizzas caseras. Retiro en sede los sábados.',
    ambito: 'grupo', precio: 8000, meta: 300000, cierre: '2026-11-28', estado: 'abierto',
  },
  {
    id: 'ev2', titulo: 'Rifa solidaria', descripcion: 'Números con premios donados por la comunidad.',
    ambito: 'unidad', precio: 1000, meta: 100000, cierre: '2026-12-05', estado: 'abierto',
  },
];

function leer(clave, respaldo) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(valor) ? valor : respaldo;
  } catch {
    return respaldo;
  }
}

export function EventosProvider({ children }) {
  const { user } = useAuth();
  const { acreditarVentaJP, registrarEnAuditoria } = usePagos();
  const [eventos, setEventos] = useState(() => leer(KEY_EVENTOS, EVENTOS_INICIALES));
  const [ventas, setVentas] = useState(() => leer(KEY_VENTAS, []));

  const guardarEventos = (lista) => {
    setEventos(lista);
    localStorage.setItem(KEY_EVENTOS, JSON.stringify(lista));
  };

  const guardarVentas = (lista) => {
    setVentas(lista);
    localStorage.setItem(KEY_VENTAS, JSON.stringify(lista));
  };

  const crearEvento = (datos) => {
    const nuevo = {
      ...datos,
      id: `ev-${Date.now()}`,
      precio: Number(datos.precio),
      meta: Number(datos.meta),
      estado: 'abierto',
    };
    guardarEventos([nuevo, ...eventos]);
    registrarEnAuditoria({
      accion: 'Evento creado',
      entidad: 'Recaudación',
      rama: datos.ambito === 'grupo' ? null : datos.ambito,
      detalle: `${nuevo.titulo} · meta ${nuevo.meta}`,
    });
  };

  const editarEvento = (evento, cambios) => {
    const datos = { ...cambios, precio: Number(cambios.precio), meta: Number(cambios.meta) };
    guardarEventos(eventos.map((e) => (e.id === evento.id ? { ...e, ...datos } : e)));
    const cambioEstado = datos.estado !== evento.estado;
    registrarEnAuditoria({
      accion: cambioEstado
        ? datos.estado === 'cerrado' ? 'Evento cerrado' : 'Evento reabierto'
        : 'Evento modificado',
      entidad: 'Recaudación',
      rama: evento.ambito === 'grupo' ? null : evento.ambito,
      detalle: datos.titulo,
    });
  };

  // Registra la venta y aplica el destino elegido (caja común o saldo a favor).
  const registrarVenta = ({ evento, jp, cantidad, destino, deuda, campamentoId }) => {
    const importe = cantidad * evento.precio;
    const venta = {
      id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      eventoId: evento.id,
      jpId: jp.id,
      jpNombre: `${jp.nombre} ${jp.apellido}`,
      rama: jp.rama,
      cantidad,
      precioUnitario: evento.precio,
      importe,
      destino,
      deuda,
      campamentoId,
      fecha: new Date().toISOString(),
      cargadoPor: user?.nombre ?? '—',
    };
    guardarVentas([venta, ...ventas]);
    acreditarVentaJP({ jp, importe, destino, deuda, campamentoId, detalle: evento.titulo });
  };

  const value = useMemo(
    () => ({ eventos, ventas, crearEvento, editarEvento, registrarVenta }),
    [eventos, ventas]
  );

  return <EventosContext.Provider value={value}>{children}</EventosContext.Provider>;
}

export function useEventos() {
  const ctx = useContext(EventosContext);
  if (!ctx) throw new Error('useEventos debe usarse dentro de <EventosProvider>');
  return ctx;
}