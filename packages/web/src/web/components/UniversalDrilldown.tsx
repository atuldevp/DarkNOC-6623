import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell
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

interface DDConfig {
  title: string;
  subtitle: string;
  color: string;
  insight: string;
  breakdown: { label: string; value: string; delta: string; sub?: string }[];
  chartData: any[];
  chartType: 'line' | 'bar' | 'area';
  chartKey: string;
  chartLabel: string;
  extraChartKey?: string;
}

function Chart({ config }: { config: DDConfig }) {
  const { chartData, chartType, chartKey, chartLabel, color, extraChartKey } = config;
  const secondaryColor = color === '#EE0000' ? '#FFB800' : color === '#00FF88' ? '#00D4FF' : '#9B59FF';

  const axisProps = {
    stroke: '#1E2936',
    tick: { fill: '#4A5568', fontSize: 9, fontFamily: 'JetBrains Mono' },
  };

  if (chartType === 'line') {
    return (
      <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 0, left: -10 }}>
        <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
        <XAxis dataKey={chartLabel} {...axisProps} />
        <YAxis {...axisProps} />
        <Tooltip content={<CT />} />
        <Line type="monotone" dataKey={chartKey} stroke={color} strokeWidth={2.5} dot={{ r: 3, fill: color }} name={chartKey} />
        {extraChartKey && <Line type="monotone" dataKey={extraChartKey} stroke={secondaryColor} strokeDasharray="5 3" strokeWidth={1.5} dot={false} name={extraChartKey} />}
        {/* auto detect 'target'/'threshold'/'industry'/'baseline' keys */}
        {chartData[0] && Object.keys(chartData[0]).filter(k => ['target','threshold','industry','baseline','capacity'].includes(k)).map(k => (
          <Line key={k} type="monotone" dataKey={k} stroke="#4A5568" strokeDasharray="5 3" strokeWidth={1.5} dot={false} name={k} />
        ))}
      </LineChart>
    );
  }

  if (chartType === 'area') {
    return (
      <AreaChart data={chartData} margin={{ top: 5, right: 20, bottom: 0, left: -10 }}>
        <defs>
          <linearGradient id="ddGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
        <XAxis dataKey={chartLabel} {...axisProps} interval={chartData.length > 12 ? 3 : 0} />
        <YAxis {...axisProps} />
        <Tooltip content={<CT />} />
        {chartData[0] && Object.keys(chartData[0]).filter(k => ['threshold','capacity','baseline'].includes(k)).map(k => (
          <ReferenceLine key={k} y={chartData[0][k]} stroke="#EE0000" strokeDasharray="4 2" label={{ value: k, fill: '#EE0000', fontSize: 9 }} />
        ))}
        <Area type="monotone" dataKey={chartKey} stroke={color} strokeWidth={2} fill="url(#ddGrad)" name={chartKey} />
        {extraChartKey && <Area type="monotone" dataKey={extraChartKey} stroke={secondaryColor} fill="none" strokeWidth={1.5} strokeDasharray="4 2" name={extraChartKey} />}
      </AreaChart>
    );
  }

  // bar
  return (
    <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 0, left: -10 }}>
      <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
      <XAxis dataKey={chartLabel} {...axisProps} />
      <YAxis {...axisProps} />
      <Tooltip content={<CT />} />
      {chartData[0] && Object.keys(chartData[0]).filter(k => ['threshold'].includes(k)).map(k => (
        <ReferenceLine key={k} y={chartData[0][k]} stroke="#FFB800" strokeDasharray="4 2" />
      ))}
      <Bar dataKey={chartKey} name={chartKey} radius={[3, 3, 0, 0]}>
        {chartData.map((_: any, i: number) => (
          <Cell key={i} fill={color} fillOpacity={0.75} />
        ))}
      </Bar>
      {extraChartKey && (
        <Bar dataKey={extraChartKey} name={extraChartKey} radius={[3, 3, 0, 0]}>
          {chartData.map((_: any, i: number) => (
            <Cell key={i} fill={secondaryColor} fillOpacity={0.6} />
          ))}
        </Bar>
      )}
    </BarChart>
  );
}

export function UniversalDrilldown({ config, onClose }: { config: DDConfig; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(8,11,15,0.88)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl"
        style={{ background: '#0D1117', border: `1px solid ${config.color}40`, boxShadow: `0 0 60px ${config.color}18` }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2936] sticky top-0 z-10"
          style={{ background: '#0D1117' }}>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full" style={{ background: config.color, boxShadow: `0 0 8px ${config.color}` }} />
              <h2 className="font-display font-bold text-xl text-white">{config.title}</h2>
            </div>
            <p className="text-[10px] font-mono text-[#4A5568] mt-0.5">{config.subtitle}</p>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-[#4A5568] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-colors font-mono text-sm">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Chart */}
          <div className="rounded-lg p-4" style={{ background: '#141A22' }}>
            <p className="text-[10px] font-mono text-[#4A5568] uppercase tracking-wider mb-3">Trend / Distribution</p>
            <ResponsiveContainer width="100%" height={200}>
              <Chart config={config} />
            </ResponsiveContainer>
          </div>

          {/* AI Insight */}
          <div className="rounded-lg p-4" style={{ background: 'rgba(155,89,255,0.05)', border: '1px solid rgba(155,89,255,0.2)' }}>
            <div className="flex items-start gap-3">
              <span className="text-lg shrink-0">🤖</span>
              <div>
                <div className="text-[10px] font-mono text-[#9B59FF] font-bold mb-1">◈ AI INSIGHT — llama-3.3-70B on Red Hat Inference Server</div>
                <p className="text-xs font-mono text-[#8B9BB4] leading-relaxed">{config.insight}</p>
              </div>
            </div>
          </div>

          {/* Breakdown grid */}
          <div>
            <p className="text-[10px] font-mono text-[#4A5568] uppercase tracking-wider mb-3">Breakdown by Category</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {config.breakdown.map((b, i) => (
                <div key={i} className="p-3 rounded" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
                  <div className="text-[10px] font-mono text-[#4A5568] mb-1">{b.label}</div>
                  <div className="font-display font-bold text-lg" style={{ color: config.color }}>{b.value}</div>
                  <div className="text-[10px] font-mono text-[#00FF88] mt-0.5">{b.delta}</div>
                  {b.sub && <div className="text-[9px] font-mono text-[#4A5568] mt-0.5">{b.sub}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
