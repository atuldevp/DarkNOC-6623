import { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';
import { UniversalDrilldown } from '../components/UniversalDrilldown';
import {
  dd_nps, dd_csat, dd_churn, dd_voiceMOS,
  dd_serviceQualityTrend, dd_beforeAfterRadar, dd_segmentBreakdown, dd_complaintsAnalytics,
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

function KPICard({ label, value, unit, prev, target, color = 'cyan', lower, onClick }: any) {
  const c = COLORS[color];
  const [hover, setHover] = useState(false);
  const numVal = parseFloat(String(value).replace(/[^0-9.]/g, '')) || 0;
  const numTarget = parseFloat(String(target).replace(/[^0-9.]/g, '')) || 0;
  const pct = numTarget > 0 ? Math.min(100, (numVal / numTarget) * 100) : 80;
  return (
    <div onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="rounded-lg p-4 transition-all duration-200"
      style={{ background: c.bg, border: `1px solid ${hover && onClick ? c.text + '55' : c.border}`, cursor: onClick ? 'pointer' : 'default', transform: hover && onClick ? 'translateY(-2px)' : 'none' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] font-mono text-[#4A5568] uppercase">{label}</div>
        {onClick && <span className="text-[9px] font-mono" style={{ color: c.text, opacity: hover ? 1 : 0.4 }}>↗</span>}
      </div>
      <div className="font-display font-bold text-3xl mb-1" style={{ color: c.text }}>{value}{unit}</div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono text-[#4A5568]">Prev: {prev}{unit}</span>
        <span className="text-[10px] font-mono" style={{ color: lower ? (numVal < parseFloat(String(prev)) ? '#00FF88' : '#EE0000') : '#00FF88' }}>
          {lower ? (numVal < parseFloat(String(prev)) ? '↓' : '↑') : '↑'} {Math.abs((numVal - parseFloat(String(prev))) / parseFloat(String(prev)) * 100).toFixed(0)}%
        </span>
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] font-mono text-[#4A5568]">vs target {target}{unit}</span>
        </div>
        <div className="w-full bg-[#1E2936] rounded-full h-1">
          <div className="h-1 rounded-full" style={{ width: `${pct}%`, background: c.text }} />
        </div>
      </div>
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

const serviceQualityData = Array.from({ length: 30 }, (_, i) => ({
  day: `D${i + 1}`,
  voice: Math.round((3.5 + Math.min(i / 30, 1) * 0.8 + Math.sin(i / 5) * 0.15) * 10) / 10,
  data: Math.round((3.2 + Math.min(i / 30, 1) * 1.0 + Math.sin(i / 4) * 0.15) * 10) / 10,
  video: Math.round((3.0 + Math.min(i / 30, 1) * 1.1 + Math.sin(i / 6) * 0.2) * 10) / 10,
}));

const segmentData = [
  { segment: 'Enterprise 5G', nps: 74, csat: 4.5, mos: 4.4, sessions: 1240 },
  { segment: 'Consumer 5G', nps: 68, csat: 4.2, mos: 4.1, sessions: 18400 },
  { segment: 'Consumer 4G', nps: 55, csat: 3.9, mos: 3.8, sessions: 24600 },
  { segment: 'IoT/M2M', nps: 71, csat: 4.3, mos: 3.9, sessions: 8900 },
  { segment: 'Fixed Wireless', nps: 61, csat: 4.0, mos: 4.0, sessions: 3200 },
];

const radarData = [
  { metric: 'Call Setup', before: 65, after: 91 }, { metric: 'Drop Rate', before: 58, after: 88 },
  { metric: 'Data Speed', before: 72, after: 93 }, { metric: 'Latency', before: 61, after: 87 },
  { metric: 'Coverage', before: 70, after: 89 }, { metric: 'VoLTE Quality', before: 63, after: 90 },
];

const complaintsData = [
  { type: 'Network Drop', count: 234, resolved: 218, autoResolved: 187, trend: '-34%' },
  { type: 'Slow Data', count: 189, resolved: 175, autoResolved: 143, trend: '-28%' },
  { type: 'Call Quality', count: 156, resolved: 150, autoResolved: 112, trend: '-41%' },
  { type: 'Coverage Gap', count: 98, resolved: 87, autoResolved: 54, trend: '-19%' },
  { type: 'Billing Issue', count: 67, resolved: 65, autoResolved: 12, trend: '-8%' },
];

const complaintsOverTime = Array.from({ length: 7 }, (_, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  complaints: Math.round(320 - i * 18 + (Math.random() - 0.5) * 20),
  autoResolved: Math.round(160 + i * 12 + (Math.random() - 0.5) * 15),
}));

export function CustomerExperience() {
  const [drill, setDrill] = useState<any>(null);

  return (
    <div className="space-y-6">
      {drill && <UniversalDrilldown config={drill} onClose={() => setDrill(null)} />}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="NPS Score" value={67} prev={51} target={70} color="green" onClick={() => setDrill(dd_nps)} />
        <KPICard label="CSAT" value={4.3} unit="/5" prev={3.8} target={4.5} color="cyan" onClick={() => setDrill(dd_csat)} />
        <KPICard label="Subscriber Churn" value={1.2} unit="%" prev={1.9} target={1.0} color="red" lower onClick={() => setDrill(dd_churn)} />
        <KPICard label="Voice Quality (MOS)" value={4.2} unit="/5" prev={3.7} target={4.4} color="purple" onClick={() => setDrill(dd_voiceMOS)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Service Quality Trend — clickable */}
        <Panel className="lg:col-span-2" onClick={() => setDrill(dd_serviceQualityTrend)} accentColor="#00D4FF">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">Service Quality Trend (30 Days)</h3>
            <span className="text-[9px] font-mono text-[#00D4FF] opacity-60">↗ drill down</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">MOS score by service type — AI-assisted improvement visible</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={serviceQualityData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="day" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} interval={4} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} domain={[3, 5]} />
              <Tooltip content={<CT />} />
              <Line type="monotone" dataKey="voice" stroke="#00D4FF" strokeWidth={2} dot={false} name="Voice MOS" />
              <Line type="monotone" dataKey="data" stroke="#00FF88" strokeWidth={2} dot={false} name="Data Quality" />
              <Line type="monotone" dataKey="video" stroke="#9B59FF" strokeWidth={2} dot={false} name="Video Streaming" />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        {/* Before vs After Radar — clickable */}
        <Panel onClick={() => setDrill(dd_beforeAfterRadar)} accentColor="#00FF88">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-sm text-white">Before vs After AI NOC</h3>
            <span className="text-[9px] font-mono text-[#00FF88] opacity-60">↗</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">CX KPI score (0–100)</p>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1E2936" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Radar name="Before AI" dataKey="before" stroke="#EE0000" fill="#EE0000" fillOpacity={0.1} strokeWidth={1.5} />
              <Radar name="After AI" dataKey="after" stroke="#00FF88" fill="#00FF88" fillOpacity={0.15} strokeWidth={1.5} />
              <Tooltip content={<CT />} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-1">
            <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-[#EE0000]"/><span className="text-[10px] font-mono text-[#8B9BB4]">Before</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-[#00FF88]"/><span className="text-[10px] font-mono text-[#8B9BB4]">After AI</span></div>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Segment Breakdown — clickable */}
        <Panel onClick={() => setDrill(dd_segmentBreakdown)} accentColor="#00D4FF">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">CX by Customer Segment</h3>
            <span className="text-[9px] font-mono text-[#00D4FF] opacity-60">↗ drill down</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">NPS, CSAT, MOS breakdown</p>
          <div className="space-y-3">
            {segmentData.map((s, i) => (
              <div key={i} className="p-3 rounded" style={{ background: '#141A22' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-[#F0F4F8]">{s.segment}</span>
                  <span className="text-[10px] font-mono text-[#4A5568]">{s.sessions.toLocaleString()} sessions</span>
                </div>
                <div className="flex gap-4">
                  {[{l:'NPS',v:s.nps/100,c:'#00D4FF',d:s.nps},{l:'CSAT',v:s.csat/5,c:'#00FF88',d:s.csat},{l:'MOS',v:s.mos/5,c:'#9B59FF',d:s.mos}].map(m => (
                    <div key={m.l} className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-[9px] font-mono text-[#4A5568]">{m.l}</span>
                        <span className="text-[9px] font-mono" style={{ color: m.c }}>{m.d}</span>
                      </div>
                      <div className="w-full bg-[#1E2936] rounded-full h-1.5">
                        <div className="h-1.5 rounded-full" style={{ width: `${m.v * 100}%`, background: m.c }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Complaint Analytics — clickable */}
        <Panel onClick={() => setDrill(dd_complaintsAnalytics)} accentColor="#FFB800">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">Complaint Analytics</h3>
            <span className="text-[9px] font-mono text-[#FFB800] opacity-60">↗ drill down</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">AI-driven resolution reducing complaint backlog</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={complaintsOverTime} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="day" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CT />} />
              <Bar dataKey="complaints" fill="#EE000050" name="Total" radius={[2, 2, 0, 0]} />
              <Bar dataKey="autoResolved" fill="#00FF88" name="AI Auto-Resolved" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {complaintsData.map((c, i) => (
              <div key={i} className="flex items-center gap-3 text-xs font-mono">
                <span className="text-[#8B9BB4] w-28 truncate">{c.type}</span>
                <div className="flex-1 bg-[#1E2936] rounded-full h-1.5">
                  <div className="h-1.5 rounded-full bg-[#00FF88]" style={{ width: `${(c.autoResolved / c.count) * 100}%` }} />
                </div>
                <span className="text-[#00FF88] w-8 text-right">{Math.round((c.autoResolved / c.count) * 100)}%</span>
                <span className="text-[#4A5568] w-10 text-right">{c.trend}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 text-[10px] font-mono text-[#4A5568]">% AI auto-resolved | trend vs last month</div>
        </Panel>
      </div>
    </div>
  );
}
