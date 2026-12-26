export default function Stepper({ label, hint, value, min, max, onChange }: { label: string; hint?: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="row flex items-center gap-3 py-3">
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-semibold">{label}</p>
        {hint && <p className="text-[13px] muted">{hint}</p>}
      </div>
      <button type="button" className="round" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <span className="num w-6 text-center font-semibold" aria-live="polite">{value}</span>
      <button type="button" className="round" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
