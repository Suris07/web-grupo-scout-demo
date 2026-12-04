export default function Switch({ checked, onChange, disabled = false, label = 'Alternar' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-emerald-300 ${
        checked ? 'bg-emerald-500' : 'bg-slate-300'
      } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export function TildeControl({ label, checked, onChange, disabled = false }) {
  return (
    <div className="flex items-center gap-2">
      <Switch checked={checked} onChange={onChange} disabled={disabled} label={label} />
      <span className={`text-xs font-semibold ${checked ? 'text-emerald-700' : 'text-rose-600'}`}>
        {checked ? 'Sí' : 'No'}
      </span>
    </div>
  );
}
