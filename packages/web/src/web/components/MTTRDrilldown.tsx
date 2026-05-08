import { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { ranSites } from '../data/ranSites';

const CustomTooltip = ({ active, payload, label }: any) => {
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

// Synthetic per-site MTTR data seeded from RAN sites
function buildSiteMTTR() {
  return ranSites
    .filter(s => s.status !== 'healthy')
    .map(s => {
      const seed = parseInt(s.id.split('-')[1]);
      const base = s.status === 'critical' ? 45 + (seed % 80) : s.status === 'warning' ? 12 + (seed % 30) : 8 + (seed % 20);
      return {
        id: s.id,
        name: s.name,
        city: s.city,
        status: s.status,
        mttr: base,
        incidents: s.alarmCount + 1,
        lastTTR: Math.round(base * 0.8 + (seed % 10)),
        p1Count: s.status === 'critical' ? 1 + (seed % 4) : 0,
      };
    })
    .sort((a, b) => b.mttr - a.mttr)
    .slice(0, 20);
}

const mttrTrend = [
  { month: 'Jan', mttr: 127, target: 30 },
  { month: 'Feb', mttr: 98, target: 30 },
  { month: 'Mar', mttr: 72, target: 30 },
  { month: 'Apr', mttr: 45, target: 30 },
  { month: 'May', mttr: 28, target: 30 },
  { month: 'Jun', mttr: 18, target: 30 },
  { month: 'Jul', mttr: 12, target: 30 },
  { month: 'Aug', mttr: 8.4, target: 30 },
];

const byType = [
  { type: 'Hardware Fault', mttr: 142, auto: false, count: 8 },
  { type: 'PRB Overload', mttr: 14, auto: true, count: 23 },
  { type: 'Handover Fail', mttr: 8, auto: true, count: 18 },
  { type: 'Software Crash', mttr: 3, auto: true, count: 12 },
  { type: 'VSWR Alarm', mttr: 31, auto: false, count: 7 },
  { type: 'Thermal Fault', mttr: 88, auto: false, count: 5 },
  { type: 'Traffic Burst', mttr: 22, auto: true, count: 14 },
  { type: 'Interference', mttr: 45, auto: false, count: 6 },
];

const statusColor: Record<string, string> = { critical: '#EE0000', warning: '#FFB800', healthy: '#00FF88', degraded: '#00D4FF' };

interface Props {
  metric: string;
  onClose: () => void;
}

export function MTTRDrilldown({ metric, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<'trend' | 'sites' | 'bytype'>('trend');
  const siteMTTR = buildSiteMTTR();

  const tabs = [
    { id: 'trend', label: 'MTTR Trend' },
    { id: 'sites', label: 'Per Site Breakdown' },
    { id: 'bytype', label: 'By Fault Type' },
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(8,11,15,0.85)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl"
        style={{ background: '#0D1117', border: '1px solid #EE000040', boxShadow: '0 0 60px rgba(238,0,0,0.15)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2936]">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#EE0000]" style={{ boxShadow: '0 0 8px #EE0000' }} />
              <h2 className="font-display font-bold text-xl text-white">{metric} — Deep Dive</h2>
            </div>
            <p className="text-[10px] font-mono text-[#4A5568] mt-0.5">Mean Time To Resolve · All 100 RAN Sites · Last 30 days</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-[#4A5568] hover:text-[#F0F4F8] hover:bg-[rgba(255,255,255,0.05)] transition-colors font-mono"
          >
            ✕
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-4 gap-3 p-6 border-b border-[#1E2936]">
          {[
            { label: 'Current MTTR', value: '8.4 min', color: '#00FF88', delta: '↓ 93% vs baseline' },
            { label: 'Target MTTR', value: '30 min', color: '#00D4FF', delta: 'SLA target' },
            { label: 'Worst Site (30d)', value: '142 min', color: '#EE0000', delta: 'Hardware faults' },
            { label: 'Auto-Resolved TTR', value: '3.2 min', color: '#9B59FF', delta: '78% of incidents' },
          ].map((k, i) => (
            <div key={i} className="rounded-lg p-3" style={{ background: '#141A22', border: `1px solid ${k.color}20` }}>
              <div className="text-[10px] font-mono text-[#4A5568] mb-1">{k.label}</div>
              <div className="font-display font-bold text-2xl" style={{ color: k.color }}>{k.value}</div>
              <div className="text-[10px] font-mono text-[#8B9BB4] mt-1">{k.delta}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#1E2936]">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="px-6 py-3 text-xs font-mono font-bold transition-all"
              style={{
                color: activeTab === t.id ? '#EE0000' : '#4A5568',
                borderBottom: activeTab === t.id ? '2px solid #EE0000' : '2px solid transparent',
                background: activeTab === t.id ? 'rgba(238,0,0,0.05)' : 'transparent',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Trend Tab */}
          {activeTab === 'trend' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-white mb-1">8-Month MTTR Reduction Journey</h3>
                <p className="text-[10px] font-mono text-[#4A5568] mb-3">AI-driven automation progressively reducing mean time to resolve</p>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={mttrTrend} margin={{ top: 5, right: 20, bottom: 0, left: -10 }}>
                    <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
                    <XAxis dataKey="month" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} unit=" min" />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="mttr" stroke="#EE0000" strokeWidth={2.5} dot={{ fill: '#EE0000', r: 4 }} name="MTTR (min)" />
                    <Line type="monotone" dataKey="target" stroke="#00FF88" strokeDasharray="5 3" strokeWidth={1.5} dot={false} name="SLA Target (min)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {[
                  { phase: 'Phase 1: Detection', desc: 'AI alarm correlation replaced manual monitoring', impact: 'MTTD: 18min → 0.8min', color: '#EE0000' },
                  { phase: 'Phase 2: Classification', desc: 'LLM-based RCA replaced L2 escalation', impact: 'Triage: 35min → 1.2min', color: '#9B59FF' },
                  { phase: 'Phase 3: Remediation', desc: 'Agentic auto-execution of runbooks', impact: 'Fix: 74min → 6min (auto)', color: '#00FF88' },
                ].map((p, i) => (
                  <div key={i} className="p-3 rounded" style={{ background: '#141A22', border: `1px solid ${p.color}20` }}>
                    <div className="text-xs font-mono font-bold mb-1" style={{ color: p.color }}>{p.phase}</div>
                    <div className="text-[10px] font-mono text-[#8B9BB4] mb-2">{p.desc}</div>
                    <div className="text-[10px] font-mono text-[#00FF88]">✓ {p.impact}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Per Site Tab */}
          {activeTab === 'sites' && (
            <div>
              <h3 className="font-display font-bold text-base text-white mb-1">Top 20 Sites by MTTR</h3>
              <p className="text-[10px] font-mono text-[#4A5568] mb-3">Sites with active/recent incidents — sorted by resolution time</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#1E2936]">
                      {['Rank', 'Site ID', 'City', 'Status', 'MTTR', 'Last TTR', 'Incidents', 'P1s', 'Action'].map(h => (
                        <th key={h} className="text-left py-2 px-3 text-[#4A5568] text-[10px] uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {siteMTTR.map((s, i) => (
                      <tr key={s.id} className="border-b border-[#0D1117] hover:bg-[rgba(255,255,255,0.02)]">
                        <td className="py-2 px-3 text-[#4A5568]">#{i + 1}</td>
                        <td className="py-2 px-3 text-[#00D4FF] font-bold">{s.id}</td>
                        <td className="py-2 px-3 text-[#8B9BB4]">{s.city}</td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor[s.status] }} />
                            <span className="capitalize" style={{ color: statusColor[s.status] }}>{s.status}</span>
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <span className="font-bold" style={{ color: s.mttr > 60 ? '#EE0000' : s.mttr > 20 ? '#FFB800' : '#00FF88' }}>
                            {s.mttr} min
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[#8B9BB4]">{s.lastTTR} min</td>
                        <td className="py-2 px-3 text-[#8B9BB4]">{s.incidents}</td>
                        <td className="py-2 px-3">
                          {s.p1Count > 0
                            ? <span className="text-[#EE0000] font-bold">{s.p1Count} P1</span>
                            : <span className="text-[#4A5568]">—</span>
                          }
                        </td>
                        <td className="py-2 px-3">
                          <div className="w-24 bg-[#1E2936] rounded-full h-1.5">
                            <div className="h-1.5 rounded-full"
                              style={{
                                width: `${Math.min(100, (s.mttr / 150) * 100)}%`,
                                background: s.mttr > 60 ? '#EE0000' : s.mttr > 20 ? '#FFB800' : '#00FF88',
                              }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* By Fault Type Tab */}
          {activeTab === 'bytype' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-white mb-1">MTTR by Fault Category</h3>
                <p className="text-[10px] font-mono text-[#4A5568] mb-3">Hardware faults require field dispatch — software & config faults are auto-resolved</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={byType} layout="vertical" margin={{ top: 0, right: 30, bottom: 0, left: 10 }}>
                    <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
                    <XAxis type="number" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} unit=" min" />
                    <YAxis type="category" dataKey="type" stroke="#1E2936" tick={{ fill: '#8B9BB4', fontSize: 9, fontFamily: 'JetBrains Mono' }} width={90} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="mttr" name="Avg MTTR (min)" radius={[0, 4, 4, 0]}>
                      {byType.map((entry, i) => (
                        <Cell key={i} fill={entry.auto ? '#00FF88' : '#EE0000'} fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {byType.map((t, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded" style={{ background: '#141A22' }}>
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: t.auto ? '#00FF88' : '#EE0000' }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-mono font-bold text-[#F0F4F8] truncate">{t.type}</div>
                      <div className="text-[10px] font-mono text-[#4A5568]">{t.count} incidents · {t.auto ? '🤖 Auto-resolved' : '👷 Field required'}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display font-bold text-base" style={{ color: t.auto ? '#00FF88' : '#EE0000' }}>{t.mttr}m</div>
                      <div className="text-[9px] font-mono text-[#4A5568]">avg MTTR</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-4 text-[10px] font-mono">
                <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded bg-[#00FF88]"/><span className="text-[#8B9BB4]">Auto-resolved by AI</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded bg-[#EE0000]"/><span className="text-[#8B9BB4]">Requires field dispatch</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
