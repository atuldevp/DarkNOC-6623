import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { UniversalDrilldown } from '../components/UniversalDrilldown';
import { SiteDetailSheet } from '../components/SiteDetailSheet';
import { ranSites, type RANSite } from '../data/ranSites';
import { dd_openIncidents, dd_resolutionTrend, dd_agenticWorkflow, dd_incidentTable } from '../data/drilldowns';
import { ClickablePanel } from '../components/ClickablePanel';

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

// ── Drill-down configs ─────────────────────────────────────────────────────────

const dd_mttd: any = {
  title: 'Mean Time to Detect (MTTD)',
  subtitle: 'AI-powered detection latency vs historical manual baseline',
  color: '#00D4FF',
  insight: 'MTTD dropped from 18 minutes (manual log review) to 0.8 minutes through real-time streaming telemetry analysis. The AI Correlation Engine processes 2.4M data points/hour and triggers anomaly alerts within 30 seconds of first deviation. This 96% reduction in detection time is the single biggest contributor to MTTR improvement.',
  breakdown: [
    { label: 'AI Detection', value: '< 1 min', delta: '96% faster than manual', sub: 'Real-time telemetry' },
    { label: 'Manual Baseline', value: '18 min', delta: 'Legacy NOC process', sub: 'Log review + escalation' },
    { label: 'False Positive Rate', value: '4.8%', delta: '-71% vs rule-based', sub: 'ML-filtered alerts' },
    { label: 'P1 Detection SLA', value: '100%', delta: 'All P1s under 2 min', sub: '30-day rolling' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    mttd: [18, 14, 10, 6, 3.5, 2.1, 1.2, 0.8][i],
    target: 2.0,
    industry: 12,
  })),
  chartType: 'line' as const,
  chartKey: 'mttd',
  chartLabel: 'month',
};

const dd_mttr: any = {
  title: 'Mean Time to Resolve (MTTR)',
  subtitle: 'End-to-end resolution time across all incident severities',
  color: '#00FF88',
  insight: 'MTTR fell from 127 minutes (human-driven resolution) to 8.4 minutes through agentic AI auto-remediation. Auto-resolved incidents (78%) average only 4.2 min MTTR. Escalated P1s requiring field dispatch average 142 min, dragging the overall metric up slightly. AI pre-positioning of field crews is reducing escalated MTTR by 38%.',
  breakdown: [
    { label: 'Auto-Resolved', value: '4.2 min', delta: 'AI executes fix', sub: '78% of all incidents' },
    { label: 'Human-Assisted', value: '28 min', delta: 'AI + NOC team', sub: '15% of incidents' },
    { label: 'Field Dispatch', value: '142 min', delta: 'Hardware faults', sub: '7% of incidents' },
    { label: 'Overall MTTR', value: '8.4 min', delta: '93% vs 127 min baseline', sub: 'Blended avg' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    mttr: [127, 98, 74, 52, 34, 21, 13, 8.4][i],
    target: 15,
    industry: 65,
  })),
  chartType: 'line' as const,
  chartKey: 'mttr',
  chartLabel: 'month',
};

const dd_autoResolve: any = {
  title: 'Auto-Resolution Rate',
  subtitle: 'Percentage of incidents resolved without human intervention',
  color: '#9B59FF',
  insight: '78% of all network incidents are now fully resolved by the agentic AI without any human touch. The remaining 22% include hardware failures requiring physical dispatch (7%), novel fault patterns not in the runbook (8%), and incidents requiring regulatory/contractual approval for network changes (7%). The auto-resolve rate is trending toward 85% by Q1 next year as the AI runbook library expands.',
  breakdown: [
    { label: 'Software Faults', value: '100%', delta: 'Full AI resolution', sub: 'Config + patches' },
    { label: 'RF/Radio Issues', value: '94%', delta: 'AI param optimization', sub: 'Tilt, power, NCR' },
    { label: 'Capacity Events', value: '92%', delta: 'Dynamic load balance', sub: 'DSS + CA activation' },
    { label: 'Hardware Faults', value: '0%', delta: 'Requires field crew', sub: 'Physical replacement' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    rate: [22, 31, 42, 51, 60, 67, 72, 78][i],
    target: 80,
    industry: 35,
  })),
  chartType: 'area' as const,
  chartKey: 'rate',
  chartLabel: 'month',
};

const dd_p1Count: any = {
  title: 'Active P1 Incidents',
  subtitle: 'Critical severity incidents — subscriber-impacting faults',
  color: '#EE0000',
  insight: 'Active P1 count has been reduced from an average of 12 P1s/day to 3, primarily through AI prediction (preventing 63% from ever becoming P1) and faster auto-resolution. Each P1 historically costs ~₹42,000 in SLA penalties and OpEx. The 9 P1s prevented today saved approximately ₹3.8L.',
  breakdown: [
    { label: 'Active P1s', value: '3', delta: 'Down from 12/day avg', sub: 'Currently being remediated' },
    { label: 'P1 Prevention Rate', value: '63%', delta: 'AI stops before P1 state', sub: 'Predictive action' },
    { label: 'Avg P1 Duration', value: '22 min', delta: '83% vs 127 min baseline', sub: 'With AI triage' },
    { label: 'SLA Penalties Saved', value: '₹3.8L/day', delta: '9 P1s averted', sub: '₹42K avg cost/P1' },
  ],
  chartData: [
    { day: 'Mon', p1: 11, prevented: 9 },
    { day: 'Tue', p1: 9, prevented: 11 },
    { day: 'Wed', p1: 7, prevented: 13 },
    { day: 'Thu', p1: 6, prevented: 14 },
    { day: 'Fri', p1: 4, prevented: 16 },
    { day: 'Sat', p1: 4, prevented: 15 },
    { day: 'Sun', p1: 3, prevented: 17 },
  ],
  chartType: 'bar' as const,
  chartKey: 'p1',
  chartLabel: 'day',
};

// ── Local data ─────────────────────────────────────────────────────────────────

type IncStatus = 'open' | 'in_progress' | 'auto_resolved' | 'escalated';

interface Incident {
  id: string; site: string; city: string; type: string;
  severity: 'P1' | 'P2' | 'P3'; status: IncStatus;
  opened: string; ttd: string; ttm: string; ttr: string;
  autoResolved: boolean; aiAction: string; progress: number;
}

const incidents: Incident[] = [
  { id: 'INC-4821', site: 'RAN-008', city: 'Mumbai', type: 'PRB Overload', severity: 'P1', status: 'auto_resolved', opened: '09:14', ttd: '< 1m', ttm: '2m', ttr: '14m', autoResolved: true, aiAction: 'Load balanced across adjacent macro cells; PRB offloaded to RAN-009', progress: 100 },
  { id: 'INC-4820', site: 'RAN-023', city: 'Delhi', type: 'Hardware Fault', severity: 'P1', status: 'in_progress', opened: '09:02', ttd: '3.2h predict', ttm: '0m (AI predict)', ttr: 'In progress', autoResolved: false, aiAction: 'Scheduled field crew; initiated graceful handover; spare ordered from inventory', progress: 65 },
  { id: 'INC-4819', site: 'RAN-041', city: 'Bangalore', type: 'Handover Failure', severity: 'P2', status: 'auto_resolved', opened: '08:55', ttd: '< 1m', ttm: '1m', ttr: '8m', autoResolved: true, aiAction: 'Neighbor cell relation table updated; A3 threshold optimized; IRAT parameters adjusted', progress: 100 },
  { id: 'INC-4818', site: 'RAN-061', city: 'Chennai', type: 'Traffic Congestion', severity: 'P2', status: 'auto_resolved', opened: '08:40', ttd: '< 1m', ttm: '3m', ttr: '22m', autoResolved: true, aiAction: 'Dynamic spectrum sharing activated; QoS policies updated; 18 UEs migrated to 5G NR', progress: 100 },
  { id: 'INC-4817', site: 'RAN-078', city: 'Kolkata', type: 'Thermal Fault', severity: 'P1', status: 'escalated', opened: '08:22', ttd: '< 1m', ttm: '1m', ttr: 'Escalated', autoResolved: false, aiAction: 'Cooling auto-initiated; power reduced 30%; field engineer dispatched', progress: 40 },
  { id: 'INC-4816', site: 'RAN-033', city: 'Hyderabad', type: 'VSWR Alarm', severity: 'P2', status: 'auto_resolved', opened: '07:55', ttd: '< 1m', ttm: '4m', ttr: '31m', autoResolved: true, aiAction: 'Antenna sector remapped; RF parameters recalibrated; monitoring enhanced', progress: 100 },
  { id: 'INC-4815', site: 'RAN-055', city: 'Pune', type: 'Software Crash', severity: 'P1', status: 'auto_resolved', opened: '07:30', ttd: '< 1m', ttm: '0m (auto)', ttr: '3m', autoResolved: true, aiAction: 'Auto-restart triggered; health check passed; rollback to stable config deployed', progress: 100 },
  { id: 'INC-4814', site: 'RAN-089', city: 'Jaipur', type: 'Interference', severity: 'P3', status: 'open', opened: '07:15', ttd: '< 1m', ttm: '5m', ttr: 'Pending', autoResolved: false, aiAction: 'AI analyzing interference source; spectrum scan in progress', progress: 20 },
];

const statusConfig: Record<IncStatus, { label: string; color: string; bg: string }> = {
  open: { label: 'OPEN', color: '#FFB800', bg: 'rgba(255,184,0,0.1)' },
  in_progress: { label: 'IN PROGRESS', color: '#00D4FF', bg: 'rgba(0,212,255,0.1)' },
  auto_resolved: { label: 'AUTO-RESOLVED', color: '#00FF88', bg: 'rgba(0,255,136,0.1)' },
  escalated: { label: 'ESCALATED', color: '#EE0000', bg: 'rgba(238,0,0,0.1)' },
};

const sevColor: Record<string, string> = { P1: '#EE0000', P2: '#FFB800', P3: '#00D4FF' };

const resolutionTrendData = [
  { day: 'Mon', manual: 28, auto: 12, total: 40 },
  { day: 'Tue', manual: 22, auto: 19, total: 41 },
  { day: 'Wed', manual: 18, auto: 25, total: 43 },
  { day: 'Thu', manual: 15, auto: 30, total: 45 },
  { day: 'Fri', manual: 12, auto: 35, total: 47 },
  { day: 'Sat', manual: 8, auto: 38, total: 46 },
  { day: 'Sun', manual: 5, auto: 42, total: 47 },
];

const workflowSteps = [
  { step: 1, title: 'Event Correlation', desc: 'AI correlates alarms across 100 sites in real-time', status: 'done', time: '< 30s', agent: 'Correlation Engine' },
  { step: 2, title: 'Anomaly Classification', desc: 'LLM classifies anomaly type and root cause hypothesis', status: 'done', time: '< 45s', agent: 'llama-3.1-70B' },
  { step: 3, title: 'Impact Assessment', desc: 'Calculates subscriber impact, SLA risk, and priority score', status: 'done', time: '< 1m', agent: 'Impact Scorer' },
  { step: 4, title: 'Remediation Selection', desc: 'Agentic AI selects from runbook library; generates novel fix if needed', status: 'active', time: '1-3m', agent: 'Remediation Agent' },
  { step: 5, title: 'Auto Execution', desc: 'Executes network change via OSS/BSS APIs with rollback guard', status: 'pending', time: '2-15m', agent: 'Execution Engine' },
  { step: 6, title: 'Verification & Learn', desc: 'Post-fix KPI verification; updates model with resolution outcome', status: 'pending', time: '5m', agent: 'Feedback Loop' },
];

// ── Shared KPI Card ────────────────────────────────────────────────────────────

interface KPICardProps {
  label: string;
  value: string | number;
  unit?: string;
  sub?: string;
  highlight?: string;
  color?: string;
  onClick?: () => void;
}

function KPICard({ label, value, unit, sub, highlight, color = '#00D4FF', onClick }: KPICardProps) {
  return (
    <div
      onClick={onClick}
      className="rounded-lg p-4 transition-all duration-200"
      style={{
        background: '#0D1117',
        border: `1px solid #1E2936`,
        cursor: onClick ? 'pointer' : 'default',
      }}
      onMouseEnter={e => { if (onClick) { (e.currentTarget as HTMLElement).style.border = `1px solid ${color}55`; (e.currentTarget as HTMLElement).style.boxShadow = `0 0 12px ${color}18`; } }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.border = '1px solid #1E2936'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] font-mono text-[#4A5568] uppercase tracking-wider">{label}</div>
        {onClick && <div className="text-[10px] font-mono text-[#2D3F55]">↗ drill</div>}
      </div>
      <div className="font-display font-bold text-2xl mb-1" style={{ color }}>
        {value}{unit && <span className="text-sm text-[#8B9BB4] ml-1">{unit}</span>}
      </div>
      {highlight && <div className="text-[10px] font-mono text-[#00FF88]">{highlight}</div>}
      {sub && <div className="text-[10px] font-mono text-[#4A5568]">{sub}</div>}
    </div>
  );
}

// ── Component ──────────────────────────────────────────────────────────────────

export function IncidentManagement() {
  const [selectedInc, setSelectedInc] = useState<Incident | null>(null);
  const [autoResolveRate, setAutoResolveRate] = useState(78);
  const [drill, setDrill] = useState<any>(null);
  const [selectedSite, setSelectedSite] = useState<RANSite | null>(null);

  function openSiteForIncident(inc: Incident) {
    const site = ranSites.find(s => s.id === inc.site);
    if (site) setSelectedSite(site);
  }

  useEffect(() => {
    const t = setInterval(() => {
      setAutoResolveRate(r => Math.min(100, r + (Math.random() > 0.8 ? 1 : 0)));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const autoResolved = incidents.filter(i => i.autoResolved).length;
  const p1Count = incidents.filter(i => i.severity === 'P1').length;
  const openCount = incidents.filter(i => i.status === 'open' || i.status === 'in_progress' || i.status === 'escalated').length;

  return (
    <div className="space-y-6">
      {drill && <UniversalDrilldown config={drill} onClose={() => setDrill(null)} />}
      <SiteDetailSheet site={selectedSite} onClose={() => setSelectedSite(null)} />

      {/* KPI Row — all 4 cards clickable */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard
          label="MTTD"
          value={0.8}
          unit="min"
          highlight="↑ 96% vs 18 min baseline"
          sub="AI real-time detection"
          color="#00D4FF"
          onClick={() => setDrill(dd_mttd)}
        />
        <KPICard
          label="MTTR"
          value={8.4}
          unit="min"
          highlight="↑ 93% vs 127 min baseline"
          sub="Agentic auto-resolution"
          color="#00FF88"
          onClick={() => setDrill(dd_mttr)}
        />
        <KPICard
          label="Auto-Resolve Rate"
          value={autoResolveRate}
          unit="%"
          highlight="↑ +56pp vs manual ops"
          sub="No human touch required"
          color="#9B59FF"
          onClick={() => setDrill(dd_autoResolve)}
        />
        <KPICard
          label="Active P1 Incidents"
          value={p1Count}
          highlight={`${openCount} total open incidents`}
          sub="Click to see P1 analysis"
          color="#EE0000"
          onClick={() => setDrill(dd_p1Count)}
        />
      </div>

      {/* Auto-resolution banner */}
      <div
        className="rounded-lg p-4 flex items-center justify-between cursor-pointer transition-all"
        style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.2)' }}
        onClick={() => setDrill(dd_openIncidents)}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,255,136,0.09)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,255,136,0.05)'; }}
      >
        <div className="flex items-center gap-4">
          <div className="text-3xl">🤖</div>
          <div>
            <div className="font-display font-bold text-base text-[#00FF88]">AI Auto-Resolution Active</div>
            <div className="text-xs font-mono text-[#8B9BB4]">{autoResolved} of {incidents.length} recent incidents resolved without human intervention</div>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display font-bold text-2xl text-[#00FF88]">{autoResolveRate}%</div>
          <div className="text-[10px] font-mono text-[#4A5568]">Auto-resolve rate — click for trend</div>
        </div>
      </div>

      {/* Charts + Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Resolution Trend — clickable */}
        <ClickablePanel className="lg:col-span-2" onClick={() => setDrill(dd_resolutionTrend)} accentColor="#00FF88">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-base text-white">Manual vs Auto Resolution Trend</h3>
            <span className="text-[9px] font-mono text-[#00FF88] opacity-60">↗ drill down</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">7-day trend — AI automation displacing manual effort</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={resolutionTrendData} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="day" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="manual" stackId="a" fill="#EE0000" fillOpacity={0.7} name="Manual" radius={[0, 0, 0, 0]} />
              <Bar dataKey="auto" stackId="a" fill="#00FF88" fillOpacity={0.8} name="Auto-Resolved" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ClickablePanel>

        {/* Agentic Workflow — clickable */}
        <ClickablePanel onClick={() => setDrill(dd_agenticWorkflow)} accentColor="#9B59FF">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-sm text-white">Agentic Resolution Workflow</h3>
            <span className="text-[9px] font-mono text-[#9B59FF] opacity-60">↗</span>
          </div>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Live: INC-4820 Delhi</p>
          <div className="space-y-2">
            {workflowSteps.map((step) => (
              <div key={step.step} className="flex items-start gap-2">
                <div className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-mono font-bold mt-0.5
                  ${step.status === 'done' ? 'bg-[rgba(0,255,136,0.2)] text-[#00FF88] border border-[rgba(0,255,136,0.3)]'
                    : step.status === 'active' ? 'bg-[rgba(0,212,255,0.2)] text-[#00D4FF] border border-[rgba(0,212,255,0.5)]'
                    : 'bg-[#1E2936] text-[#4A5568] border border-[#2D3F55]'}`}
                  style={step.status === 'active' ? { boxShadow: '0 0 8px rgba(0,212,255,0.4)', animation: 'pulse-dot 2s infinite' } : undefined}
                >
                  {step.status === 'done' ? '✓' : step.step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-mono font-bold text-[#F0F4F8] truncate">{step.title}</span>
                    <span className="text-[9px] font-mono text-[#4A5568] shrink-0">{step.time}</span>
                  </div>
                  <div className="text-[9px] font-mono text-[#4A5568] leading-tight">{step.desc}</div>
                  <div className="text-[9px] font-mono text-[#9B59FF] mt-0.5">◈ {step.agent}</div>
                </div>
              </div>
            ))}
          </div>
        </ClickablePanel>
      </div>

      {/* Incident Table — clickable header */}
      <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <div className="px-4 py-3 border-b border-[#1E2936] flex items-center justify-between cursor-pointer"
          onClick={() => setDrill(dd_incidentTable)}
          style={{ userSelect: 'none' }}>
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-base text-white">Active & Recent Incidents</h3>
            <span className="text-[9px] font-mono text-[#FFB800] opacity-60">↗ drill down</span>
          </div>
          <div className="flex gap-3">
            {Object.entries(statusConfig).map(([key, val]) => (
              <div key={key} className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: val.color }} />
                <span className="text-[10px] font-mono" style={{ color: val.color }}>{incidents.filter(i => i.status === key).length}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-[#1E2936]">
                {['INC ID', 'Site', 'Type', 'Severity', 'Status', 'TTD', 'MTTM', 'MTTR', 'AI Action', 'Progress'].map(h => (
                  <th key={h} className="text-left py-2 px-3 text-[#4A5568] uppercase tracking-wider text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => {
                const sc = statusConfig[inc.status];
                return (
                  <tr key={inc.id}
                    className="border-b border-[#0D1117] hover:bg-[rgba(255,255,255,0.02)] cursor-pointer transition-colors"
                    onClick={() => setSelectedInc(inc === selectedInc ? null : inc)}
                    title="Click to expand · Click 'Open Full RCA' for site detail"
                  >
                    <td className="py-2.5 px-3 text-[#00D4FF] font-bold">{inc.id}</td>
                    <td className="py-2.5 px-3 text-[#F0F4F8]">{inc.site}<span className="text-[#4A5568] ml-1">{inc.city}</span></td>
                    <td className="py-2.5 px-3 text-[#8B9BB4]">{inc.type}</td>
                    <td className="py-2.5 px-3"><span className="font-bold" style={{ color: sevColor[inc.severity] }}>{inc.severity}</span></td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px]" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}30` }}>
                        {sc.label}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#00FF88]">{inc.ttd}</td>
                    <td className="py-2.5 px-3 text-[#8B9BB4]">{inc.ttm}</td>
                    <td className="py-2.5 px-3 text-[#8B9BB4]">{inc.ttr}</td>
                    <td className="py-2.5 px-3 text-[#4A5568] max-w-[240px] truncate">{inc.aiAction}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-[#1E2936] rounded-full h-1.5">
                          <div className="h-1.5 rounded-full transition-all duration-500"
                            style={{
                              width: `${inc.progress}%`,
                              background: inc.progress === 100 ? '#00FF88' : '#00D4FF',
                              boxShadow: inc.progress === 100 ? '0 0 4px #00FF88' : '0 0 4px #00D4FF',
                            }} />
                        </div>
                        <span className="text-[#4A5568]">{inc.progress}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Expanded incident detail */}
        {selectedInc && (
          <div className="mx-4 mb-4 mt-2 p-4 rounded-lg" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono font-bold text-[#00D4FF]">{selectedInc.id}</span>
              <span className="text-xs font-mono text-[#4A5568]">—</span>
              <span className="text-xs font-mono text-[#F0F4F8]">{selectedInc.type} @ {selectedInc.site} ({selectedInc.city})</span>
              <button
                onClick={e => { e.stopPropagation(); openSiteForIncident(selectedInc); }}
                className="ml-auto text-[10px] font-mono px-3 py-1.5 rounded border transition-all"
                style={{ background: 'rgba(155,89,255,0.1)', border: '1px solid rgba(155,89,255,0.3)', color: '#9B59FF' }}
              >
                🤖 Open Full RCA →
              </button>
            </div>
            <div className="p-3 rounded font-mono text-[11px]" style={{ background: '#080B0F', border: '1px solid #1E2936' }}>
              <div className="text-[#4A5568] mb-1 text-[9px]">// AI Resolution Log</div>
              <div className="text-[#9B59FF]">[GenAI-RCA] Root cause identified: {selectedInc.type}</div>
              <div className="text-[#00D4FF] mt-1">[Agentic] Action selected: {selectedInc.aiAction}</div>
              <div className="text-[#00FF88] mt-1">[Status] Resolution progress: {selectedInc.progress}% — TTR: {selectedInc.ttr}</div>
            </div>
            <div className="mt-2 text-[9px] font-mono text-[#4A5568]">
              💡 Click "Open Full RCA" to get live AI diagnosis, KPI history, alarms and remediation chat for this site
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
