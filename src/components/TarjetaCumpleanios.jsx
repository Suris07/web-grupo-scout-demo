import { Cake } from 'lucide-react';
import { JOVENES, RAMAS } from '../data/mockData.js';
import { cumpleaniosDeLaSemana, cumpleaniosDelMes, formatoFecha } from '../lib/fechas.js';
import { Card } from './ui.jsx';

const nombreRama = (id) => RAMAS.find((r) => r.id === id)?.nombre ?? id;

export default function TarjetaCumpleanios({ rama = null }) {
  const personas = rama ? JOVENES.filter((j) => j.rama === rama) : JOVENES;
  const semana = cumpleaniosDeLaSemana(personas);
  const mes = cumpleaniosDelMes(personas);

  return (
    <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white">
      <div className="mb-4 flex items-center gap-2">
        <Cake className="text-amber-500" />
        <h2 className="font-bold">Cumpleaños {rama ? `· ${nombreRama(rama)}` : 'del grupo'}</h2>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Lista titulo="Esta semana" items={semana} vacio="Nadie cumple años esta semana." />
        <Lista titulo="Este mes" items={mes} vacio="Nadie cumple años este mes." />
      </div>
    </Card>
  );
}

function Lista({ titulo, items, vacio }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{titulo}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-400">{vacio}</p>
      ) : (
        <ul className="space-y-2">
          {items.map(({ persona, fecha }) => (
            <li key={persona.id} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 shadow-sm">
              <div>
                <p className="font-medium">{persona.nombre} {persona.apellido}</p>
                <p className="text-xs text-slate-500">{nombreRama(persona.rama)}</p>
              </div>
              <span className="text-right text-sm font-semibold capitalize text-amber-600">{formatoFecha(fecha)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
