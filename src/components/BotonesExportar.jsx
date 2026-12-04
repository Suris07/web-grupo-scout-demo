import { FileSpreadsheet, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { RAMAS } from '../data/mockData.js';
import { exportarExcel, exportarPDF, nombreConFecha } from '../lib/exportar.js';

const claseBase =
  'inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50';

// Solo los dos botones (sin contenedor). Cada pantalla los ubica junto a su acción principal.
// `ramas`: ids de las ramas que el usuario ve en esa pantalla. Los JP nunca exportan.
export default function BotonesExportar({
  archivo,
  titulo,
  filtro = 'Todas las ramas',
  ramas: ramasPermitidas = [],
  encabezados,
  filas,
}) {
  const { user } = useAuth();
  const ramas = user?.tipo === 'jp' ? [] : ramasPermitidas;

  const alcance =
    ramas.length === 0
      ? '—'
      : ramas.length === RAMAS.length
        ? 'Grupo completo'
        : ramas.map((id) => RAMAS.find((r) => r.id === id)?.nombre ?? id).join(', ');

  const datos = {
    nombreArchivo: nombreConFecha(archivo),
    titulo,
    subtitulo: `Alcance: ${alcance} · Filtro: ${filtro} · Exportado por ${user?.nombre ?? '—'} el ${new Date().toLocaleString('es-AR')}`,
    encabezados,
    filas,
  };

  const deshabilitado = filas.length === 0 || ramas.length === 0;

  return (
    <>
      <button
        type="button"
        disabled={deshabilitado}
        onClick={() => exportarExcel(datos)}
        className={`${claseBase} border border-emerald-600 text-emerald-700 hover:bg-emerald-50`}
      >
        <FileSpreadsheet size={16} /> Exportar a Excel (.xlsx)
      </button>
      <button
        type="button"
        disabled={deshabilitado}
        onClick={() => exportarPDF(datos)}
        className={`${claseBase} bg-slate-800 text-white hover:bg-slate-900`}
      >
        <FileText size={16} /> Exportar a PDF
      </button>
    </>
  );
}
