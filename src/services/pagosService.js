import { supabase } from '../lib/supabase.js';

// tipo: 'cooperadora' | 'campamento-largo' (ids de la app).
// El registro en auditoría lo hace el trigger de la base.
export async function registrarPagoCuota({ jp, tipo, monto }) {
  const esCoop = tipo === 'cooperadora';
  const anterior = esCoop ? jp.cooperadora.pagado : jp.campamentoLargo.pagado;
  const nuevo = anterior + monto;

  const { error: errPago } = await supabase.from('pagos_cooperadora').insert({
    jp_id: jp.id,
    tipo: esCoop ? 'cooperadora' : 'campamento_largo',
    monto,
    anterior,
    nuevo,
  });
  if (errPago) throw errPago;

  const cambio = esCoop ? { cooperadora_pagado: nuevo } : { campamento_largo_pagado: nuevo };
  const { error } = await supabase.from('usuarios_nomina').update(cambio).eq('id', jp.id);
  if (error) throw error;
}

export async function registrarPagoCampamento({ campamento, jp, monto }) {
  const anterior = campamento.pagos[jp.id] ?? 0;
  const { error } = await supabase.from('pagos_campamentos').insert({
    campamento_id: campamento.id,
    jp_id: jp.id,
    monto,
    anterior,
    nuevo: anterior + monto,
  });
  if (error) throw error;
}

export async function listarAuditoria(limite = 500) {
  const { data, error } = await supabase
    .from('historial_auditoria')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limite);
  if (error) throw error;
  return data;
}
