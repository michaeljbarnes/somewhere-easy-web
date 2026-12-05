export function Stars({ value, size = "text-base" }: { value: number; size?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className={`relative inline-block leading-none ${size}`} aria-label={`${value.toFixed(1)} out of 5`}>
      <span className="text-line">★★★★★</span>
      <span className="absolute inset-0 overflow-hidden whitespace-nowrap text-sun" style={{ width: `${pct}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

export function Dots({ value, max = 5, label }: { value: number; max?: number; label?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={label ?? `${value} of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i < Math.round(value) ? "bg-sea" : "bg-line"}`} />
      ))}
    </span>
  );
}
