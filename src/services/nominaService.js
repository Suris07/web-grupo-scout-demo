import { supabase } from '../lib/supabase.js';

// Fila de la base (snake_case) → formato de la app (camelCase).
export function desdeFila(f) {
  return {
    id: f.id,
    dni: f.dni,
    nombre: f.nombre,
    apellido: f.apellido,
    email: f.email ?? '',
    fechaNacimiento: f.fecha_nacimiento,
    rama: f.rama,
    fichaMedica: f.ficha_medica,
    autorizacionSalida: f.autorizacion_salida,
    cooperadora: { cuota: Number(f.cooperadora_cuota), pagado: Number(f.cooperadora_pagado) },
    campamentoLargo: { meta: Number(f.campamento_largo_meta), pagado: Number(f.campamento_largo_pagado) },
    saldoFavor: Number(f.saldo_favor),
  };
}

// Cambios de la app → columnas de la base. Solo incluye los campos que llegan.
export function aFila(cambios) {
  const fila = {};
  const simples = {
    dni: 'dni', nombre: 'nombre', apellido: 'apellido', email: 'email',
    fechaNacimiento: 'fecha_nacimiento', rama: 'rama', fichaMedica: 'ficha_medica',
    autorizacionSalida: 'autorizacion_salida', saldoFavor: 'saldo_favor',
  };
  for (const [clave, columna] of Object.entries(simples)) {
    if (clave in cambios) fila[columna] = cambios[clave];
  }
  if (cambios.cooperadora) {
    if ('cuota' in cambios.cooperadora) fila.cooperadora_cuota = cambios.cooperadora.cuota;
    if ('pagado' in cambios.cooperadora) fila.cooperadora_pagado = cambios.cooperadora.pagado;
  }
  if (cambios.campamentoLargo) {
    if ('meta' in cambios.campamentoLargo) fila.campamento_largo_meta = cambios.campamentoLargo.meta;
    if ('pagado' in cambios.campamentoLargo) fila.campamento_largo_pagado = cambios.campamentoLargo.pagado;
  }
  return fila;
}

export async function listarNomina() {
  const { data, error } = await supabase.from('usuarios_nomina').select('*').order('apellido');
  if (error) throw error;
  return data.map(desdeFila);
}

export async function crearJP(datos) {
  const { data, error } = await supabase.from('usuarios_nomina').insert(aFila(datos)).select().single();
  if (error) throw error;
  return desdeFila(data);
}

export async function actualizarJP(id, cambios) {
  const { data, error } = await supabase
    .from('usuarios_nomina')
    .update(aFila(cambios))
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return desdeFila(data);
}

export async function eliminarJP(id) {
  const { error } = await supabase.from('usuarios_nomina').delete().eq('id', id);
  if (error) throw error;
}
