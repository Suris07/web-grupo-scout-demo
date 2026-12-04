export const CAMPO = {
  cooperadora: 'cooperadora',
  'campamento-largo': 'campamentoLargo',
};

export const NOMBRE_ENTIDAD = {
  cooperadora: 'Cooperadora',
  'campamento-largo': 'Campamento largo',
};

export const ENTIDAD_CAMPAMENTO = 'Campamento de rama';

export const ENTIDADES = ['Cooperadora', 'Campamento largo', ENTIDAD_CAMPAMENTO, 'Recaudación', 'Proyectos'];

export function metaDe(jp, tipo) {
  return tipo === 'cooperadora' ? jp.cooperadora.cuota : jp.campamentoLargo.meta;
}

export function pagadoDe(jp, tipo) {
  return tipo === 'cooperadora' ? jp.cooperadora.pagado : jp.campamentoLargo.pagado;
}

export function estaAlDia(meta, pagado) {
  return pagado >= meta;
}

export function fechaHora(iso) {
  return new Date(iso).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
}

export function fechaCorta(iso) {
  return new Date(iso + 'T00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });
}