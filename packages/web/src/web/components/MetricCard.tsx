import { useEffect, useRef, useState } from 'react';

interface MetricCardProps {
  label: string;
  value: number | string;
  unit?: string;
  trend?: number; // % change
  color?: 'red' | 'cyan' | 'green' | 'amber' | 'purple';
  icon?: string;
  sublabel?: string;
  animate?: boolean;
  delay?: number;
}

function useCounter(target: number, duration: number = 1500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.round(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

const colorMap = {
  red: { text: '#EE0000', bg: 'rgba(238,0,0,0.08)', border: 'rgba(238,0,0,0.25)', glow: '0 0 20px rgba(238,0,0,0.2)' },
  cyan: { text: '#00D4FF', bg: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.25)', glow: '0 0 20px rgba(0,212,255,0.2)' },
  green: { text: '#00FF88', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.25)', glow: '0 0 20px rgba(0,255,136,0.2)' },
  amber: { text: '#FFB800', bg: 'rgba(255,184,0,0.08)', border: 'rgba(255,184,0,0.25)', glow: '0 0 20px rgba(255,184,0,0.2)' },
  purple: { text: '#9B59FF', bg: 'rgba(155,89,255,0.08)', border: 'rgba(155,89,255,0.25)', glow: '0 0 20px rgba(155,89,255,0.2)' },
};

export function MetricCard({ label, value, unit, trend, color = 'cyan', icon, sublabel, animate = true, delay = 0 }: MetricCardProps) {
  const c = colorMap[color];
  const numVal = typeof value === 'number' ? value : 0;
  const displayVal = typeof value === 'number' && animate ? useCounter(numVal) : value;

  return (
    <div
      className="rounded-lg p-4 flex flex-col gap-2 animate-slide-in-up"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        boxShadow: c.glow,
        animationDelay: `${delay}ms`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#8B9BB4] uppercase tracking-widest">{label}</span>
        {icon && <span className="text-base">{icon}</span>}
      </div>
      <div className="flex items-end gap-1">
        <span className="font-display font-bold text-3xl" style={{ color: c.text }}>
          {displayVal}
        </span>
        {unit && <span className="font-mono text-sm text-[#8B9BB4] mb-1">{unit}</span>}
      </div>
      <div className="flex items-center justify-between">
        {sublabel && <span className="text-[10px] font-mono text-[#4A5568]">{sublabel}</span>}
        {trend !== undefined && (
          <span className={`text-xs font-mono ${trend >= 0 ? 'text-[#00FF88]' : 'text-[#EE0000]'}`}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );
}
