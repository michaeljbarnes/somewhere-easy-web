export function Gauge({
  value,
  size = "lg",
  label,
}: {
  value: number;
  size?: "sm" | "lg";
  label: string;
}) {
  const t = Math.min(1, Math.max(0, (value - 1) / 4));
  const cx = 60;
  const cy = 62;
  const r = 44;
  const angle = Math.PI * (1 - t);
  const nx = cx + (r - 8) * Math.cos(angle);
  const ny = cy - (r - 8) * Math.sin(angle);
  const endX = cx + r * Math.cos(angle);
  const endY = cy - r * Math.sin(angle);
  const large = t > 0.5 ? 1 : 0;
  const tone = value >= 4 ? "text-sea" : value >= 3 ? "text-sun" : "text-alert";
  const width = size === "sm" ? 76 : 196;

  return (
    <svg
      viewBox="0 0 120 78"
      width={width}
      role="img"
      aria-label={label}
      className={`max-w-full ${tone}`}
    >
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="6" strokeLinecap="round" />
      {t > 0.02 && (
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 ${large} 1 ${endX} ${endY}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="3" fill="currentColor" />
      {size === "lg" && (
        <text x={cx} y="28" textAnchor="middle" fill="currentColor" fontSize="16" fontFamily="inherit">
          {value.toFixed(1)}
        </text>
      )}
    </svg>
  );
}

export function Meter({ value, label }: { value: number; label: string }) {
  const width = `${Math.max(8, Math.min(100, (value / 5) * 100))}%`;
  const tone = value >= 4 ? "bg-sea" : value >= 3 ? "bg-sun" : "bg-alert";
  return (
    <span className="block" aria-hidden>
      <span className="block h-1 w-full max-w-28 rounded-full bg-line">
        <span className={`block h-full rounded-full ${tone}`} style={{ width }} />
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
