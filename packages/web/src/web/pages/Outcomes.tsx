import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { MetricDrilldown } from '../components/MetricDrilldown';
import { MTTRDrilldown } from '../components/MTTRDrilldown';
import { MethodologyModal } from '../components/MethodologyModal';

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

const outcomeMetrics = [
  {
    category: 'Incident Management',
    metrics: [
      { name: 'MTTD', before: '18 min', after: '< 1 min', improvement: '96%', color: '#00FF88', unit: 'min', bVal: 18, aVal: 0.8, clickable: true },
      { name: 'MTTR', before: '127 min', after: '8.4 min', improvement: '93%', color: '#00FF88', unit: 'min', bVal: 127, aVal: 8.4, clickable: true },
      { name: 'Auto-Resolution Rate', before: '22%', after: '78%', improvement: '+56pp', color: '#00D4FF', unit: '%', bVal: 22, aVal: 78, clickable: true },
      { name: 'P1 Incidents/Month', before: '84', after: '31', improvement: '63%', color: '#EE0000', unit: 'count', bVal: 84, aVal: 31, clickable: true },
    ]
  },
  {
    category: 'Network Performance',
    metrics: [
      { name: 'Network Uptime', before: '98.7%', after: '99.82%', improvement: '+1.12pp', color: '#00FF88', unit: '%', bVal: 98.7, aVal: 99.82, clickable: true },
      { name: 'Avg Latency', before: '38 ms', after: '11 ms', improvement: '71%', color: '#00D4FF', unit: 'ms', bVal: 38, aVal: 11, clickable: false },
      { name: 'Throughput', before: '420 Mbps', after: '678 Mbps', improvement: '61%', color: '#9B59FF', unit: 'Mbps', bVal: 420, aVal: 678, clickable: false },
      { name: 'Predicted Faults Prevented', before: '0', after: '340/yr', improvement: '340 avoided', color: '#FFB800', unit: '', bVal: 0, aVal: 340, clickable: false },
    ]
  },
  {
    category: 'Customer Experience',
    metrics: [
      { name: 'NPS Score', before: '51', after: '67', improvement: '+31%', color: '#00FF88', unit: '', bVal: 51, aVal: 67, clickable: true },
      { name: 'CSAT', before: '3.8/5', after: '4.3/5', improvement: '+13%', color: '#00D4FF', unit: '/5', bVal: 3.8, aVal: 4.3, clickable: false },
      { name: 'Churn Rate', before: '1.9%', after: '1.2%', improvement: '37%↓', color: '#00FF88', unit: '%', bVal: 1.9, aVal: 1.2, clickable: true },
      { name: 'Complaint Volume', before: '744/mo', after: '312/mo', improvement: '58%↓', color: '#00D4FF', unit: '', bVal: 744, aVal: 312, clickable: false },
    ]
  },
  {
    category: 'Operational Efficiency',
    metrics: [
      { name: 'NOC FTE Hours Saved', before: '0', after: '840 hr/mo', improvement: '~5 FTE equiv.', color: '#9B59FF', unit: 'hrs', bVal: 0, aVal: 840, clickable: true },
      { name: 'Truck Rolls Avoided', before: '0', after: '42/mo', improvement: '₹18L/mo saved', color: '#FFB800', unit: 'rolls', bVal: 0, aVal: 42, clickable: false },
      { name: 'Mean Alarm Noise Reduction', before: '100%', after: '23%', improvement: '77% filtered', color: '#EE0000', unit: '%', bVal: 100, aVal: 23, clickable: false },
      { name: 'Capacity Plan Lead Time', before: '14 days', after: '< 1 hr', improvement: '99%', color: '#00D4FF', unit: '', bVal: 14, aVal: 0.04, clickable: false },
    ]
  },
];

const roiData = [
  { month: 'M1', savings: 12, costs: 18, net: -6 },
  { month: 'M2', savings: 22, costs: 15, net: 7 },
  { month: 'M3', savings: 35, costs: 14, net: 21 },
  { month: 'M4', savings: 48, costs: 12, net: 36 },
  { month: 'M5', savings: 58, costs: 11, net: 47 },
  { month: 'M6', savings: 71, costs: 11, net: 60 },
  { month: 'M7', savings: 82, costs: 10, net: 72 },
  { month: 'M8', savings: 91, costs: 10, net: 81 },
  { month: 'M9', savings: 103, costs: 10, net: 93 },
  { month: 'M10', savings: 115, costs: 10, net: 105 },
  { month: 'M11', savings: 124, costs: 9, net: 115 },
  { month: 'M12', savings: 138, costs: 9, net: 129 },
];

const monthlyImprovementData = [
  { month: 'Jan', mttr: 127, incidents: 84, uptime: 98.7 },
  { month: 'Feb', mttr: 98, incidents: 71, uptime: 98.9 },
  { month: 'Mar', mttr: 72, incidents: 62, uptime: 99.1 },
  { month: 'Apr', mttr: 45, incidents: 53, uptime: 99.3 },
  { month: 'May', mttr: 28, incidents: 44, uptime: 99.5 },
  { month: 'Jun', mttr: 18, incidents: 38, uptime: 99.6 },
  { month: 'Jul', mttr: 12, incidents: 35, uptime: 99.7 },
  { month: 'Aug', mttr: 8.4, incidents: 31, uptime: 99.82 },
];

const roiSummary = [
  { label: 'Annual Cost Savings', value: '₹4.2 Cr', color: '#00FF88', sub: 'Opex reduction' },
  { label: 'Revenue Protected', value: '₹12.8 Cr', color: '#00D4FF', sub: 'Churn prevention' },
  { label: 'ROI', value: '340%', color: '#9B59FF', sub: '12-month return' },
  { label: 'Payback Period', value: '4 months', color: '#FFB800', sub: 'Break-even point' },
];

export function Outcomes() {
  const [activeCategory, setActiveCategory] = useState(0);
  const [drilldownMetric, setDrilldownMetric] = useState<string | null>(null);
  const [mttrOpen, setMttrOpen] = useState(false);
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  function handleMetricClick(name: string, clickable: boolean) {
    if (!clickable) return;
    if (name === 'MTTR') {
      setMttrOpen(true);
    } else {
      setDrilldownMetric(name);
    }
  }

  return (
    <div className="space-y-6">
      {/* Modals */}
      {mttrOpen && <MTTRDrilldown metric="MTTR" onClose={() => setMttrOpen(false)} />}
      {drilldownMetric && <MetricDrilldown metricName={drilldownMetric} onClose={() => setDrilldownMetric(null)} />}
      {methodologyOpen && <MethodologyModal onClose={() => setMethodologyOpen(false)} />}

      {/* ROI Summary */}
      <div className="flex items-center justify-between mb-0">
        <div /> {/* spacer */}
        <button
          onClick={() => setMethodologyOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded text-[11px] font-mono font-bold transition-all"
          style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.25)', color: '#00D4FF' }}
        >
          <span>⊕</span> How are these calculated?
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {roiSummary.map((r, i) => (
          <div key={i} className="rounded-lg p-4" style={{ background: '#0D1117', border: `1px solid ${r.color}25` }}>
            <div className="text-[10px] font-mono text-[#4A5568] uppercase mb-2">{r.label}</div>
            <div className="font-display font-bold text-2xl mb-1" style={{ color: r.color }}>{r.value}</div>
            <div className="text-[10px] font-mono text-[#8B9BB4]">{r.sub}</div>
          </div>
        ))}
      </div>

      {/* ROI + Improvement Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <h3 className="font-display font-bold text-base text-white mb-1">12-Month ROI Trajectory</h3>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Cumulative savings vs AI platform costs (₹ Lakhs/month)</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={roiData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="savings" fill="#00FF88" fillOpacity={0.7} name="Savings (₹L)" radius={[2,2,0,0]} />
              <Bar dataKey="costs" fill="#EE0000" fillOpacity={0.6} name="AI Platform Cost (₹L)" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 flex gap-4">
            <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-[#00FF88] rounded"/><span className="text-[10px] font-mono text-[#8B9BB4]">Savings</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-[#EE0000] rounded"/><span className="text-[10px] font-mono text-[#8B9BB4]">AI Platform Cost</span></div>
          </div>
        </div>

        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <h3 className="font-display font-bold text-base text-white mb-1">KPI Improvement Over Time</h3>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">MTTR (min) and P1 incident count — post AI deployment</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={monthlyImprovementData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <YAxis stroke="#1E2936" tick={{ fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="mttr" stroke="#EE0000" strokeWidth={2} dot={{ r: 3, fill: '#EE0000' }} name="MTTR (min)" />
              <Line type="monotone" dataKey="incidents" stroke="#FFB800" strokeWidth={2} dot={{ r: 3, fill: '#FFB800' }} name="P1 Incidents" />
              <Line type="monotone" dataKey="uptime" stroke="#00FF88" strokeWidth={2} dot={{ r: 3, fill: '#00FF88' }} name="Uptime %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <div className="flex border-b border-[#1E2936]">
          {outcomeMetrics.map((cat, i) => (
            <button
              key={i}
              onClick={() => setActiveCategory(i)}
              className="px-4 py-3 text-[11px] font-mono font-bold transition-all"
              style={{
                color: activeCategory === i ? '#EE0000' : '#4A5568',
                background: activeCategory === i ? 'rgba(238,0,0,0.08)' : 'transparent',
                borderBottom: activeCategory === i ? '2px solid #EE0000' : '2px solid transparent',
              }}
            >
              {cat.category}
            </button>
          ))}
        </div>
        <div className="p-4">
          <div className="text-[10px] font-mono text-[#4A5568] mb-3 flex items-center gap-2">
            <span className="text-[#00D4FF]">◈</span>
            Click on highlighted metrics to drill into details, trend analysis, and AI insights
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {outcomeMetrics[activeCategory].metrics.map((m, i) => (
              <div
                key={i}
                onClick={() => handleMetricClick(m.name, m.clickable)}
                className="p-4 rounded-lg transition-all duration-200"
                style={{
                  background: '#141A22',
                  border: m.clickable ? `1px solid ${m.color}30` : '1px solid #1E2936',
                  cursor: m.clickable ? 'pointer' : 'default',
                  boxShadow: m.clickable ? `0 0 0 0 ${m.color}00` : 'none',
                }}
                onMouseEnter={e => {
                  if (m.clickable) {
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 0 20px ${m.color}20`;
                    (e.currentTarget as HTMLElement).style.borderColor = `${m.color}60`;
                  }
                }}
                onMouseLeave={e => {
                  if (m.clickable) {
                    (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                    (e.currentTarget as HTMLElement).style.borderColor = `${m.color}30`;
                  }
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#F0F4F8]">{m.name}</span>
                  <div className="flex items-center gap-2">
                    {m.clickable && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded" style={{ color: m.color, background: `${m.color}15`, border: `1px solid ${m.color}30` }}>
                        ↗ DRILL DOWN
                      </span>
                    )}
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded" style={{ color: m.color, background: `${m.color}15`, border: `1px solid ${m.color}30` }}>
                      {m.improvement}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div>
                    <div className="text-[10px] font-mono text-[#4A5568] mb-1">BEFORE</div>
                    <div className="font-display font-bold text-xl text-[#EE0000]">{m.before}</div>
                  </div>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 h-px bg-gradient-to-r from-[#EE0000] to-transparent" />
                    <span className="text-[#4A5568] text-sm">→</span>
                    <div className="flex-1 h-px bg-gradient-to-l from-[#00FF88] to-transparent" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-[#4A5568] mb-1">AFTER AI</div>
                    <div className="font-display font-bold text-xl" style={{ color: m.color }}>{m.after}</div>
                  </div>
                </div>
                {m.bVal > 0 && m.aVal > 0 && (
                  <div className="mt-3">
                    <div className="relative w-full bg-[#1E2936] rounded-full h-2">
                      <div className="absolute left-0 top-0 h-2 rounded-full bg-[#EE0000] opacity-20" style={{ width: '100%' }} />
                      <div className="absolute left-0 top-0 h-2 rounded-full transition-all duration-700"
                        style={{
                          width: m.name.includes('Rate') || m.name.includes('NPS') || m.name.includes('Throughput') || m.name.includes('Uptime') || m.name.includes('CSAT')
                            ? `${Math.min(100, (m.aVal / Math.max(m.bVal, m.aVal)) * 100)}%`
                            : `${Math.min(100, (m.aVal / m.bVal) * 100)}%`,
                          background: m.color,
                          boxShadow: `0 0 6px ${m.color}60`,
                        }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="rounded-lg p-6" style={{ background: 'linear-gradient(135deg, rgba(238,0,0,0.05), rgba(0,212,255,0.05))', border: '1px solid rgba(238,0,0,0.2)' }}>
        <div className="flex items-start gap-6">
          <div className="text-4xl">🎯</div>
          <div className="flex-1">
            <h3 className="font-display font-bold text-xl text-white mb-2">Business Case Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div>
                <div className="text-[#EE0000] font-bold mb-1">NETWORK RESILIENCE</div>
                <div className="text-[#8B9BB4] space-y-0.5">
                  <div>• 99.82% uptime (↑ from 98.7%)</div>
                  <div>• 340 faults prevented annually</div>
                  <div>• P1 incidents reduced 63%</div>
                  <div>• Mean MTTR: 8.4 min (was 127 min)</div>
                </div>
              </div>
              <div>
                <div className="text-[#00D4FF] font-bold mb-1">CUSTOMER IMPACT</div>
                <div className="text-[#8B9BB4] space-y-0.5">
                  <div>• NPS: 51 → 67 (+31%)</div>
                  <div>• Churn: 1.9% → 1.2% (-37%)</div>
                  <div>• Complaint volume down 58%</div>
                  <div>• Revenue at risk: -₹12.8 Cr/yr</div>
                </div>
              </div>
              <div>
                <div className="text-[#00FF88] font-bold mb-1">OPERATIONAL VALUE</div>
                <div className="text-[#8B9BB4] space-y-0.5">
                  <div>• ₹4.2 Cr annual opex savings</div>
                  <div>• 840 FTE hours saved/month</div>
                  <div>• 42 truck rolls avoided/month</div>
                  <div>• ROI: 340% in 12 months</div>
                </div>
              </div>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <div className="font-display font-bold text-4xl text-[#00FF88]">₹17 Cr</div>
            <div className="text-xs font-mono text-[#4A5568]">Total annual value</div>
            <div className="text-xs font-mono text-[#00FF88] mt-1">Powered by Red Hat AI</div>
          </div>
        </div>
      </div>
    </div>
  );
}
