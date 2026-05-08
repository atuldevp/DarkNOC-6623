import { useState, useEffect } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  ReferenceLine, Cell
} from 'recharts';

const CT = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#141A22', border: '1px solid #1E2936', borderRadius: 6, padding: '8px 12px' }}>
      <p className="text-[#8B9BB4] text-xs font-mono mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-xs font-mono" style={{ color: p.color || '#F0F4F8' }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

// ── color helpers ──────────────────────────────────────────────────────────────
const COLORS: Record<string, { text: string; bg: string; border: string; glow: string }> = {
  red:    { text: '#EE0000', bg: 'rgba(238,0,0,0.08)',    border: 'rgba(238,0,0,0.25)',    glow: '0 0 20px rgba(238,0,0,0.15)' },
  cyan:   { text: '#00D4FF', bg: 'rgba(0,212,255,0.08)',  border: 'rgba(0,212,255,0.25)',  glow: '0 0 20px rgba(0,212,255,0.15)' },
  green:  { text: '#00FF88', bg: 'rgba(0,255,136,0.08)',  border: 'rgba(0,255,136,0.25)',  glow: '0 0 20px rgba(0,255,136,0.15)' },
  amber:  { text: '#FFB800', bg: 'rgba(255,184,0,0.08)',  border: 'rgba(255,184,0,0.25)',  glow: '0 0 20px rgba(255,184,0,0.15)' },
  purple: { text: '#9B59FF', bg: 'rgba(155,89,255,0.08)', border: 'rgba(155,89,255,0.25)', glow: '0 0 20px rgba(155,89,255,0.15)' },
};

function useCounter(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const t = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(t); }
      else setCount(Math.round(start));
    }, 16);
    return () => clearInterval(t);
  }, [target]);
  return count;
}

// ── Modal wrapper ──────────────────────────────────────────────────────────────
export function DrillModal({ title, subtitle, color, onClose, children }: {
  title: string; subtitle: string; color: string;
  onClose: () => void; children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(8,11,15,0.88)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl"
        style={{ background: '#0D1117', border: `1px solid ${color}40`, boxShadow: `0 0 60px ${color}18` }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2936] sticky top-0 z-10"
          style={{ background: '#0D1117' }}>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
              <h2 className="font-display font-bold text-xl text-white">{title}</h2>
            </div>
            <p className="text-[10px] font-mono text-[#4A5568] mt-0.5">{subtitle}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded flex items-center justify-center text-[#4A5568] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-colors font-mono">✕</button>
        </div>
        <div className="p-6 space-y-5">{children}</div>
      </div>
    </div>
  );
}

// ── AI Insight Box ────────────────────────────────────────────────────────────
export function AIInsight({ text }: { text: string }) {
  return (
    <div className="rounded-lg p-4" style={{ background: 'rgba(155,89,255,0.05)', border: '1px solid rgba(155,89,255,0.2)' }}>
      <div className="flex items-start gap-3">
        <span className="text-lg shrink-0">🤖</span>
        <div>
          <div className="text-[10px] font-mono text-[#9B59FF] font-bold mb-1">◈ AI INSIGHT — llama-3.3-70B on Red Hat Inference Server</div>
          <p className="text-xs font-mono text-[#8B9BB4] leading-relaxed">{text}</p>
        </div>
      </div>
    </div>
  );
}

// ── Breakdown Grid ─────────────────────────────────────────────────────────────
export function BreakdownGrid({ items, color }: { items: { label: string; value: string; delta: string; sub?: string }[]; color: string }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((b, i) => (
        <div key={i} className="p-3 rounded" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
          <div className="text-[10px] font-mono text-[#4A5568] mb-1">{b.label}</div>
          <div className="font-display font-bold text-lg" style={{ color }}>{b.value}</div>
          <div className="text-[10px] font-mono text-[#00FF88] mt-0.5">{b.delta}</div>
          {b.sub && <div className="text-[9px] font-mono text-[#4A5568] mt-0.5">{b.sub}</div>}
        </div>
      ))}
    </div>
  );
}

// ── Clickable Metric Card ──────────────────────────────────────────────────────
interface ClickableMetricProps {
  label: string;
  value: number | string;
  unit?: string;
  trend?: number;
  color?: keyof typeof COLORS;
  icon?: string;
  sublabel?: string;
  delay?: number;
  onClick?: () => void;
  pulse?: boolean;
}

export function ClickableMetric({
  label, value, unit, trend, color = 'cyan', icon, sublabel, delay = 0, onClick, pulse
}: ClickableMetricProps) {
  const c = COLORS[color];
  const numVal = typeof value === 'number' ? value : 0;
  const displayed = typeof value === 'number' ? useCounter(numVal) : value;
  const [hover, setHover] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="rounded-lg p-4 flex flex-col gap-2 animate-slide-in-up transition-all duration-200"
      style={{
        background: hover && onClick ? `${c.bg.replace('0.08', '0.14')}` : c.bg,
        border: `1px solid ${hover && onClick ? c.text + '60' : c.border}`,
        boxShadow: hover && onClick ? `${c.glow}, inset 0 0 20px ${c.bg}` : c.glow,
        cursor: onClick ? 'pointer' : 'default',
        animationDelay: `${delay}ms`,
        transform: hover && onClick ? 'translateY(-1px)' : 'none',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#8B9BB4] uppercase tracking-widest">{label}</span>
        <div className="flex items-center gap-1.5">
          {pulse && <div className="w-1.5 h-1.5 rounded-full" style={{ background: c.text, boxShadow: `0 0 4px ${c.text}`, animation: 'pulse-dot 1.5s infinite' }} />}
          {icon && <span className="text-base">{icon}</span>}
          {onClick && <span className="text-[9px] font-mono opacity-60" style={{ color: c.text }}>↗</span>}
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className="font-display font-bold text-3xl" style={{ color: c.text }}>{displayed}</span>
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
      {onClick && (
        <div className="text-[9px] font-mono mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: c.text }}>
          Click to drill down →
        </div>
      )}
    </div>
  );
}

// ── Re-export chart helpers for page files ────────────────────────────────────
export { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell, CT };
