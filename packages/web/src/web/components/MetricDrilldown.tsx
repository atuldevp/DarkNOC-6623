import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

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

// Drill-down datasets per metric
const drilldownData: Record<string, {
  title: string;
  subtitle: string;
  color: string;
  chartType: 'line' | 'bar' | 'area';
  data: any[];
  insight: string;
  breakdown: { label: string; value: string; delta: string }[];
}> = {
  'MTTD': {
    title: 'Mean Time to Detect',
    subtitle: 'How quickly AI detects anomalies vs legacy polling',
    color: '#00FF88',
    chartType: 'line',
    data: [
      { month: 'Jan', mttd: 18, target: 5 }, { month: 'Feb', mttd: 14, target: 5 },
      { month: 'Mar', mttd: 9, target: 5 }, { month: 'Apr', mttd: 5, target: 5 },
      { month: 'May', mttd: 2.5, target: 5 }, { month: 'Jun', mttd: 1.2, target: 5 },
      { month: 'Jul', mttd: 0.9, target: 5 }, { month: 'Aug', mttd: 0.8, target: 5 },
    ],
    insight: 'AI multi-source telemetry correlation reduced MTTD from 18 minutes to under 1 minute. Real-time streaming vs 5-min polling cycles.',
    breakdown: [
      { label: 'Hardware Faults', value: '0.6 min', delta: '-97%' },
      { label: 'PRB Overload', value: '0.4 min', delta: '-98%' },
      { label: 'Handover Failures', value: '0.9 min', delta: '-95%' },
      { label: 'Software Crashes', value: '0.3 min', delta: '-99%' },
    ]
  },
  'MTTR': {
    title: 'Mean Time to Resolve',
    subtitle: 'End-to-end resolution time across all fault categories',
    color: '#00FF88',
    chartType: 'line',
    data: [
      { month: 'Jan', mttr: 127, target: 30 }, { month: 'Feb', mttr: 98, target: 30 },
      { month: 'Mar', mttr: 72, target: 30 }, { month: 'Apr', mttr: 45, target: 30 },
      { month: 'May', mttr: 28, target: 30 }, { month: 'Jun', mttr: 18, target: 30 },
      { month: 'Jul', mttr: 12, target: 30 }, { month: 'Aug', mttr: 8.4, target: 30 },
    ],
    insight: 'Agentic AI executes remediation runbooks automatically for 78% of incidents. Remaining 22% (hardware faults) still require field dispatch, driving residual 142-min MTTR for that subset.',
    breakdown: [
      { label: 'Software/Config Faults', value: '3.2 min', delta: '-97% via AI auto-fix' },
      { label: 'PRB/Traffic Issues', value: '8.1 min', delta: '-94% via load balance' },
      { label: 'RF/Antenna Faults', value: '42 min', delta: '-67% via remote tuning' },
      { label: 'Hardware Faults', value: '142 min', delta: 'Field dispatch required' },
    ]
  },
  'Auto-Resolution Rate': {
    title: 'Auto-Resolution Rate',
    subtitle: 'Percentage of incidents closed without human intervention',
    color: '#00D4FF',
    chartType: 'bar',
    data: [
      { month: 'Jan', auto: 22, manual: 78 }, { month: 'Feb', auto: 31, manual: 69 },
      { month: 'Mar', auto: 42, manual: 58 }, { month: 'Apr', auto: 54, manual: 46 },
      { month: 'May', auto: 63, manual: 37 }, { month: 'Jun', auto: 70, manual: 30 },
      { month: 'Jul', auto: 75, manual: 25 }, { month: 'Aug', auto: 78, manual: 22 },
    ],
    insight: 'Agentic AI now auto-resolves 78% of all incidents. Target is 85% by Q4 via additional runbook coverage for RF antenna faults.',
    breakdown: [
      { label: 'PRB Overload', value: '100%', delta: 'Full auto-resolve' },
      { label: 'Handover Failure', value: '100%', delta: 'Full auto-resolve' },
      { label: 'Software Crash', value: '100%', delta: 'Full auto-resolve' },
      { label: 'VSWR/RF Faults', value: '34%', delta: 'Partial — improving' },
      { label: 'Hardware Faults', value: '0%', delta: 'Requires field dispatch' },
    ]
  },
  'P1 Incidents/Month': {
    title: 'P1 Incidents per Month',
    subtitle: 'Priority-1 network-affecting incidents requiring immediate action',
    color: '#EE0000',
    chartType: 'area',
    data: [
      { month: 'Jan', p1: 84, predicted: 0 }, { month: 'Feb', p1: 71, predicted: 8 },
      { month: 'Mar', p1: 62, predicted: 15 }, { month: 'Apr', p1: 53, predicted: 22 },
      { month: 'May', p1: 44, predicted: 31 }, { month: 'Jun', p1: 38, predicted: 38 },
      { month: 'Jul', p1: 35, predicted: 42 }, { month: 'Aug', p1: 31, predicted: 48 },
    ],
    insight: 'P1 reduction driven by predictive fault prevention. AI is now intercepting 48 faults/month before they become P1 incidents — each intercepted fault saves avg 127 min of resolution time.',
    breakdown: [
      { label: 'Faults Prevented (AI prediction)', value: '48/mo', delta: '↑ vs 0 at baseline' },
      { label: 'Remaining P1s', value: '31/mo', delta: '-63% vs baseline' },
      { label: 'Avg P1 Duration', value: '34 min', delta: '-89% (was 5.5h)' },
      { label: 'SLA Breaches', value: '2/mo', delta: '-91% (was 23/mo)' },
    ]
  },
  'Network Uptime': {
    title: 'Network Uptime',
    subtitle: 'Aggregate uptime across all 100 RAN sites',
    color: '#00FF88',
    chartType: 'line',
    data: Array.from({ length: 8 }, (_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'][i],
      uptime: parseFloat((98.7 + i * 0.16).toFixed(2)),
      target: 99.5,
    })),
    insight: 'Every 0.1% improvement in uptime = ~8.7h less downtime/year/site = ~₹14L revenue protection across the network.',
    breakdown: [
      { label: 'Planned Maintenance', value: '0.08%', delta: 'Reduced via AI scheduling' },
      { label: 'Unplanned Outages', value: '0.10%', delta: '-89% vs baseline' },
      { label: 'Degraded Service', value: '0.12%', delta: '-72% via proactive action' },
      { label: 'Sites at 100% Uptime', value: '68/100', delta: 'vs 41/100 baseline' },
    ]
  },
  'NPS Score': {
    title: 'Net Promoter Score',
    subtitle: 'Customer loyalty score across all subscriber segments',
    color: '#00FF88',
    chartType: 'line',
    data: [
      { month: 'Jan', nps: 51, industry: 45 }, { month: 'Feb', nps: 53, industry: 45 },
      { month: 'Mar', nps: 56, industry: 46 }, { month: 'Apr', nps: 59, industry: 46 },
      { month: 'May', nps: 62, industry: 47 }, { month: 'Jun', nps: 64, industry: 47 },
      { month: 'Jul', nps: 66, industry: 47 }, { month: 'Aug', nps: 67, industry: 48 },
    ],
    insight: 'NPS improvement tightly correlated with reduction in complaint volume (-58%) and faster issue resolution. Enterprise 5G segment leads at NPS 74.',
    breakdown: [
      { label: 'Enterprise 5G', value: 'NPS 74', delta: '+23 from baseline' },
      { label: 'Consumer 5G', value: 'NPS 68', delta: '+17 from baseline' },
      { label: 'Consumer 4G', value: 'NPS 55', delta: '+11 from baseline' },
      { label: 'Industry Avg', value: 'NPS 48', delta: '+19 ahead of peers' },
    ]
  },
  'Churn Rate': {
    title: 'Subscriber Churn Rate',
    subtitle: 'Monthly churn across all customer segments',
    color: '#00FF88',
    chartType: 'area',
    data: [
      { month: 'Jan', churn: 1.9, industry: 2.4 }, { month: 'Feb', churn: 1.8, industry: 2.3 },
      { month: 'Mar', churn: 1.7, industry: 2.3 }, { month: 'Apr', churn: 1.6, industry: 2.2 },
      { month: 'May', churn: 1.5, industry: 2.2 }, { month: 'Jun', churn: 1.4, industry: 2.1 },
      { month: 'Jul', churn: 1.3, industry: 2.1 }, { month: 'Aug', churn: 1.2, industry: 2.0 },
    ],
    insight: 'Churn reduction primarily driven by proactive outreach — AI identifies at-risk customers based on network experience degradation before they call to complain.',
    breakdown: [
      { label: 'Network-quality churn prevented', value: '2,400 subs/mo', delta: 'ARPU: ₹450/sub' },
      { label: 'Revenue protected', value: '₹1.08 Cr/mo', delta: 'vs baseline churn rate' },
      { label: 'Proactive outreach rate', value: '94%', delta: 'AI identifies at-risk' },
      { label: 'Churn vs Industry', value: '0.8% better', delta: 'Competitive advantage' },
    ]
  },
  'NOC FTE Hours Saved': {
    title: 'NOC FTE Hours Saved',
    subtitle: 'Engineer hours reclaimed from manual alarm handling',
    color: '#9B59FF',
    chartType: 'bar',
    data: [
      { month: 'Jan', saved: 120, total: 1200 }, { month: 'Feb', saved: 210, total: 1200 },
      { month: 'Mar', saved: 340, total: 1200 }, { month: 'Apr', saved: 480, total: 1200 },
      { month: 'May', saved: 580, total: 1200 }, { month: 'Jun', saved: 670, total: 1200 },
      { month: 'Jul', saved: 760, total: 1200 }, { month: 'Aug', saved: 840, total: 1200 },
    ],
    insight: '840 hrs/month = ~5 FTE equivalents. These engineers are now redeployed to proactive network quality improvement and capacity planning.',
    breakdown: [
      { label: 'Alarm triage & correlation', value: '340 hrs/mo', delta: 'Fully automated' },
      { label: 'L1 incident handling', value: '280 hrs/mo', delta: 'Automated by AI agents' },
      { label: 'Report generation', value: '120 hrs/mo', delta: 'AI auto-generated' },
      { label: 'Shift handover notes', value: '100 hrs/mo', delta: 'GenAI summarization' },
    ]
  },
};

interface Props {
  metricName: string;
  onClose: () => void;
}

export function MetricDrilldown({ metricName, onClose }: Props) {
  const data = drilldownData[metricName];
  if (!data) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(8,11,15,0.85)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl"
        style={{ background: '#0D1117', border: `1px solid ${data.color}30`, boxShadow: `0 0 60px ${data.color}15` }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2936]">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full" style={{ background: data.color, boxShadow: `0 0 8px ${data.color}` }} />
              <h2 className="font-display font-bold text-xl text-white">{data.title}</h2>
            </div>
            <p className="text-[10px] font-mono text-[#4A5568] mt-0.5">{data.subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-[#4A5568] hover:text-[#F0F4F8] hover:bg-[rgba(255,255,255,0.05)] transition-colors font-mono"
          >✕</button>
        </div>

        <div className="p-6 space-y-5">
          {/* Chart */}
          <div className="rounded-lg p-4" style={{ background: '#141A22' }}>
            <h3 className="font-mono text-xs font-bold text-[#8B9BB4] uppercase mb-3">8-Month Trend</h3>
            <ResponsiveContainer width="100%" height={180}>
              {data.chartType === 'bar' ? (
                <BarChart data={data.data} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                  <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip content={<CustomTooltip />} />
                  {data.data[0] && Object.keys(data.data[0]).filter(k => k !== 'month').map((key, i) => (
                    <Bar key={key} dataKey={key} fill={i === 0 ? data.color : '#EE0000'} fillOpacity={0.7} name={key} radius={[2,2,0,0]} stackId="a" />
                  ))}
                </BarChart>
              ) : data.chartType === 'area' ? (
                <AreaChart data={data.data} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="drillGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={data.color} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={data.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                  <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip content={<CustomTooltip />} />
                  {data.data[0] && Object.keys(data.data[0]).filter(k => k !== 'month').map((key, i) => (
                    <Area key={key} type="monotone" dataKey={key} stroke={i === 0 ? data.color : '#4A5568'} fill={i === 0 ? 'url(#drillGrad)' : 'none'} strokeWidth={i === 0 ? 2 : 1.5} strokeDasharray={i > 0 ? '4 2' : undefined} dot={false} name={key} />
                  ))}
                </AreaChart>
              ) : (
                <LineChart data={data.data} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                  <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip content={<CustomTooltip />} />
                  {data.data[0] && Object.keys(data.data[0]).filter(k => k !== 'month').map((key, i) => (
                    <Line key={key} type="monotone" dataKey={key} stroke={i === 0 ? data.color : '#4A5568'} strokeWidth={i === 0 ? 2.5 : 1.5} strokeDasharray={i > 0 ? '4 2' : undefined} dot={i === 0 ? { r: 3, fill: data.color } : false} name={key} />
                  ))}
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* AI Insight */}
          <div className="rounded-lg p-4" style={{ background: 'rgba(155,89,255,0.05)', border: '1px solid rgba(155,89,255,0.2)' }}>
            <div className="flex items-start gap-3">
              <span className="text-lg shrink-0">🤖</span>
              <div>
                <div className="text-[10px] font-mono text-[#9B59FF] font-bold mb-1">◈ AI INSIGHT — llama-3.3-70B</div>
                <p className="text-xs font-mono text-[#8B9BB4] leading-relaxed">{data.insight}</p>
              </div>
            </div>
          </div>

          {/* Breakdown */}
          <div>
            <h3 className="font-mono text-xs font-bold text-[#8B9BB4] uppercase mb-3">Breakdown by Category</h3>
            <div className="grid grid-cols-2 gap-3">
              {data.breakdown.map((b, i) => (
                <div key={i} className="p-3 rounded" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
                  <div className="text-[10px] font-mono text-[#4A5568] mb-1">{b.label}</div>
                  <div className="font-display font-bold text-lg" style={{ color: data.color }}>{b.value}</div>
                  <div className="text-[10px] font-mono text-[#00FF88] mt-0.5">{b.delta}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
