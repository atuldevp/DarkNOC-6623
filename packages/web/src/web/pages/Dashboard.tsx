import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { NetworkTopology } from '../components/NetworkTopology';
import { ranSites, siteStats, type RANSite } from '../data/ranSites';
import { UniversalDrilldown } from '../components/UniversalDrilldown';
import { SiteDetailSheet } from '../components/SiteDetailSheet';
import {
  dd_totalSites, dd_healthySites, dd_throughput, dd_activeUEs, dd_openIncidents,
  dd_networkTopology, dd_throughputChart, dd_siteStatus, dd_networkUptime,
} from '../data/drilldowns';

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

const COLORS: Record<string, { text: string; bg: string; border: string }> = {
  red:    { text: '#EE0000', bg: 'rgba(238,0,0,0.08)',    border: 'rgba(238,0,0,0.25)'    },
  cyan:   { text: '#00D4FF', bg: 'rgba(0,212,255,0.08)',  border: 'rgba(0,212,255,0.25)'  },
  green:  { text: '#00FF88', bg: 'rgba(0,255,136,0.08)',  border: 'rgba(0,255,136,0.25)'  },
  amber:  { text: '#FFB800', bg: 'rgba(255,184,0,0.08)',  border: 'rgba(255,184,0,0.25)'  },
  purple: { text: '#9B59FF', bg: 'rgba(155,89,255,0.08)', border: 'rgba(155,89,255,0.25)' },
};

const statusColor: Record<string, string> = {
  critical: '#EE0000', warning: '#FFB800', healthy: '#00FF88', degraded: '#00D4FF',
};

// Categorised site lists (computed once)
const criticalSites = ranSites.filter(s => s.status === 'critical');
const warningSites = ranSites.filter(s => s.status === 'warning');
const predictedSites = ranSites.filter(s => s.predictedFault).sort((a, b) => b.faultProbability - a.faultProbability);
const topPrioritySites = [...ranSites].sort((a, b) => b.alarmCount - a.alarmCount).slice(0, 10);

function KPICard({
  label, value, unit, sublabel, color = 'cyan', icon, trend, onClick, badge
}: {
  label: string; value: number | string; unit?: string; sublabel?: string;
  color?: keyof typeof COLORS; icon?: string; trend?: number; onClick?: () => void; badge?: string;
}) {
  const c = COLORS[color];
  const [hover, setHover] = useState(false);
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (typeof value !== 'number') return;
    let start = 0;
    const target = value;
    const step = Math.max(1, target / 60);
    const t = setInterval(() => {
      start += step;
      if (start >= target) { setDisplayed(target); clearInterval(t); }
      else setDisplayed(Math.round(start));
    }, 16);
    return () => clearInterval(t);
  }, [value]);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="rounded-lg p-4 flex flex-col gap-2 transition-all duration-200"
      style={{
        background: hover && onClick ? c.bg.replace('0.08', '0.14') : c.bg,
        border: `1px solid ${hover && onClick ? c.text + '55' : c.border}`,
        cursor: onClick ? 'pointer' : 'default',
        transform: hover && onClick ? 'translateY(-2px)' : 'none',
        boxShadow: hover && onClick ? `0 4px 20px ${c.bg}` : 'none',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#8B9BB4] uppercase tracking-widest">{label}</span>
        <div className="flex items-center gap-1.5">
          {icon && <span className="text-base">{icon}</span>}
          {onClick && <span className="text-[9px] font-mono" style={{ color: c.text, opacity: hover ? 1 : 0.4 }}>↗</span>}
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className="font-display font-bold text-3xl" style={{ color: c.text }}>
          {typeof value === 'number' ? displayed : value}
        </span>
        {unit && <span className="font-mono text-sm text-[#8B9BB4] mb-1">{unit}</span>}
      </div>
      {trend !== undefined && (
        <span className="text-[10px] font-mono" style={{ color: trend >= 0 ? '#00FF88' : '#EE0000' }}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% vs yesterday
        </span>
      )}
      {sublabel && <span className="text-[10px] font-mono text-[#4A5568]">{sublabel}</span>}
      {badge && (
        <span className="text-[9px] font-mono px-2 py-0.5 rounded self-start" style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
          {badge}
        </span>
      )}
    </div>
  );
}

function Panel({ children, onClick, accentColor = '#00D4FF', style, className = '' }: {
  children: React.ReactNode; onClick?: () => void; accentColor?: string;
  style?: React.CSSProperties; className?: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`rounded-lg overflow-hidden transition-all duration-200 ${className}`}
      style={{
        background: '#0D1117',
        border: `1px solid ${hover && onClick ? accentColor + '40' : '#1E2936'}`,
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: hover && onClick ? `0 0 20px ${accentColor}12` : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── Alarm List Modal ───────────────────────────────────────────────────────────

function AlarmListModal({
  title, color, sites, onClose, onSelectSite
}: {
  title: string; color: string; sites: RANSite[]; onClose: () => void; onSelectSite: (s: RANSite) => void;
}) {
  return (
    <>
      <div className="fixed inset-0 z-40" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-8 pointer-events-none">
        <div className="w-full max-w-2xl rounded-xl overflow-hidden pointer-events-auto"
          style={{ background: '#0D1117', border: `1px solid ${color}40`, boxShadow: `0 0 60px rgba(0,0,0,0.8)` }}>
          <div className="px-5 py-4 border-b border-[#1E2936] flex items-center justify-between" style={{ background: '#141A22' }}>
            <div>
              <h3 className="font-display font-bold text-base text-white">{title}</h3>
              <p className="text-[10px] font-mono text-[#4A5568]">{sites.length} sites · Click any row for full RCA &amp; remediation</p>
            </div>
            <button onClick={onClose} className="w-7 h-7 rounded flex items-center justify-center text-[#4A5568] hover:text-white hover:bg-[#1E2936] transition-all text-sm font-mono">✕</button>
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {sites.map(site => (
              <div
                key={site.id}
                className="flex items-center gap-4 px-5 py-3 cursor-pointer border-b border-[#1E2936] transition-all hover:bg-[rgba(255,255,255,0.03)]"
                onClick={() => { onClose(); onSelectSite(site); }}
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: statusColor[site.status], boxShadow: `0 0 6px ${statusColor[site.status]}` }} />
                <div className="flex-1 grid grid-cols-4 gap-3 text-xs font-mono">
                  <span className="text-[#00D4FF] font-bold">{site.id}</span>
                  <span className="text-[#8B9BB4]">{site.city}</span>
                  <span style={{ color: statusColor[site.status] }} className="uppercase font-bold">{site.status}</span>
                  <span className="text-[#4A5568]">{site.vendor} · {site.technology}</span>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-mono shrink-0">
                  <span style={{ color: site.prb > 85 ? '#EE0000' : '#FFB800' }}>PRB {site.prb}%</span>
                  <span style={{ color: site.faultProbability > 70 ? '#EE0000' : '#FFB800' }}>{site.faultProbability}% risk</span>
                  <span className="text-[#9B59FF]">{site.alarmCount} alarms</span>
                </div>
                <span className="text-[9px] font-mono text-[#4A5568] shrink-0">→ RCA</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ── Site Table ─────────────────────────────────────────────────────────────────

function SiteTable({ onSelectSite }: { onSelectSite: (s: RANSite) => void }) {
  return (
    <table className="w-full text-xs font-mono">
      <thead>
        <tr className="border-b border-[#1E2936]">
          {['Site ID', 'City', 'Status', 'Alarms', 'PRB %', 'Latency', 'Throughput', 'Fault Prob', 'Action'].map(h => (
            <th key={h} className="text-left py-2 px-3 text-[#4A5568] uppercase tracking-wider text-[9px]">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {topPrioritySites.map(site => (
          <tr
            key={site.id}
            className="border-b border-[#0D1117] cursor-pointer transition-colors"
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
            onMouseLeave={e => (e.currentTarget.style.background = '')}
            onClick={() => onSelectSite(site)}
          >
            <td className="py-2 px-3 text-[#00D4FF] font-bold">{site.id}</td>
            <td className="py-2 px-3 text-[#8B9BB4]">{site.city}</td>
            <td className="py-2 px-3">
              <span className="font-bold capitalize text-[10px] px-1.5 py-0.5 rounded" style={{ color: statusColor[site.status], background: `${statusColor[site.status]}15`, border: `1px solid ${statusColor[site.status]}30` }}>
                {site.status}
              </span>
            </td>
            <td className="py-2 px-3">
              <span className="font-bold" style={{ color: site.alarmCount > 5 ? '#EE0000' : site.alarmCount > 2 ? '#FFB800' : '#8B9BB4' }}>
                {site.alarmCount}
              </span>
            </td>
            <td className="py-2 px-3">
              <div className="flex items-center gap-2">
                <div className="w-12 bg-[#1E2936] rounded-full h-1.5">
                  <div className="h-1.5 rounded-full" style={{ width: `${site.prb}%`, background: site.prb > 80 ? '#EE0000' : site.prb > 65 ? '#FFB800' : '#00FF88' }} />
                </div>
                <span style={{ color: site.prb > 80 ? '#EE0000' : '#F0F4F8' }}>{site.prb}%</span>
              </div>
            </td>
            <td className="py-2 px-3" style={{ color: site.latency > 50 ? '#EE0000' : '#8B9BB4' }}>{site.latency}ms</td>
            <td className="py-2 px-3 text-[#00D4FF]">{site.throughput} Mbps</td>
            <td className="py-2 px-3">
              <span style={{ color: site.faultProbability > 60 ? '#EE0000' : site.faultProbability > 35 ? '#FFB800' : '#00FF88' }}>
                {site.faultProbability}%
              </span>
            </td>
            <td className="py-2 px-3 text-[#9B59FF] text-[10px]">View RCA →</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────────

type ModalType = 'critical' | 'warning' | 'predicted' | null;

function generateTimeSeriesData() {
  return Array.from({ length: 24 }, (_, i) => ({
    time: `${String(i).padStart(2, '0')}:00`,
    throughput: Math.round(350 + Math.sin(i / 3) * 180 + 40 + Math.random() * 30),
  }));
}

export function Dashboard() {
  const [tsData] = useState(() => generateTimeSeriesData());
  const [liveStats, setLiveStats] = useState({ throughput: siteStats.avgThroughput, activeUEs: 48234, incidents: 23 });
  const [drill, setDrill] = useState<any | null>(null);
  const [selectedSite, setSelectedSite] = useState<RANSite | null>(null);
  const [modal, setModal] = useState<ModalType>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveStats(prev => ({
        throughput: Math.round(prev.throughput + (Math.random() - 0.5) * 20),
        activeUEs: Math.round(prev.activeUEs + (Math.random() - 0.5) * 100),
        incidents: Math.max(0, prev.incidents + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0)),
      }));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const statusDist = [
    { name: 'Healthy', value: siteStats.healthy, fill: '#00FF88' },
    { name: 'Warning', value: siteStats.warning, fill: '#FFB800' },
    { name: 'Critical', value: siteStats.critical, fill: '#EE0000' },
    { name: 'Degraded', value: siteStats.degraded, fill: '#00D4FF' },
  ];

  function openSite(site: RANSite) {
    setModal(null);
    setSelectedSite(site);
  }

  const modalConfig: Record<Exclude<ModalType, null>, { title: string; color: string; sites: RANSite[] }> = {
    critical: { title: 'Critical Alarms — All Sites', color: '#EE0000', sites: criticalSites },
    warning: { title: 'Warning Sites — Needs Attention', color: '#FFB800', sites: warningSites },
    predicted: { title: 'AI Predicted Faults — Next 4 Hours', color: '#FFB800', sites: predictedSites },
  };

  return (
    <div className="space-y-6">
      {/* Generic drilldown for charts */}
      {drill && <UniversalDrilldown config={drill} onClose={() => setDrill(null)} />}

      {/* Site detail sheet */}
      <SiteDetailSheet site={selectedSite} onClose={() => setSelectedSite(null)} />

      {/* Alarm list modal */}
      {modal && (
        <AlarmListModal
          {...modalConfig[modal]}
          onClose={() => setModal(null)}
          onSelectSite={openSite}
        />
      )}

      {/* KPI Row 1 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Total RAN Sites" value={100} color="cyan" icon="📡" sublabel="Across 20 cities" onClick={() => setDrill(dd_totalSites)} />
        <KPICard label="Healthy Sites" value={siteStats.healthy} color="green" icon="✓" sublabel={`${siteStats.healthy}% operational`} onClick={() => setDrill(dd_healthySites)} />
        <KPICard
          label="Critical Alarms" value={siteStats.critical} color="red" icon="⚠"
          sublabel="Click → see all critical sites"
          badge="↗ drill to site list"
          onClick={() => setModal('critical')}
        />
        <KPICard
          label="AI Predicted Faults" value={siteStats.predictedFaults} color="amber" icon="⚡"
          sublabel="Next 2–4 hours"
          badge="↗ drill to site list"
          onClick={() => setModal('predicted')}
        />
      </div>

      {/* KPI Row 2 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Avg Throughput" value={liveStats.throughput} unit="Mbps" color="cyan" trend={3.2} onClick={() => setDrill(dd_throughput)} />
        <KPICard label="Active UEs" value={liveStats.activeUEs} color="purple" sublabel="All sectors" onClick={() => setDrill(dd_activeUEs)} />
        <KPICard label="Open Incidents" value={liveStats.incidents} color="amber" trend={-18.5} sublabel="vs. yesterday" onClick={() => setDrill(dd_openIncidents)} />
        <KPICard label="Network Uptime" value={siteStats.avgUptime} unit="%" color="green" sublabel="30-day avg" onClick={() => setDrill(dd_networkUptime)} />
      </div>

      {/* Warning Sites band */}
      <div
        className="rounded-lg px-4 py-3 flex items-center gap-4 cursor-pointer transition-all"
        style={{ background: 'rgba(255,184,0,0.04)', border: '1px solid rgba(255,184,0,0.15)' }}
        onClick={() => setModal('warning')}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,184,0,0.08)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,184,0,0.04)'}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-[#FFB800]" />
        <span className="text-xs font-mono text-[#FFB800] font-bold">{warningSites.length} Warning Sites</span>
        <span className="text-[10px] font-mono text-[#4A5568]">— elevated KPIs, monitoring active</span>
        <span className="text-[10px] font-mono text-[#FFB800] ml-auto">View all →</span>
      </div>

      {/* Topology */}
      <Panel onClick={() => setDrill(dd_networkTopology)} accentColor="#00D4FF">
        <div className="px-4 py-3 border-b border-[#1E2936] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-base text-white">RAN Network Topology</h3>
              <span className="text-[9px] font-mono text-[#00D4FF] opacity-60">↗ expand</span>
            </div>
            <p className="text-xs font-mono text-[#4A5568]">Live — 100 sites across India · Click nodes for site detail</p>
          </div>
          <div className="flex gap-3">
            {statusDist.map(s => (
              <div key={s.name} className="flex items-center gap-1.5 cursor-pointer" onClick={e => { e.stopPropagation(); if (s.name === 'Critical') setModal('critical'); else if (s.name === 'Warning') setModal('warning'); }}>
                <div className="w-2 h-2 rounded-full" style={{ background: s.fill }} />
                <span className="text-[10px] font-mono text-[#8B9BB4] hover:text-white transition-colors">{s.name}: {s.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="p-2" onClick={e => e.stopPropagation()}>
          <NetworkTopology height={380} />
        </div>
      </Panel>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel className="lg:col-span-2" onClick={() => setDrill(dd_throughputChart)} accentColor="#00D4FF">
          <div className="px-4 pt-4 pb-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-sm text-white">Network Throughput (24h)</h3>
              <span className="text-[9px] font-mono text-[#00D4FF] opacity-60">↗ drill down</span>
            </div>
            <p className="text-[10px] font-mono text-[#4A5568] mb-3">Aggregate across all 100 RAN sites — Mbps</p>
          </div>
          <div className="px-4 pb-4">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={tsData}>
                <defs>
                  <linearGradient id="tpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} interval={5} />
                <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                <Tooltip content={<CT />} />
                <Area type="monotone" dataKey="throughput" stroke="#00D4FF" strokeWidth={2} fill="url(#tpGrad)" name="Throughput (Mbps)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel accentColor="#00FF88">
          <div className="px-4 pt-4 pb-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-sm text-white">Site Status Distribution</h3>
              <span className="text-[9px] font-mono text-[#00FF88] opacity-60">↗ click bars</span>
            </div>
            <p className="text-[10px] font-mono text-[#4A5568] mb-3">Click a bar to see all sites in that state</p>
          </div>
          <div className="px-4 pb-4" onClick={e => e.stopPropagation()}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={statusDist} layout="vertical" margin={{ left: 0 }}>
                <XAxis type="number" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                <YAxis type="category" dataKey="name" stroke="#1E2936" tick={{ fill: '#8B9BB4', fontSize: 10, fontFamily: 'JetBrains Mono' }} width={60} />
                <Tooltip content={<CT />} />
                <Bar dataKey="value" name="Sites" radius={[0, 4, 4, 0]} style={{ cursor: 'pointer' }}
                  onClick={(data: any) => {
                    if (data.name === 'Critical') setModal('critical');
                    else if (data.name === 'Warning') setModal('warning');
                    else if (data.name === 'Degraded') setModal('warning');
                  }}>
                  {statusDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Top Priority Sites Table */}
      <Panel accentColor="#EE0000">
        <div className="px-4 py-3 border-b border-[#1E2936] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-base text-white">Top Priority Sites</h3>
              <span className="text-[9px] font-mono text-[#EE0000] opacity-60">↗ click any row → site detail + RCA</span>
            </div>
            <p className="text-[10px] font-mono text-[#4A5568]">Sorted by alarm count · Full KPIs, alarms and AI remediation in one click</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-[#EE0000] border border-[rgba(238,0,0,0.3)] px-2 py-1 rounded">LIVE FEED</span>
            <button
              onClick={() => setModal('critical')}
              className="text-[10px] font-mono px-3 py-1 rounded border border-[rgba(238,0,0,0.3)] text-[#EE0000] hover:bg-[rgba(238,0,0,0.1)] transition-colors"
            >
              All Critical →
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <SiteTable onSelectSite={openSite} />
        </div>
      </Panel>
    </div>
  );
}
