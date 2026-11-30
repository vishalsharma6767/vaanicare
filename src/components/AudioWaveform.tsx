interface AudioWaveformProps {
  active: boolean;
  levels?: number[];
  compact?: boolean;
}

export function AudioWaveform({ active, levels, compact = false }: AudioWaveformProps) {
  const bars = levels && levels.length > 0 ? levels : [0.35, 0.55, 0.75, 1, 0.7, 0.5, 0.35];

  return (
    <div
      className={`flex items-center justify-center ${compact ? 'gap-1 h-7' : 'gap-1.5 h-12'}`}
      aria-hidden="true"
    >
      {bars.map((lvl, idx) => {
        const heightPct = active ? Math.round(Math.max(22, Math.min(100, lvl * 100))) : 28;
        return (
          <span
            key={idx}
            style={{
              height: `${heightPct}%`,
              animationDelay: `${idx * 110}ms`,
            }}
            className={`${compact ? 'w-1' : 'w-1.5'} rounded-sm transition-all duration-150 ${
              active ? 'bg-teal-600 animate-wave-bar' : 'bg-teal-600/35'
            }`}
          />
        );
      })}
    </div>
  );
}
