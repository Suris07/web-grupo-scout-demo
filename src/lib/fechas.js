export function diaMes(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return { m, d };
}

// Cumpleaños de los próximos `dias` días (incluye hoy). Maneja el cruce de año.
export function cumpleaniosDeLaSemana(personas, hoy = new Date(), dias = 7) {
  const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const limite = new Date(base);
  limite.setDate(base.getDate() + dias - 1);

  return personas
    .map((persona) => {
      const { m, d } = diaMes(persona.fechaNacimiento);
      const candidatos = [base.getFullYear(), base.getFullYear() + 1].map((a) => new Date(a, m - 1, d));
      const fecha = candidatos.find((f) => f >= base && f <= limite);
      return fecha ? { persona, fecha } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.fecha - b.fecha);
}

// Cumpleaños de todo el mes actual.
export function cumpleaniosDelMes(personas, hoy = new Date()) {
  return personas
    .filter((p) => diaMes(p.fechaNacimiento).m === hoy.getMonth() + 1)
    .map((persona) => {
      const { m, d } = diaMes(persona.fechaNacimiento);
      return { persona, fecha: new Date(hoy.getFullYear(), m - 1, d) };
    })
    .sort((a, b) => a.fecha - b.fecha);
}

export function formatoFecha(fecha) {
  return fecha.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
}
