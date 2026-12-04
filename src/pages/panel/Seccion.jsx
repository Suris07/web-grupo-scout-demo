import { useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Card } from '../../components/ui.jsx';
import { ResumenJP } from './Bienvenida.jsx';
import Nomina from './Nomina.jsx';
import Cooperadora from './Cooperadora.jsx';
import Campamentos from './Campamentos.jsx';
import Auditoria from './Auditoria.jsx';
import { esSoloLectura, puedeVer, SECCIONES } from '../../lib/permisos.js';
import Recaudacion from './Recaudacion.jsx';
import Proyectos from './Proyectos.jsx';
import Calendario from './Calendario.jsx';



const DESCRIPCIONES = {
  reportes: 'Exportación de listados de pagos, cooperadora y nóminas a Excel (.xlsx/.csv) o PDF.',
  usuarios: 'Alta y baja de usuarios y asignación de múltiples roles.',
  configuracion: 'Configuración general de la plataforma.',
};

export default function Seccion() {
  const { seccion } = useParams();
  const { user } = useAuth();
  const info = SECCIONES.find((s) => s.id === seccion);

  if (!info) return <Card>Sección no encontrada.</Card>;

  if (!puedeVer(user, seccion)) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <Lock className="mx-auto mb-3 text-slate-400" size={40} />
        <h1 className="text-xl font-bold">Sin acceso</h1>
        <p className="mt-2 text-sm text-slate-500">Tu rol no tiene permiso para ver esta sección.</p>
      </Card>
    );
  }

  if (seccion === 'mi-cuenta') return <ResumenJP />;
  if (seccion === 'nomina') return <Nomina />;
  if (seccion === 'cooperadora') return <Cooperadora tipo="cooperadora" />;
  if (seccion === 'campamento-largo') return <Cooperadora tipo="campamento-largo" />;
  if (seccion === 'campamentos') return <Campamentos />;
  if (seccion === 'auditoria') return <Auditoria />;
  if (seccion === 'recaudacion') return <Recaudacion />;
  if (seccion === 'proyectos') return <Proyectos />;
  if (seccion === 'calendario') return <Calendario />;

  const Icono = info.icono;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Icono size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold">{info.nombre}</h1>
          {esSoloLectura(user, seccion) && (
            <span className="mt-1 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Solo lectura</span>
          )}
        </div>
      </div>

      <Card>
        <p className="text-sm text-slate-600">{DESCRIPCIONES[seccion]}</p>
        <p className="mt-3 text-xs text-slate-400">Módulo preparado en la estructura. Se completa en una etapa posterior.</p>
      </Card>
    </div>
  );
}