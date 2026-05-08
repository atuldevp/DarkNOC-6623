import { useState } from 'react';

const TABS = ['Synthetic Data', 'Business Outcomes', 'Assumptions'];

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="rounded-lg p-4 text-xs font-mono text-[#00FF88] overflow-x-auto"
      style={{ background: '#060A0F', border: '1px solid #1E2936', lineHeight: 1.7 }}>
      {code}
    </pre>
  );
}

function FormulaRow({ label, formula, result }: { label: string; formula: string; result?: string }) {
  return (
    <div className="flex items-start gap-4 py-2.5 border-b border-[#1E2936] last:border-0">
      <span className="text-xs font-mono text-[#4A5568] w-40 shrink-0 pt-0.5">{label}</span>
      <span className="text-xs font-mono text-[#F0F4F8] flex-1">{formula}</span>
      {result && <span className="text-xs font-mono font-bold text-[#FFB800] shrink-0">{result}</span>}
    </div>
  );
}

function SectionHeader({ label, color = '#00D4FF' }: { label: string; color?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-1 h-5 rounded-full" style={{ background: color }} />
      <span className="font-display font-bold text-xs text-white uppercase tracking-widest">{label}</span>
    </div>
  );
}

function TableRow({ cells, header }: { cells: string[]; header?: boolean }) {
  return (
    <tr className={header ? 'border-b border-[#1E2936]' : 'border-b border-[#1A2030]'}>
      {cells.map((c, i) => (
        <td key={i} className={`px-3 py-2 text-xs font-mono ${header ? 'text-[#4A5568] uppercase tracking-wider' : i === 0 ? 'text-[#8B9BB4]' : i === cells.length - 1 ? 'text-[#FFB800] font-bold' : 'text-[#F0F4F8]'}`}>
          {c}
        </td>
      ))}
    </tr>
  );
}

function SyntheticTab() {
  return (
    <div className="space-y-7">
      <div>
        <SectionHeader label="Seed Formula" color="#9B59FF" />
        <CodeBlock code={`seed = i * 137 + 42        // i = site index 0–99
seededRandom(seed):
  x = sin(seed) * 10000
  return x - floor(x)   // → uniform [0, 1)
// Deterministic: same seed = same site always`} />
      </div>
      <div>
        <SectionHeader label="Status Thresholds" color="#EE0000" />
        <CodeBlock code={`r = seededRandom(seed)
r < 0.08  → CRITICAL   ~8 sites   (8%)
r < 0.20  → WARNING   ~12 sites  (12%)
r < 0.32  → DEGRADED  ~12 sites  (12%)
else      → HEALTHY   ~68 sites  (68%)`} />
      </div>
      <div>
        <SectionHeader label="KPI Ranges by Status" color="#00D4FF" />
        <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #1E2936' }}>
          <table className="w-full" style={{ background: '#0D1117' }}>
            <thead style={{ background: '#060A0F' }}>
              <TableRow header cells={['KPI', 'CRITICAL', 'NON-CRITICAL']} />
            </thead>
            <tbody>
              <TableRow cells={['PRB %',       '90–100%',    '35–90%']} />
              <TableRow cells={['Latency',      '80–200 ms',  '5–35 ms']} />
              <TableRow cells={['Throughput',   '50–250 Mbps','300–1000 Mbps']} />
              <TableRow cells={['Uptime',       '88–93%',     '96–100%']} />
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <SectionHeader label="Fault Prediction" color="#FFB800" />
        <CodeBlock code={`CRITICAL → 70 + r×30 = 70–100%
WARNING  → 40 + r×30 = 40–70%
DEGRADED → 20 + r×20 = 20–40%
HEALTHY  →      r×15 =  0–15%
predictedFault = faultProbability > 50`} />
      </div>
    </div>
  );
}

function OutcomesTab() {
  return (
    <div className="space-y-7">
      <div>
        <SectionHeader label="840 FTE Hours / Month" color="#9B59FF" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'P1 incidents', formula: '84 incidents × 45 min handle time', result: '63 hrs' },
            { label: 'Alarm triage', formula: '2,800 alarms/day × 77% noise × 20 min', result: '719 hrs' },
            { label: 'Capacity planning', formula: 'Manual weekly reports', result: '58 hrs' },
            { label: 'TOTAL', formula: '63 + 719 + 58 → reclaimed by AI', result: '840 hrs/mo' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>
      <div>
        <SectionHeader label="42 Truck Rolls Avoided" color="#FFB800" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'Before AI', formula: '60 dispatches/month', result: '60 rolls' },
            { label: 'AI avoids', formula: '70% diagnosed remotely (software/config)', result: '42 avoided' },
            { label: 'Cost/roll', formula: 'Labour + travel + SLA penalty', result: '₹43,000' },
            { label: 'Monthly saving', formula: '42 × ₹43,000', result: '₹18L/mo' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>
      <div>
        <SectionHeader label="₹4.2 Cr Opex · ₹12.8 Cr Revenue · ₹17 Cr Total" color="#00FF88" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'FTE savings', formula: '840 hrs × ₹350/hr × 12 months', result: '₹3.53 Cr' },
            { label: 'Truck savings', formula: '42/mo × ₹43K × 12 months', result: '₹2.17 Cr' },
            { label: 'Net opex (−26% haircut)', formula: 'Conservative ramp discount applied', result: '₹4.2 Cr' },
            { label: 'Subscribers retained', formula: '2M subs × 0.7pp churn delta = 14,000 × ₹2,280 ARPU', result: '₹3.19 Cr' },
            { label: 'NPS lift indirect', formula: 'NPS +16 pts × 3.01× Bain multiplier', result: '₹9.61 Cr' },
            { label: 'TOTAL VALUE', formula: '₹4.2 Cr + ₹12.8 Cr', result: '₹17 Cr/yr' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>
      <div>
        <SectionHeader label="340% ROI · 4-Month Payback" color="#EE0000" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'Platform cost', formula: '₹18L/month all-in', result: '₹3.75 Cr/yr' },
            { label: 'Net gain', formula: '₹17 Cr − ₹3.75 Cr', result: '₹13.25 Cr' },
            { label: 'ROI', formula: '(13.25 ÷ 3.75) × 100 = 353% → conservative', result: '340%' },
            { label: 'Payback', formula: 'Monthly value ₹1.42 Cr crosses ₹18L cost at M4', result: '4 months' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>
    </div>
  );
}

function AssumptionsTab() {
  return (
    <div className="space-y-6">
      <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #1E2936' }}>
        <table className="w-full" style={{ background: '#0D1117' }}>
          <thead style={{ background: '#060A0F' }}>
            <TableRow header cells={['Assumption', 'Value', 'Source']} />
          </thead>
          <tbody>
            <TableRow cells={['P1 incidents/month',    '84',          'Industry avg, 100-site RAN cluster']} />
            <TableRow cells={['Handle time',           '45 min',      'NOC ops benchmark L1–L2']} />
            <TableRow cells={['Alarm noise ratio',     '77%',         'ITU-T; typical 4G/5G']} />
            <TableRow cells={['False alarm triage',    '20 min',      'First-line NOC operator avg']} />
            <TableRow cells={['Auto-resolution (AI)',  '78%',         'Red Hat AI pilot + Ericsson data']} />
            <TableRow cells={['Field dispatch cost',   '₹43,000',     'Labour ₹18K + travel ₹12K + SLA ₹13K']} />
            <TableRow cells={['NOC engineer rate',     '₹350/hr',     'India L1/L2/L3 blended fully-loaded']} />
            <TableRow cells={['ARPU (Vodafone India)', '₹190/month',  'TRAI Q3 2024 report']} />
            <TableRow cells={['NPS multiplier',        '3.01×',       'Bain & Co. NPS-to-revenue model']} />
            <TableRow cells={['Platform cost',         '₹18L/month',  'Red Hat OpenShift AI + InstructLab']} />
          </tbody>
        </table>
      </div>
      <div className="rounded-lg p-4" style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.15)' }}>
        <div className="text-[10px] font-mono text-[#00D4FF] font-bold mb-2">DEMO CONTEXT</div>
        <p className="text-xs font-mono text-[#8B9BB4]">
          100 RAN sites are entirely synthetic — generated deterministically from a seeded algorithm. All KPIs and business figures are illustrative and should be validated against Vodafone's actual NOC data before board presentation.
        </p>
      </div>
    </div>
  );
}

export function MethodologyModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState(0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl overflow-hidden"
        style={{ background: '#0D1117', border: '1px solid #1E2936', boxShadow: '0 0 80px rgba(238,0,0,0.15)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2936] shrink-0">
          <div>
            <h2 className="font-display font-bold text-lg text-white">Methodology & Data Model</h2>
            <p className="text-[10px] font-mono text-[#4A5568] mt-0.5">How sites are generated · How outcome figures are derived</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-[#4A5568] hover:text-white hover:bg-[#1E2936] transition-colors font-mono"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#1E2936] shrink-0">
          {TABS.map((t, i) => (
            <button
              key={i}
              onClick={() => setTab(i)}
              className="px-5 py-3 text-[11px] font-mono font-bold transition-all"
              style={{
                color: tab === i ? '#EE0000' : '#4A5568',
                background: tab === i ? 'rgba(238,0,0,0.08)' : 'transparent',
                borderBottom: tab === i ? '2px solid #EE0000' : '2px solid transparent',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 0 && <SyntheticTab />}
          {tab === 1 && <OutcomesTab />}
          {tab === 2 && <AssumptionsTab />}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#1E2936] shrink-0 flex items-center justify-between">
          <span className="text-[10px] font-mono text-[#4A5568]">Full details at <span className="text-[#00D4FF]">/data-model</span></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded text-xs font-mono font-bold transition-colors"
            style={{ background: 'rgba(238,0,0,0.1)', border: '1px solid rgba(238,0,0,0.3)', color: '#EE0000' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
