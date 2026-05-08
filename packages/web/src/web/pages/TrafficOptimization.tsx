import { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell } from 'recharts';
import { UniversalDrilldown } from '../components/UniversalDrilldown';
import { SiteDetailSheet } from '../components/SiteDetailSheet';
import { ranSites, type RANSite } from '../data/ranSites';
import {
  dd_networkUtilization, dd_forecastAccuracy, dd_capacityHeadroom,
  dd_trafficVsCapacity, dd_capacityForecast,
} from '../data/drilldowns';

const CT = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#141A22', border: '1px solid #1E2936', borderRadius: 6, padding: '8px 12px' }}>
      <p className="text-[#8B9BB4] text-xs font-mono mb-1">{label}</p>
      {payload.map((p: any, i: number) => (<p key={i} className="text-xs font-mono" style={{ color: p.color || '#F0F4F8' }}>{p.name}: {p.value}</p>))}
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

function KPICard({ label, value, sub, color = 'cyan', onClick }: any) {
  const c = COLORS[color];
  const [hover, setHover] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="rounded-lg p-4 transition-all duration-200"
      style={{ background: c.bg, border: `1px solid ${hover && onClick ? c.text + '55' : c.border}`, cursor: onClick ? 'pointer' : 'default', transform: hover && onClick ? 'translateY(-2px)' : 'none' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] font-mono text-[#4A5568] uppercase">{label}</div>
        {onClick && <span className="text-[9px] font-mono" style={{ color: c.text, opacity: hover ? 1 : 0.5 }}>↗</span>}
      </div>
      <div className="font-display font-bold text-2xl mb-1" style={{ color: c.text }}>{value}</div>
      <div className="text-[10px] font-mono text-[#8B9BB4]">{sub}</div>
    </div>
  );
}

function Panel({ children, onClick, accentColor = '#00D4FF', className = '' }: {
  children: React.ReactNode; onClick?: () => void; accentColor?: string; className?: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className={`rounded-lg p-4 transition-all duration-200 ${className}`}
      style={{
        background: '#0D1117', border: `1px solid ${hover && onClick ? accentColor + '40' : '#1E2936'}`,
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: hover && onClick ? `0 0 20px ${accentColor}12` : 'none',
      }}>
      {children}
    </div>
  );
}

const dd_autoOptimizations = {
  title: 'AI Auto-Optimizations — Today',
  subtitle: 'Autonomous network optimizations executed by agentic AI',
  color: '#00D4FF',
  insight: '31 optimizations executed today with zero human intervention. The agentic AI maintains a decision log with full rollback capability — 4 pending review actions require L2 approval due to high-risk configuration changes on enterprise SLA sites.',
  breakdown: [
    { label: 'Load Balancing', value: '12 actions', delta: 'PRB avg -18%', sub: '14 sites affected' },
    { label: 'DSS Activation', value: '8 actions', delta: '5G capacity +22%', sub: '3.5GHz band' },
    { label: 'Carrier Aggregation', value: '6 actions', delta: 'Peak DL +40%', sub: 'CA2 + CA3' },
    { label: 'Pending Approval', value: '4 actions', delta: 'L2 review needed', sub: 'High-risk changes' },
  ],
  chartData: Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],
    auto: [18, 22, 28, 25, 31, 19, 14][i],
    pending: [2, 3, 4, 3, 4, 2, 1][i],
  })),
  chartType: 'bar' as const,
  chartKey: 'auto',
  chartLabel: 'day',
};

function generateTrafficData() {
  return Array.from({ length: 30 }, (_, i) => ({
    day: `Day ${i + 1}`,
    actual: Math.round(350 + Math.sin(i / 4) * 100 + i * 8 + Math.random() * 40),
    predicted: Math.round(355 + Math.sin(i / 4) * 100 + i * 8),
    optimized: Math.round(320 + Math.sin(i / 4) * 80 + i * 7),
  }));
}

function generateForecastData() {
  return Array.from({ length: 12 }, (_, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    current: i < 4 ? Math.round(420 + i * 25) : null,
    forecast: Math.round(420 + i * 30 + Math.sin(i / 2) * 20),
    capacity: 900,
  }));
}

const cityTraffic = [
  { city: 'Mumbai', current: 87, trend: '+12%', action: 'Expand macro layer' },
  { city: 'Delhi', current: 78, trend: '+8%', action: 'Deploy 5G carriers' },
  { city: 'Bangalore', current: 72, trend: '+15%', action: 'Add small cells' },
  { city: 'Hyderabad', current: 65, trend: '+9%', action: 'Optimize parameters' },
  { city: 'Chennai', current: 61, trend: '+6%', action: 'Load balance' },
  { city: 'Kolkata', current: 58, trend: '+4%', action: 'Monitor' },
  { city: 'Pune', current: 69, trend: '+11%', action: 'Capacity upgrade Q3' },
  { city: 'Ahmedabad', current: 55, trend: '+3%', action: 'Stable' },
];

const optimizationActions = [
  { id: 'OPT-001', type: 'Load Balancing', sites: 14, status: 'applied', impact: 'PRB reduced 22%', time: '08:30', auto: true },
  { id: 'OPT-002', type: 'Dynamic Spectrum Sharing', sites: 8, status: 'applied', impact: '5G capacity +18%', time: '07:45', auto: true },
  { id: 'OPT-003', type: 'Cell Breathing Adjustment', sites: 6, status: 'applied', impact: 'Coverage +12%', time: '07:10', auto: true },
  { id: 'OPT-004', type: 'QoS Policy Update', sites: 22, status: 'pending', impact: 'Latency -15%', time: '09:00 est.', auto: false },
  { id: 'OPT-005', type: 'Antenna Tilt Optimization', sites: 5, status: 'in_review', impact: 'SINR +3dB', time: 'Manual approval', auto: false },
  { id: 'OPT-006', type: 'Carrier Aggregation Enable', sites: 11, status: 'applied', impact: 'Peak DL +40%', time: '06:20', auto: true },
];
const statusC: Record<string, string> = { applied: '#00FF88', pending: '#FFB800', in_review: '#00D4FF' };

export function TrafficOptimization() {
  const [trafficData] = useState(generateTrafficData);
  const [forecastData] = useState(generateForecastData);
  const [liveUtil] = useState(74);
  const [drill, setDrill] = useState<any>(null);
  const [selectedSite, setSelectedSite] = useState<RANSite | null>(null);
  const [cityModal, setCityModal] = useState<string | null>(null);

  const citySites = cityModal ? ranSites.filter(s => s.city === cityModal) : [];

  return (
    <div className="space-y-6">
      {drill && <UniversalDrilldown config={drill} onClose={() => setDrill(null)} />}
      <SiteDetailSheet site={selectedSite} onClose={() => setSelectedSite(null)} />

      {/* City Sites Modal */}
      {cityModal && (
        <>
          <div className="fixed inset-0 z-40" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setCityModal(null)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-8 pointer-events-none">
            <div className="w-full max-w-2xl rounded-xl overflow-hidden pointer-events-auto" style={{ background: '#0D1117', border: '1px solid rgba(255,184,0,0.3)', boxShadow: '0 0 60px rgba(0,0,0,0.8)' }}>
              <div className="px-5 py-3 border-b border-[#1E2936] flex items-center justify-between" style={{ background: '#141A22' }}>
                <div>
                  <h3 className="font-display font-bold text-base text-white">{cityModal} — All Sites</h3>
                  <p className="text-[10px] font-mono text-[#4A5568]">{citySites.length} sites · Click for site detail &amp; RCA</p>
                </div>
                <button onClick={() => setCityModal(null)} className="w-7 h-7 rounded flex items-center justify-center text-[#4A5568] hover:text-white hover:bg-[#1E2936] text-sm font-mono">✕</button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#1E2936]">
                {citySites.map(site => (
                  <div key={site.id} className="flex items-center gap-4 px-5 py-3 cursor-pointer transition-all hover:bg-[rgba(255,255,255,0.03)]"
                    onClick={() => { setCityModal(null); setSelectedSite(site); }}>
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: { critical: '#EE0000', warning: '#FFB800', healthy: '#00FF88', degraded: '#00D4FF' }[site.status] }} />
                    <div className="flex-1 grid grid-cols-3 gap-3 text-xs font-mono">
                      <span className="text-[#00D4FF] font-bold">{site.id}</span>
                      <span style={{ color: { critical: '#EE0000', warning: '#FFB800', healthy: '#00FF88', degraded: '#00D4FF' }[site.status] }} className="capitalize font-bold">{site.status}</span>
                      <span className="text-[#4A5568]">{site.vendor} · {site.technology}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-mono">
                      <span style={{ color: site.prb > 80 ? '#EE0000' : '#FFB800' }}>PRB {site.prb}%</span>
                      <span className="text-[#00D4FF]">{site.throughput} Mbps</span>
                    </div>
                    <span className="text-[9px] font-mono text-[#9B59FF]">→ RCA</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Network Utilization" value={`${liveUtil}%`} sub="Live aggregate" color={liveUtil > 85 ? 'red' : liveUtil > 70 ? 'amber' : 'green'} onClick={() => setDrill(dd_networkUtilization)} />
        <KPICard label="Forecast Accuracy" value="96.3%" sub="AI model MAE: 2.1%" color="green" onClick={() => setDrill(dd_forecastAccuracy)} />
        <KPICard label="Auto-Optimizations Today" value="31" sub="4 pending review" color="cyan" onClick={() => setDrill(dd_autoOptimizations)} />
        <KPICard label="Capacity Headroom (90d)" value="18%" sub="3 cities near limit" color="purple" onClick={() => setDrill(dd_capacityHeadroom)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Traffic vs Capacity — clickable */}
        <Panel onClick={() => setDrill(dd_trafficVsCapacity)} accentColor="#00D4FF">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">Traffic vs Capacity — 30 Day View</h3>
            <span className="text-[9px] font-mono text-[#00D4FF] opacity-60">↗ drill down</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Actual traffic, AI-predicted baseline, AI-optimized load</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trafficData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="day" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} interval={4} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CT />} />
              <Line type="monotone" dataKey="actual" stroke="#00D4FF" strokeWidth={2} dot={false} name="Actual Traffic" />
              <Line type="monotone" dataKey="predicted" stroke="#9B59FF" strokeDasharray="5 3" strokeWidth={1.5} dot={false} name="AI Predicted" />
              <Line type="monotone" dataKey="optimized" stroke="#00FF88" strokeWidth={2} dot={false} name="AI Optimized" />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        {/* Capacity Forecast — clickable */}
        <Panel onClick={() => setDrill(dd_capacityForecast)} accentColor="#9B59FF">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">12-Month Capacity Forecast</h3>
            <span className="text-[9px] font-mono text-[#9B59FF] opacity-60">↗ drill down</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">AI-driven demand forecast with confidence intervals</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={forecastData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <defs><linearGradient id="fcastGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9B59FF" stopOpacity={0.2} /><stop offset="100%" stopColor="#9B59FF" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CT />} />
              <ReferenceLine y={900} stroke="#EE0000" strokeDasharray="4 2" label={{ value: 'Capacity', fill: '#EE0000', fontSize: 9 }} />
              <Area type="monotone" dataKey="forecast" stroke="#9B59FF" strokeWidth={2} fill="url(#fcastGrad)" name="AI Forecast" />
              <Line type="monotone" dataKey="current" stroke="#00D4FF" strokeWidth={2.5} dot={{ fill: '#00D4FF', r: 3 }} name="Actual" connectNulls={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* City Capacity — each city bar clickable */}
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">City-Level Capacity Utilization</h3>
            <span className="text-[9px] font-mono text-[#FFB800] opacity-60">click city → see sites</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Click any city bar to drill into its sites</p>
          <div className="space-y-3">
            {cityTraffic.map((c) => (
              <div key={c.city} className="cursor-pointer group" onClick={() => setCityModal(c.city)}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono font-bold text-[#F0F4F8] group-hover:text-[#FFB800] transition-colors">{c.city}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-[#00D4FF]">{c.trend}</span>
                    <span className="text-[10px] font-mono text-[#9B59FF]">◈ {c.action}</span>
                    <span className="text-xs font-mono font-bold" style={{ color: c.current > 80 ? '#EE0000' : c.current > 65 ? '#FFB800' : '#00FF88' }}>{c.current}%</span>
                    <span className="text-[9px] font-mono text-[#4A5568] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </div>
                </div>
                <div className="w-full bg-[#1E2936] rounded-full h-2 group-hover:bg-[#2D3F55] transition-colors">
                  <div className="h-2 rounded-full transition-all duration-700"
                    style={{ width: `${c.current}%`, background: c.current > 80 ? '#EE0000' : c.current > 65 ? '#FFB800' : '#00FF88', boxShadow: c.current > 80 ? '0 0 8px rgba(238,0,0,0.5)' : 'none' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Actions — rows clickable to see first affected site */}
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">AI Optimization Actions</h3>
            <span className="text-[9px] font-mono text-[#9B59FF] opacity-60">click row → affected site RCA</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Autonomous &amp; recommended network optimizations</p>
          <div className="space-y-2">
            {optimizationActions.map((o, idx) => {
              const affectedSite = ranSites.filter(s => s.status !== 'healthy')[idx % 6] || ranSites[0];
              return (
                <div key={o.id}
                  className="flex items-center gap-3 p-2.5 rounded cursor-pointer transition-all"
                  style={{ background: '#141A22' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(155,89,255,0.06)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#141A22'}
                  onClick={() => setSelectedSite(affectedSite)}
                >
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: statusC[o.status], boxShadow: `0 0 4px ${statusC[o.status]}` }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#F0F4F8] truncate">{o.type}</span>
                      {o.auto && <span className="text-[9px] font-mono text-[#9B59FF] shrink-0">AI AUTO</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[10px] font-mono text-[#4A5568]">{o.sites} sites</span>
                      <span className="text-[10px] font-mono text-[#00FF88]">{o.impact}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-mono" style={{ color: statusC[o.status] }}>{o.status.toUpperCase()}</div>
                    <div className="text-[9px] font-mono text-[#4A5568]">{o.time}</div>
                  </div>
                  <span className="text-[9px] font-mono text-[#9B59FF] shrink-0">→</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
