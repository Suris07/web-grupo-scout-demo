// Datos de prueba. En la Etapa 2 estos arrays se reemplazan por consultas a Supabase.

export const GRUPO = {
  nombre: 'Grupo Scout Ejemplo N° 1',
  lema: 'Siempre Listos',
  fundado: 1985,
  mision:
    'Acompañamos a niñas, niños y jóvenes en su crecimiento integral a través del juego, la vida en la naturaleza y el servicio a la comunidad.',
  contacto: 'contacto@grupo-scout.org',
  sede: 'Sede: Calle Falsa 123',
};

export const RAMAS = [
  { id: 'manada', nombre: 'Manada', edades: '7 a 10 años', color: 'bg-amber-400' },
  { id: 'unidad', nombre: 'Unidad', edades: '11 a 14 años', color: 'bg-emerald-500' },
  { id: 'caminantes', nombre: 'Caminantes', edades: '15 a 17 años', color: 'bg-sky-500' },
  { id: 'rovers', nombre: 'Rovers', edades: '18 a 21 años', color: 'bg-rose-500' },
];

// Jóvenes Protagonistas (nómina). Se ingresa con el DNI.
export const JOVENES = [
  {
    id: 'jp1', dni: '45123456', nombre: 'Lucas', apellido: 'Pérez', email: 'familia.perez@gmail.com',
    fechaNacimiento: '2016-11-21', rama: 'manada', fichaMedica: true, autorizacionSalida: true,
    cooperadora: { cuota: 60000, pagado: 60000 },
    campamentoLargo: { meta: 150000, pagado: 80000 }, saldoFavor: 12000,
  },
  {
    id: 'jp2', dni: '46234567', nombre: 'Sofía', apellido: 'Gómez', email: 'gomez.familia@gmail.com',
    fechaNacimiento: '2013-03-08', rama: 'unidad', fichaMedica: false, autorizacionSalida: true,
    cooperadora: { cuota: 60000, pagado: 30000 },
    campamentoLargo: { meta: 150000, pagado: 150000 }, saldoFavor: 0,
  },
  {
    id: 'jp3', dni: '44345678', nombre: 'Mateo', apellido: 'Ruiz', email: 'ruiz.familia@gmail.com',
    fechaNacimiento: '2017-07-14', rama: 'manada', fichaMedica: true, autorizacionSalida: false,
    cooperadora: { cuota: 60000, pagado: 60000 },
    campamentoLargo: { meta: 150000, pagado: 20000 }, saldoFavor: 5000,
  },
  {
    id: 'jp4', dni: '40456789', nombre: 'Valentina', apellido: 'Díaz', email: 'diaz.familia@gmail.com',
    fechaNacimiento: '2009-11-24', rama: 'caminantes', fichaMedica: true, autorizacionSalida: true,
    cooperadora: { cuota: 60000, pagado: 0 },
    campamentoLargo: { meta: 150000, pagado: 50000 }, saldoFavor: 0,
  },
  {
    id: 'jp5', dni: '38567890', nombre: 'Tomás', apellido: 'López', email: 'lopez.familia@gmail.com',
    fechaNacimiento: '2006-12-02', rama: 'rovers', fichaMedica: true, autorizacionSalida: true,
    cooperadora: { cuota: 60000, pagado: 60000 },
    campamentoLargo: { meta: 150000, pagado: 150000 }, saldoFavor: 0,
  },
  {
    id: 'jp6', dni: '47678901', nombre: 'Camila', apellido: 'Torres', email: 'torres.familia@gmail.com',
    fechaNacimiento: '2014-11-02', rama: 'unidad', fichaMedica: true, autorizacionSalida: true,
    cooperadora: { cuota: 60000, pagado: 60000 },
    campamentoLargo: { meta: 150000, pagado: 0 }, saldoFavor: 2000,
  },
  {
    id: 'jp7', dni: '46789012', nombre: 'Joaquín', apellido: 'Silva', email: 'silva.familia@gmail.com',
    fechaNacimiento: '2010-11-28', rama: 'caminantes', fichaMedica: false, autorizacionSalida: true,
    cooperadora: { cuota: 60000, pagado: 60000 },
    campamentoLargo: { meta: 150000, pagado: 100000 }, saldoFavor: 0,
  },
];

// Staff: ingresan con correo y contraseña. Contraseña de prueba para todos: demo123
export const USUARIOS = [
  { id: 'u1', email: 'educador.manada@gmail.com', password: 'demo123', nombre: 'Ana Martínez', roles: ['educador'], rama: 'manada' },
  { id: 'u2', email: 'jefe.unidad@gmail.com', password: 'demo123', nombre: 'Carlos Ibarra', roles: ['jefe_rama'], rama: 'unidad' },
  { id: 'u3', email: 'tesorero@gmail.com', password: 'demo123', nombre: 'Laura Fernández', roles: ['educador', 'tesorero'], rama: 'caminantes' },
  { id: 'u4', email: 'jefe.grupo@gmail.com', password: 'demo123', nombre: 'Martín Ríos', roles: ['jefe_grupo'], rama: null },
  { id: 'u5', email: 'admin@gmail.com', password: 'demo123', nombre: 'Admin General', roles: ['admin'], rama: null },
  { id: 'u6', email: 'equipo.manada@gmail.com', password: 'demo123', nombre: 'Equipo Manada', roles: ['equipo_rama'], rama: 'manada' },
];

// Proyectos (en la zona pública no se muestran nombres de JP, solo objetivo y avance)
export const PROYECTOS = [
  { id: 'p1', titulo: 'Nuevo quincho del grupo', descripcion: 'Espacio cubierto para reuniones y actividades de todo el grupo.', meta: 500000, recaudado: 325000, ambito: 'grupo' },
  { id: 'p2', titulo: 'Equipamiento de Caminantes', descripcion: 'Carpas, mochilas y cocina de campaña para las salidas de travesía.', meta: 250000, recaudado: 90000, ambito: 'caminantes' },
  { id: 'p3', titulo: 'Juegos para la Manada', descripcion: 'Renovación de juegos y materiales lúdicos de la rama.', meta: 120000, recaudado: 120000, ambito: 'manada' },
];

// Eventos de recaudación abiertos
export const EVENTOS = [
  { id: 'e1', titulo: 'Venta de pizzas', descripcion: 'Pizzas caseras a $8.000. Retiro en sede los sábados.', precio: 8000, cierre: '2026-11-28', ambito: 'grupo' },
  { id: 'e2', titulo: 'Rifa solidaria', descripcion: 'Números a $1.000 con premios donados por la comunidad.', precio: 1000, cierre: '2026-12-05', ambito: 'unidad' },
];

// Accesos rápidos de prueba (se muestran en la pantalla de ingreso)
export const ACCESOS_RAPIDOS = [
  { etiqueta: 'Familia · Lucas Pérez', detalle: 'DNI 45123456', tipo: 'dni', valor: '45123456' },
  { etiqueta: 'Educadora · Manada', detalle: 'educador.manada@gmail.com', tipo: 'email', valor: 'educador.manada@gmail.com' },
  { etiqueta: 'Jefe de Rama · Unidad', detalle: 'jefe.unidad@gmail.com', tipo: 'email', valor: 'jefe.unidad@gmail.com' },
  { etiqueta: 'Equipo de Rama · Manada', detalle: 'equipo.manada@gmail.com', tipo: 'email', valor: 'equipo.manada@gmail.com' },
  { etiqueta: 'Educadora + Tesorera', detalle: 'tesorero@gmail.com', tipo: 'email', valor: 'tesorero@gmail.com' },
  { etiqueta: 'Jefe de Grupo', detalle: 'jefe.grupo@gmail.com', tipo: 'email', valor: 'jefe.grupo@gmail.com' },
  { etiqueta: 'Administrador', detalle: 'admin@gmail.com', tipo: 'email', valor: 'admin@gmail.com' },
];
