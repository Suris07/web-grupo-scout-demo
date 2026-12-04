import { createContext, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { useNomina } from './NominaContext.jsx';
import { CAMPO, NOMBRE_ENTIDAD, ENTIDAD_CAMPAMENTO, metaDe, pagadoDe } from '../lib/pagos.js';
import { ROLES_NOMBRES } from '../lib/permisos.js';
import { pendienteDeuda } from '../lib/eventos.js';

const PagosContext = createContext(null);
const KEY_AUDITORIA = 'grupo_scout_auditoria';
const KEY_CAMPAMENTOS = 'grupo_scout_campamentos';

// pagos: { [idJP]: montoPagado }
const CAMPAMENTOS_INICIALES = [
  { id: 'c1', rama: 'manada', nombre: 'Campamento de otoño', fecha: '2026-10-10', costo: 40000, pagos: {} },
  { id: 'c2', rama: 'unidad', nombre: 'Campamento de invierno', fecha: '2026-07-18', costo: 55000, pagos: { jp2: 20000 } },
];

function leer(clave, respaldo) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(valor) ? valor : respaldo;
  } catch {
    return respaldo;
  }
}

export function PagosProvider({ children }) {
  const { user } = useAuth();
  const { jovenes, actualizarJP } = useNomina();
  const [auditoria, setAuditoria] = useState(() => leer(KEY_AUDITORIA, []));
  const [campamentos, setCampamentos] = useState(() => leer(KEY_CAMPAMENTOS, CAMPAMENTOS_INICIALES));

  // Todo cambio de dinero pasa por acá: guarda quién, cuándo y qué cambió.
  const registrarEnAuditoria = (entrada) => {
    const nueva = {
      id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fecha: new Date().toISOString(),
      usuario: user?.nombre ?? 'Desconocido',
      roles: (user?.roles ?? []).map((r) => ROLES_NOMBRES[r] ?? r),
      ...entrada,
    };
    setAuditoria((previa) => {
      const lista = [nueva, ...previa];
      localStorage.setItem(KEY_AUDITORIA, JSON.stringify(lista));
      return lista;
    });
  };

  const guardarCampamentos = (lista) => {
    setCampamentos(lista);
    localStorage.setItem(KEY_CAMPAMENTOS, JSON.stringify(lista));
  };

  const registrarPago = ({ jp, tipo, monto }) => {
    const campo = CAMPO[tipo];
    const anterior = pagadoDe(jp, tipo);
    const nuevo = anterior + monto;
    actualizarJP(jp.id, { [campo]: { ...jp[campo], pagado: nuevo } });
    registrarEnAuditoria({
      accion: 'Pago registrado',
      entidad: NOMBRE_ENTIDAD[tipo],
      jp: `${jp.nombre} ${jp.apellido}`,
      rama: jp.rama,
      monto,
      anterior,
      nuevo,
    });
  };

  const editarTotal = ({ jp, tipo, total }) => {
    const campo = CAMPO[tipo];
    const clave = tipo === 'cooperadora' ? 'cuota' : 'meta';
    const anterior = metaDe(jp, tipo);
    actualizarJP(jp.id, { [campo]: { ...jp[campo], [clave]: total } });
    registrarEnAuditoria({
      accion: 'Monto total modificado',
      entidad: NOMBRE_ENTIDAD[tipo],
      jp: `${jp.nombre} ${jp.apellido}`,
      rama: jp.rama,
      anterior,
      nuevo: total,
    });
  };

  const crearCampamento = (datos) => {
    const nuevo = { id: `c-${Date.now()}`, pagos: {}, ...datos, costo: Number(datos.costo) };
    guardarCampamentos([...campamentos, nuevo]);
    registrarEnAuditoria({
      accion: 'Campamento creado',
      entidad: ENTIDAD_CAMPAMENTO,
      rama: datos.rama,
      detalle: `${datos.nombre} · costo por JP ${nuevo.costo}`,
    });
  };

  const editarCostoCampamento = (campamento, costo) => {
    guardarCampamentos(campamentos.map((c) => (c.id === campamento.id ? { ...c, costo } : c)));
    registrarEnAuditoria({
      accion: 'Costo modificado',
      entidad: ENTIDAD_CAMPAMENTO,
      rama: campamento.rama,
      detalle: campamento.nombre,
      anterior: campamento.costo,
      nuevo: costo,
    });
  };

  const registrarPagoCampamento = ({ campamento, jp, monto }) => {
    const anterior = campamento.pagos[jp.id] ?? 0;
    const nuevo = anterior + monto;
    guardarCampamentos(
      campamentos.map((c) =>
        c.id === campamento.id ? { ...c, pagos: { ...c.pagos, [jp.id]: nuevo } } : c
      )
    );
    registrarEnAuditoria({
      accion: 'Pago registrado',
      entidad: ENTIDAD_CAMPAMENTO,
      jp: `${jp.nombre} ${jp.apellido}`,
      rama: jp.rama,
      detalle: campamento.nombre,
      monto,
      anterior,
      nuevo,
    });
  };

  // Aplica el destino de una venta de recaudación.
  // - caja: solo queda registrado (suma al evento y a la caja de la rama).
  // - saldo: se suma a saldoFavor y se descuenta automáticamente de la deuda elegida.
  const acreditarVentaJP = ({ jp, importe, destino, deuda, campamentoId, detalle }) => {
    const base = { jp: `${jp.nombre} ${jp.apellido}`, rama: jp.rama, detalle, entidad: 'Recaudación' };

    if (destino === 'caja') {
      registrarEnAuditoria({ ...base, accion: 'Venta a caja común', monto: importe });
      return;
    }

    const saldoAntes = jp.saldoFavor ?? 0;
    const saldoConVenta = saldoAntes + importe;
    registrarEnAuditoria({
      ...base,
      accion: 'Venta acreditada como saldo a favor',
      monto: importe,
      anterior: saldoAntes,
      nuevo: saldoConVenta,
    });

    let saldoFinal = saldoConVenta;
    const cambiosJP = {};

    if (deuda === 'campamento-rama') {
      const campamento = campamentos.find((c) => c.id === campamentoId);
      const aplicado = Math.min(saldoConVenta, pendienteDeuda(jp, deuda, campamento));
      if (campamento && aplicado > 0) {
        const antes = campamento.pagos[jp.id] ?? 0;
        guardarCampamentos(
          campamentos.map((c) =>
            c.id === campamento.id ? { ...c, pagos: { ...c.pagos, [jp.id]: antes + aplicado } } : c
          )
        );
        saldoFinal -= aplicado;
        registrarEnAuditoria({
          ...base,
          entidad: ENTIDAD_CAMPAMENTO,
          accion: 'Saldo aplicado a deuda',
          detalle: campamento.nombre,
          monto: aplicado,
          anterior: antes,
          nuevo: antes + aplicado,
        });
      }
    } else if (CAMPO[deuda]) {
      const campo = CAMPO[deuda];
      const antes = pagadoDe(jp, deuda);
      const aplicado = Math.min(saldoConVenta, pendienteDeuda(jp, deuda));
      if (aplicado > 0) {
        cambiosJP[campo] = { ...jp[campo], pagado: antes + aplicado };
        saldoFinal -= aplicado;
        registrarEnAuditoria({
          ...base,
          entidad: NOMBRE_ENTIDAD[deuda],
          accion: 'Saldo aplicado a deuda',
          monto: aplicado,
          anterior: antes,
          nuevo: antes + aplicado,
        });
      }
    }

    // Una sola actualización del JP: deuda descontada y saldo final.
    actualizarJP(jp.id, { ...cambiosJP, saldoFavor: saldoFinal });
  };

  const value = useMemo(
    () => ({
      auditoria,
      campamentos,
      jovenes,
      registrarEnAuditoria,
      registrarPago,
      editarTotal,
      crearCampamento,
      editarCostoCampamento,
      registrarPagoCampamento,
      acreditarVentaJP,
    }),
    [auditoria, campamentos, jovenes]
  );

  return <PagosContext.Provider value={value}>{children}</PagosContext.Provider>;
}

export function usePagos() {
  const ctx = useContext(PagosContext);
  if (!ctx) throw new Error('usePagos debe usarse dentro de <PagosProvider>');
  return ctx;
}