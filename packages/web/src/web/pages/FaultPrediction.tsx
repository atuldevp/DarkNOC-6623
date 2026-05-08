import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, AreaChart, Area, CartesianGrid, BarChart, Bar } from 'recharts';
import { ranSites, type RANSite } from '../data/ranSites';
import { UniversalDrilldown } from '../components/UniversalDrilldown';
import { SiteDetailSheet } from '../components/SiteDetailSheet';
import {
  dd_anomaliesDetected, dd_modelAccuracy, dd_predictedFaults, dd_avgLeadTime,
  dd_prbAnomalyChart, dd_faultForecastChart, dd_anomalyTypes,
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
        {onClick && <span className="text-[9px] font-mono" style={{ color: c.text, opacity: hover ? 1 : 0.4 }}>↗</span>}
      </div>
      <div className="font-display font-bold text-2xl mb-1" style={{ color: c.text }}>{value}</div>
      <div className="text-[10px] font-mono text-[#8B9BB4]">{sub}</div>
    </div>
  );
}

/** Inline clickable panel */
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

function generateAnomalyData() {
  return Array.from({ length: 48 }, (_, i) => {
    const base = 55 + Math.sin(i / 6) * 15;
    const isAnomaly = [12, 13, 28, 29, 40].includes(i);
    const val = isAnomaly ? base + 25 + Math.random() * 20 : base + (Math.random() - 0.5) * 10;
    return { time: `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`, prb: Math.round(val), predicted: Math.round(base + 2), threshold: 85, anomaly: isAnomaly };
  });
}

function generateForecastData() {
  return Array.from({ length: 12 }, (_, i) => ({
    hour: `+${i + 1}h`, faultProb: Math.round(20 + i * 6 + Math.sin(i / 2) * 10),
  }));
}

const predictedFaultSites = ranSites.filter(s => s.faultProbability > 40).sort((a, b) => b.faultProbability - a.faultProbability).slice(0, 12);

const anomalyTypes = [
  { type: 'PRB Overload', count: 14, severity: 'critical', desc: 'PRB utilization exceeding 90% threshold' },
  { type: 'Handover Failure Spike', count: 9, severity: 'warning', desc: 'X2/Xn handover success rate dropped below 94%' },
  { type: 'Interference Pattern', count: 7, severity: 'warning', desc: 'SINR degradation on 2100MHz — adjacent cell interference' },
  { type: 'Thermal Anomaly', count: 5, severity: 'critical', desc: 'Equipment temp 12°C above baseline — heat stress' },
  { type: 'Traffic Burst Anomaly', count: 11, severity: 'degraded', desc: 'Traffic surge 3σ above 7-day rolling average' },
  { type: 'KPI Drift', count: 6, severity: 'warning', desc: 'Gradual VoLTE/NR KPI degradation — pre-failure pattern' },
];

const sc: Record<string, string> = { critical: '#EE0000', warning: '#FFB800', degraded: '#00D4FF', healthy: '#00FF88' };

export function FaultPrediction() {
  const [anomalyData] = useState(generateAnomalyData);
  const [forecastData] = useState(generateForecastData);
  const [drill, setDrill] = useState<any>(null);
  const [selectedSite, setSelectedSite] = useState<RANSite | null>(null);
  const [liveAlertsData] = useState([
    { id: 'ALT-001', site: 'RAN-008', city: 'Mumbai', msg: 'PRB utilization at 97% — critical threshold breached', time: '2m ago', sev: 'critical' },
    { id: 'ALT-002', site: 'RAN-023', city: 'Delhi', msg: 'AI model predicts hardware fault in 1.8h with 87% confidence', time: '5m ago', sev: 'critical' },
    { id: 'ALT-003', site: 'RAN-041', city: 'Bangalore', msg: 'Handover failure rate anomaly — 3.2σ deviation from baseline', time: '8m ago', sev: 'warning' },
    { id: 'ALT-004', site: 'RAN-061', city: 'Chennai', msg: 'Traffic burst detected — 340% above rolling 7-day average', time: '12m ago', sev: 'warning' },
    { id: 'ALT-005', site: 'RAN-078', city: 'Kolkata', msg: 'Thermal sensor reading 68°C — automated cooling initiated', time: '15m ago', sev: 'critical' },
  ]);

  return (
    <div className="space-y-6">
      {drill && <UniversalDrilldown config={drill} onClose={() => setDrill(null)} />}
      <SiteDetailSheet site={selectedSite} onClose={() => setSelectedSite(null)} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Anomalies Detected (24h)" value="52" sub="+12% vs yesterday" color="red" onClick={() => setDrill(dd_anomaliesDetected)} />
        <KPICard label="AI Model Accuracy" value="94.7%" sub="F1 score: 0.943" color="green" onClick={() => setDrill(dd_modelAccuracy)} />
        <KPICard label="Predicted Faults (Next 4h)" value="18" sub="7 high confidence" color="amber" onClick={() => setDrill(dd_predictedFaults)} />
        <KPICard label="Avg Lead Time" value="3.2h" sub="Before fault occurrence" color="cyan" onClick={() => setDrill(dd_avgLeadTime)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* PRB Anomaly Chart — clickable */}
        <Panel className="lg:col-span-2" onClick={() => setDrill(dd_prbAnomalyChart)} accentColor="#00D4FF">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base text-white">PRB Anomaly Detection — RAN-008 Mumbai</h3>
                <span className="text-[9px] font-mono text-[#00D4FF] opacity-60">↗ drill down</span>
              </div>
              <p className="text-[10px] font-mono text-[#4A5568]">Actual vs AI-predicted baseline — Last 24h</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={anomalyData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="time" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} interval={5} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} domain={[20, 110]} />
              <Tooltip content={<CT />} />
              <ReferenceLine y={85} stroke="#EE0000" strokeDasharray="5 3" strokeWidth={1.5} label={{ value: '85%', fill: '#EE0000', fontSize: 10 }} />
              <Line type="monotone" dataKey="predicted" stroke="#9B59FF" strokeDasharray="5 3" strokeWidth={1.5} dot={false} name="AI Predicted" />
              <Line type="monotone" dataKey="prb" stroke="#00D4FF" strokeWidth={2}
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  if (!payload.anomaly) return <circle key={props.key} cx={cx} cy={cy} r={2} fill="#00D4FF" />;
                  return <g key={props.key}><circle cx={cx} cy={cy} r={6} fill="#EE000040" stroke="#EE0000" strokeWidth={2} /><circle cx={cx} cy={cy} r={3} fill="#EE0000" /></g>;
                }}
                name="Actual PRB %" />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-2 flex items-center gap-2 text-[10px] font-mono text-[#EE0000]">
            <span className="w-2 h-2 rounded-full bg-[#EE0000] inline-block" style={{ boxShadow: '0 0 4px #EE0000' }} />
            5 anomaly events detected — AI classification: PRB overload + interference
          </div>
        </Panel>

        {/* Fault Forecast Chart — clickable */}
        <Panel onClick={() => setDrill(dd_faultForecastChart)} accentColor="#EE0000">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-sm text-white">Fault Probability Forecast</h3>
            <span className="text-[9px] font-mono text-[#EE0000] opacity-60">↗</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Next 12h — RAN-023 Delhi</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={forecastData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <defs><linearGradient id="fpGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EE0000" stopOpacity={0.4} /><stop offset="100%" stopColor="#EE0000" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="hour" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} domain={[0, 100]} />
              <Tooltip content={<CT />} />
              <ReferenceLine y={70} stroke="#FFB800" strokeDasharray="4 2" label={{ value: 'Action', fill: '#FFB800', fontSize: 9 }} />
              <Area type="monotone" dataKey="faultProb" stroke="#EE0000" strokeWidth={2} fill="url(#fpGrad)" name="Fault Probability %" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="mt-2 text-[10px] font-mono text-[#FFB800]">⚡ AI: Schedule maintenance in next 90 min</div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Anomaly Types — clickable */}
        <Panel onClick={() => setDrill(dd_anomalyTypes)} accentColor="#EE0000">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">AI Anomaly Classification</h3>
            <span className="text-[9px] font-mono text-[#EE0000] opacity-60">↗ drill down</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Active anomaly types across all 100 sites</p>
          <div className="space-y-2">
            {anomalyTypes.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded" style={{ background: '#141A22', border: `1px solid ${sc[a.severity]}20` }}>
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: sc[a.severity], boxShadow: `0 0 4px ${sc[a.severity]}` }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-[#F0F4F8]">{a.type}</span>
                    <span className="text-xs font-mono font-bold shrink-0" style={{ color: sc[a.severity] }}>{a.count} sites</span>
                  </div>
                  <p className="text-[10px] font-mono text-[#4A5568] mt-0.5">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Risk Watchlist — each row clickable */}
        <div className="rounded-lg p-4 transition-all duration-200" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">High-Risk Sites — AI Watch List</h3>
            <span className="text-[9px] font-mono text-[#FFB800] opacity-60">click row → RCA</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Fault probability {'>'} 40% · Click any site for full diagnosis</p>
          <div className="space-y-1.5 overflow-y-auto max-h-[320px]">
            {predictedFaultSites.map((site, i) => (
              <div key={site.id}
                className="flex items-center gap-3 p-2.5 rounded cursor-pointer transition-all"
                style={{ background: '#141A22' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,184,0,0.06)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#141A22'}
                onClick={() => setSelectedSite(site)}
              >
                <div className="text-[10px] font-mono text-[#4A5568] w-5 shrink-0">#{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-mono font-bold text-[#00D4FF]">{site.id}</div>
                  <div className="text-[10px] font-mono text-[#4A5568]">{site.city} · {site.vendor}</div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <div className="w-20 bg-[#1E2936] rounded-full h-1.5">
                    <div className="h-1.5 rounded-full" style={{ width: `${site.faultProbability}%`, background: site.faultProbability > 70 ? '#EE0000' : '#FFB800' }} />
                  </div>
                  <span className="text-xs font-mono font-bold" style={{ color: site.faultProbability > 70 ? '#EE0000' : '#FFB800' }}>{site.faultProbability}%</span>
                </div>
                <span className="text-[9px] font-mono text-[#9B59FF] shrink-0">→ RCA</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Alerts Feed — each row clickable */}
      <div className="rounded-lg p-4 overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-2 h-2 rounded-full bg-[#EE0000]" style={{ boxShadow: '0 0 8px #EE0000', animation: 'pulse-dot 1.5s infinite' }} />
          <h3 className="font-display font-bold text-base text-white">Live Anomaly Alert Feed</h3>
          <span className="text-[9px] font-mono text-[#EE0000] opacity-60">click row → site RCA</span>
          <span className="text-[10px] font-mono text-[#EE0000] ml-auto border border-[rgba(238,0,0,0.3)] px-2 py-0.5 rounded">● STREAMING</span>
        </div>
        <div className="space-y-2">
          {liveAlertsData.map((alert) => {
            const alertSite = ranSites.find(s => s.id === alert.site);
            return (
              <div key={alert.id}
                className="flex items-start gap-3 p-3 rounded cursor-pointer transition-all"
                style={{ background: '#141A22', borderLeft: `3px solid ${sc[alert.sev]}` }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#141A22'}
                onClick={() => alertSite && setSelectedSite(alertSite)}
              >
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: sc[alert.sev], boxShadow: `0 0 4px ${sc[alert.sev]}` }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-0.5">
                    <span className="text-[10px] font-mono text-[#4A5568]">{alert.id}</span>
                    <span className="text-xs font-mono text-[#00D4FF]">{alert.site}</span>
                    <span className="text-[10px] font-mono text-[#8B9BB4]">{alert.city}</span>
                  </div>
                  <p className="text-xs font-mono text-[#F0F4F8]">{alert.msg}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-mono text-[#4A5568]">{alert.time}</span>
                  <span className="text-[9px] font-mono text-[#9B59FF]">→ RCA</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
