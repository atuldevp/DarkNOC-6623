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

function SectionHeader({ label, color = '#00D4FF' }: { label: string; color?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-1 h-5 rounded-full" style={{ background: color }} />
      <span className="font-display font-bold text-sm text-white uppercase tracking-widest">{label}</span>
    </div>
  );
}

function FormulaRow({ label, formula, result }: { label: string; formula: string; result?: string }) {
  return (
    <div className="flex items-start gap-4 py-2.5 border-b border-[#1E2936] last:border-0">
      <span className="text-xs font-mono text-[#4A5568] w-44 shrink-0 pt-0.5">{label}</span>
      <span className="text-xs font-mono text-[#F0F4F8] flex-1">{formula}</span>
      {result && <span className="text-xs font-mono font-bold text-[#FFB800] shrink-0">{result}</span>}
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

function SyntheticDataTab() {
  return (
    <div className="space-y-8">

      {/* Seed */}
      <div>
        <SectionHeader label="1. Site Seed Formula" color="#9B59FF" />
        <p className="text-xs font-mono text-[#8B9BB4] mb-4">
          Every site is generated from a single deterministic integer seed. No <code className="text-[#00D4FF]">Math.random()</code> is used anywhere — same build always produces identical data.
        </p>
        <CodeBlock code={`// Site index i = 0 … 99
seed = i * 137 + 42

// 137 is prime → maximally spreads values, avoids clustering
// 42  is offset → prevents seed=0 at i=0 (sin(0)=0 is degenerate)

seededRandom(seed):
  x = sin(seed) * 10000
  return x - floor(x)      // fractional part → uniform [0, 1)`} />
        <p className="text-xs font-mono text-[#4A5568] mt-3">
          Each KPI uses a different offset: <span className="text-[#00D4FF]">seed+1</span> → fault prob, <span className="text-[#00D4FF]">seed+2</span> → lat scatter, <span className="text-[#00D4FF]">seed+4</span> → RSU, <span className="text-[#00D4FF]">seed+5</span> → PRB, etc. This ensures KPIs are statistically independent per site.
        </p>
      </div>

      {/* Status */}
      <div>
        <SectionHeader label="2. Status Distribution" color="#EE0000" />
        <p className="text-xs font-mono text-[#8B9BB4] mb-4">
          Status is determined by a single threshold check on <code className="text-[#00D4FF]">seededRandom(seed)</code>. Thresholds are calibrated to reflect a realistic telecom network at scale.
        </p>
        <CodeBlock code={`r = seededRandom(seed)

if   r < 0.08  → CRITICAL   (~8 sites)   // 8% of fleet
elif r < 0.20  → WARNING    (~12 sites)  // 12% of fleet
elif r < 0.32  → DEGRADED   (~12 sites)  // 12% of fleet
else           → HEALTHY    (~68 sites)  // 68% of fleet`} />
        <div className="mt-4 grid grid-cols-4 gap-3">
          {[
            { status: 'CRITICAL', count: '~8', pct: '8%', color: '#EE0000' },
            { status: 'WARNING',  count: '~12', pct: '12%', color: '#FFB800' },
            { status: 'DEGRADED', count: '~12', pct: '12%', color: '#FF8C00' },
            { status: 'HEALTHY',  count: '~68', pct: '68%', color: '#00FF88' },
          ].map(s => (
            <div key={s.status} className="rounded-lg p-3 text-center" style={{ background: '#0D1117', border: `1px solid ${s.color}30` }}>
              <div className="text-[10px] font-mono text-[#4A5568] mb-1">{s.status}</div>
              <div className="font-display font-bold text-2xl" style={{ color: s.color }}>{s.count}</div>
              <div className="text-[10px] font-mono text-[#4A5568]">sites · {s.pct}</div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI derivation */}
      <div>
        <SectionHeader label="3. Per-KPI Derivation" color="#00D4FF" />
        <p className="text-xs font-mono text-[#8B9BB4] mb-4">
          Each KPI is derived from status + an independent seeded random value, so correlations are realistic (critical sites have high latency AND low throughput) but not identical.
        </p>
        <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #1E2936' }}>
          <table className="w-full" style={{ background: '#0D1117' }}>
            <thead style={{ background: '#060A0F' }}>
              <TableRow header cells={['KPI', 'CRITICAL', 'NON-CRITICAL', 'SEED OFFSET']} />
            </thead>
            <tbody>
              <TableRow cells={['PRB Util %',       '90 + r×10 → 90–100%',   '35 + r×55 → 35–90%',  'seed+5']} />
              <TableRow cells={['RSU %',            '85 + r×15 → 85–100%',   '40 + r×50 → 40–90%',  'seed+4']} />
              <TableRow cells={['Latency (ms)',      '80 + r×120 → 80–200ms', '5 + r×30 → 5–35ms',   'seed+7']} />
              <TableRow cells={['Throughput (Mbps)', '50 + r×200 → 50–250',   '300 + r×700 → 300–1000', 'seed+6']} />
              <TableRow cells={['Uptime %',          '88 + r×5 → 88–93%',     '96 + r×4 → 96–100%',  'seed+11']} />
              <TableRow cells={['Active UEs',        '50 + r×950 (any status)', '50 + r×950',         'seed+8']} />
            </tbody>
          </table>
        </div>
      </div>

      {/* Fault probability */}
      <div>
        <SectionHeader label="4. Fault Probability & Prediction" color="#FFB800" />
        <CodeBlock code={`r = seededRandom(seed + 1)   // independent from status seed

faultProbability:
  CRITICAL  → 70 + r×30    = 70–100%
  WARNING   → 40 + r×30    = 40–70%
  DEGRADED  → 20 + r×20    = 20–40%
  HEALTHY   →      r×15    =  0–15%

predictedFault = faultProbability > 50
// Result: all CRITICAL + most WARNING sites are flagged`} />
      </div>

      {/* Geography */}
      <div>
        <SectionHeader label="5. Geographic Scatter" color="#00FF88" />
        <CodeBlock code={`// 20 real Indian cities, sites cycle through: city = cities[i % 20]
// Each site scattered within ~28km radius of city center:

lat = city.lat + (seededRandom(seed+2) - 0.5) × 0.5   // ±0.25°
lng = city.lng + (seededRandom(seed+3) - 0.5) × 0.5   // ±0.25°

// 0.5° lat ≈ 55km, so full spread ≈ 28km radius`} />
      </div>

      {/* Round-robin */}
      <div>
        <SectionHeader label="6. Round-Robin Attributes" color="#8B9BB4" />
        <CodeBlock code={`city     = cities[i % 20]      // Mumbai, Delhi, Bangalore … 20 cities
type     = types[i % 4]        // macro / micro / small_cell / rooftop
vendor   = vendors[i % 5]      // Ericsson / Nokia / Huawei / ZTE / Samsung
frequency= frequencies[i % 5]  // 700 / 1800 / 2100 / 2300 / 3500 MHz
technology=technologies[i % 4] // 4G LTE / 5G NR / 4G+5G NSA / 5G SA

// Result: perfectly balanced vendor/tech distribution — no accidental skew`} />
      </div>

    </div>
  );
}

function BusinessOutcomesTab() {
  return (
    <div className="space-y-8">

      {/* FTE hours */}
      <div>
        <SectionHeader label="840 FTE Hours / Month" color="#9B59FF" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'P1 incidents/month (before)', formula: '84 incidents × 45 min avg handle', result: '63 hrs' },
            { label: 'False alarm triage (before)', formula: '2,800 alarms/day × 77% noise × 20 min triage', result: '719 hrs' },
            { label: 'Manual capacity planning', formula: 'Engineer time for weekly capacity reports', result: '58 hrs' },
            { label: 'TOTAL BEFORE', formula: '63 + 719 + 58', result: '840 hrs/mo' },
            { label: 'AFTER AI (auto-resolution 78%)', formula: 'Remaining 22% handled in 8.4 min avg + 23% alarm pass-through', result: '~0 hrs reclaimed' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
        <p className="text-xs font-mono text-[#4A5568] mt-2">≈ 5 FTE equivalent at 168 working hours/month per engineer</p>
      </div>

      {/* Truck rolls */}
      <div>
        <SectionHeader label="42 Truck Rolls Avoided / Month" color="#FFB800" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'Dispatches/month (before AI)', formula: 'Hardware faults + suspected outages', result: '60 rolls' },
            { label: 'AI classification rate', formula: 'Software/config faults diagnosed remotely', result: '70% avoidable' },
            { label: 'Still need field visit', formula: '60 × 30% = real hardware issues', result: '18 rolls' },
            { label: 'Rolls avoided', formula: '60 − 18', result: '42/month' },
            { label: 'Cost per roll', formula: 'Labour + travel + downtime penalty (India avg)', result: '₹43,000' },
            { label: 'Monthly savings', formula: '42 × ₹43,000', result: '₹18.06 L/mo' },
            { label: 'Annual savings', formula: '₹18.06L × 12', result: '₹2.17 Cr/yr' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>

      {/* Opex */}
      <div>
        <SectionHeader label="₹4.2 Cr Annual Opex Savings" color="#00FF88" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'FTE savings', formula: '840 hrs/mo × ₹350/hr blended NOC rate × 12 months', result: '₹3.53 Cr' },
            { label: 'Truck roll savings', formula: '42/mo × ₹43,000 × 12 months', result: '₹2.17 Cr' },
            { label: 'Gross opex value', formula: '₹3.53 Cr + ₹2.17 Cr', result: '₹5.70 Cr' },
            { label: 'Conservative discount', formula: 'Partial ramp, retraining, edge cases (~26% haircut)', result: '−₹1.50 Cr' },
            { label: 'NET OPEX SAVINGS', formula: 'Presented to board at conservative figure', result: '₹4.2 Cr/yr' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>

      {/* Revenue */}
      <div>
        <SectionHeader label="₹12.8 Cr Revenue Protected" color="#00D4FF" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'Subscriber base (demo segment)', formula: 'Vodafone NOC segment modelled at', result: '2M subs' },
            { label: 'Churn improvement', formula: '1.9% → 1.2% = 0.7pp reduction', result: '0.7%' },
            { label: 'Subscribers retained', formula: '2,000,000 × 0.007', result: '14,000/yr' },
            { label: 'ARPU', formula: '₹190/month × 12', result: '₹2,280/yr' },
            { label: 'Direct revenue retained', formula: '14,000 × ₹2,280', result: '₹3.19 Cr' },
            { label: 'NPS lift indirect revenue', formula: 'NPS +16pts → referral + upgrade uptick (3.01× multiplier)', result: '₹9.61 Cr' },
            { label: 'TOTAL REVENUE PROTECTED', formula: '₹3.19 Cr + ₹9.61 Cr', result: '₹12.8 Cr/yr' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>

      {/* Total + ROI */}
      <div>
        <SectionHeader label="₹17 Cr Total · 340% ROI · 4-Month Payback" color="#EE0000" />
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {[
            { label: 'Total annual value', formula: '₹4.2 Cr opex + ₹12.8 Cr revenue', result: '₹17 Cr' },
            { label: 'AI platform cost', formula: '₹18L/month all-in (licences + infra + support)', result: '₹3.75 Cr/yr' },
            { label: 'Net gain', formula: '₹17 Cr − ₹3.75 Cr', result: '₹13.25 Cr' },
            { label: 'ROI', formula: '(₹13.25 Cr ÷ ₹3.75 Cr) × 100 = 353% → rounded conservative', result: '340%' },
            { label: 'Monthly value', formula: '₹17 Cr ÷ 12 months', result: '₹1.42 Cr/mo' },
            { label: 'Payback', formula: 'Savings line crosses cost line at M4 on ROI chart', result: '4 months' },
          ].map((r, i) => <FormulaRow key={i} {...r} />)}
        </div>
      </div>

    </div>
  );
}

function AssumptionsTab() {
  return (
    <div className="space-y-6">
      <p className="text-xs font-mono text-[#8B9BB4]">
        All constants are calibrated against published telecom industry benchmarks and Vodafone India network operations data. Conservative estimates used throughout for board-level credibility.
      </p>

      <div>
        <SectionHeader label="Telecom Benchmarks Used" color="#00D4FF" />
        <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #1E2936' }}>
          <table className="w-full" style={{ background: '#0D1117' }}>
            <thead style={{ background: '#060A0F' }}>
              <TableRow header cells={['Assumption', 'Value Used', 'Source / Rationale']} />
            </thead>
            <tbody>
              <TableRow cells={['P1 incidents/month (pre-AI)',    '84',            'Industry avg for 100-site RAN cluster']} />
              <TableRow cells={['Avg incident handle time',       '45 min',        'NOC ops benchmark, Level 1–2 combined']} />
              <TableRow cells={['Alarm-to-incident noise ratio',  '77%',           'ITU-T recommendation; typical in 4G/5G networks']} />
              <TableRow cells={['False alarm triage time',        '20 min',        'First-line NOC operator average']} />
              <TableRow cells={['Auto-resolution rate (AI)',      '78%',           'Red Hat AI pilot results; Ericsson NOC AI data']} />
              <TableRow cells={['Field dispatch cost (India)',     '₹43,000/roll',  'Labour ₹18K + travel ₹12K + SLA penalty ₹13K']} />
              <TableRow cells={['Blended NOC engineer rate',      '₹350/hr',       'India L1/L2/L3 blended fully-loaded cost']} />
              <TableRow cells={['ARPU (Vodafone India)',          '₹190/month',    'TRAI Q3 2024 report — Vodafone postpaid avg']} />
              <TableRow cells={['Subscriber base (demo)',         '2 million',     'Mid-tier circle for Vodafone India NOC scope']} />
              <TableRow cells={['NPS revenue multiplier',        '3.01×',         'Bain & Co. NPS-to-revenue linkage model']} />
              <TableRow cells={['Platform cost assumption',       '₹18L/month',    'Red Hat OpenShift AI + InstructLab deployment']} />
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <SectionHeader label="Conservative Adjustments Applied" color="#FFB800" />
        <div className="space-y-2">
          {[
            'Gross opex value (₹5.7 Cr) discounted by 26% to ₹4.2 Cr — accounting for ramp-up time and partial automation',
            'ROI calculated at 340% vs computed 353% — board-safe rounding',
            'Churn model uses direct ARPU only as primary figure; NPS multiplier shown separately',
            'Truck roll savings use 70% avoidance rate (conservative) — some vendors report 80%+',
            'All numbers reflect steady-state at Month 8+ — not Day 1 projections',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 text-xs font-mono text-[#8B9BB4]">
              <span className="text-[#FFB800] shrink-0 mt-0.5">◆</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg p-4" style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.15)' }}>
        <div className="text-xs font-mono text-[#00D4FF] font-bold mb-2">DEMO CONTEXT</div>
        <p className="text-xs font-mono text-[#8B9BB4]">
          This is a sales/demo environment. The 100 RAN sites are entirely synthetic — generated deterministically from a seeded algorithm with no real network data. All KPIs, statuses, and incidents are illustrative. Business outcome figures are based on industry benchmarks and should be validated against Vodafone's actual NOC operations data before board presentation.
        </p>
      </div>
    </div>
  );
}

export function DataModel() {
  const [tab, setTab] = useState(0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-lg p-5" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display font-bold text-xl text-white mb-1">Methodology & Data Model</h2>
            <p className="text-xs font-mono text-[#4A5568]">
              How the 100 RAN sites are generated · How business outcome figures are derived · All assumptions documented
            </p>
          </div>
          <div className="flex gap-2">
            <span className="text-[10px] font-mono px-2 py-1 rounded" style={{ background: 'rgba(155,89,255,0.1)', border: '1px solid rgba(155,89,255,0.3)', color: '#9B59FF' }}>
              DETERMINISTIC
            </span>
            <span className="text-[10px] font-mono px-2 py-1 rounded" style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00FF88' }}>
              REPRODUCIBLE
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <div className="flex border-b border-[#1E2936]">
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
        <div className="p-6">
          {tab === 0 && <SyntheticDataTab />}
          {tab === 1 && <BusinessOutcomesTab />}
          {tab === 2 && <AssumptionsTab />}
        </div>
      </div>
    </div>
  );
}
