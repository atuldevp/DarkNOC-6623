import { useState } from 'react';

// ─── Data ─────────────────────────────────────────────────────────────────────
const demoSegments = [
  {
    id: 'open',
    time: '0–3 min',
    title: 'Opening Hook',
    icon: '🎯',
    color: '#EE0000',
    navTo: '/',
    navLabel: 'Main Dashboard',
    objective: 'Make them feel the problem — then show the solution exists.',
    talkingPoints: [
      'Open with the stat: "Vodafone\'s NOC today handles 280 alarms a day across 100 RAN sites. 77% of those are noise. Your engineers are spending 2h per P1 incident when the fix is a 3-line config change — that\'s ₹4 crore in engineering cost you never get back."',
      'Then flip it: "This platform reduces that to 92 real alarms, resolves 78% autonomously, and the remaining ones get an AI-generated RCA and fix plan in under 1 minute."',
      '"Let me show you what that looks like for Vodafone in practice."',
    ],
    demo: 'Navigate to Main Dashboard. Point to the LIVE ticker at the top — show a real alarm scrolling. Point to the 8 CRITICAL badge. Say "8 sites have active issues right now — but 5 of those are already in AI auto-remediation."',
    questionHandled: null,
  },
  {
    id: 'dashboard',
    time: '3–7 min',
    title: 'Main Dashboard + Outcomes',
    icon: '⬡',
    color: '#00D4FF',
    navTo: '/',
    navLabel: 'Main Dashboard → Outcomes',
    objective: 'Show network-wide situational awareness + the business case.',
    talkingPoints: [
      'Point to KPI row 1: "Healthy Sites: 68. That\'s a number that used to be 58 before AI. Click it." → drill-down shows the 8-month trend.',
      'Click "Critical Alarms" KPI → shows root cause breakdown. "Hardware: 3 sites, PRB Overload: 3. Already separated, already being acted on."',
      '"Now let me show you what this means financially."',
      'Switch to Measurable Outcomes. Point to the ROI chart: "Break-even in month 2. 340% ROI at 12 months. ₹17 crore annual value."',
      'Click on MTTR metric card → drill-down shows the 8-month trajectory from 127 min to 8.4 min. "That\'s not a projection — that\'s what operators who deployed this see."',
    ],
    demo: 'Click each KPI card to show drill-downs. Navigate to Outcomes page. Hover over the KPI improvement cards — show BEFORE/AFTER arrows. Click MTTR for the drilldown modal.',
    questionHandled: 'Q2: How does the dashboard show measurable outcomes',
  },
  {
    id: 'fault',
    time: '7–12 min',
    title: 'Fault Prediction + How It Works',
    icon: '⚡',
    color: '#FFB800',
    navTo: '/fault-prediction',
    navLabel: 'Fault Prediction',
    objective: 'Show AI predicting faults before they happen — the killer capability.',
    talkingPoints: [
      '"This is the crown jewel: RAN-023 in Delhi has an 87% probability of hardware failure in the next 1.8 hours. The AI figured that out 3.2 hours ago."',
      '"It works by running an LSTM + XGBoost ensemble model on 30-day PM counter history — PRB trends, thermal patterns, error counters. It processes 2.4 million data points per hour."',
      'Point to the PRB Anomaly Detection chart: "The red dots are anomaly events — the AI classified this as a cricket-match load surge at Wankhede. Not a real fault. Noise suppressed."',
      'Point to the High-Risk Sites list: "18 sites on watch. The top 7 are already getting pre-emptive AI actions — load balance, spare ordered, crew positioned."',
      '"The 3.2 hour lead time means we fix it before the customer ever sees a problem."',
    ],
    demo: 'Click the PRB Anomaly chart → drill-down. Click the Fault Forecast chart → shows the 87% probability climbing. Click AI Watch List panel → shows ranked risk sites. Click "Anomaly Detected" KPI → shows AI model accuracy.',
    questionHandled: 'Q3: How the fault dashboard is generated',
  },
  {
    id: 'incident',
    time: '12–16 min',
    title: 'Incident Management + AI RCA',
    icon: '🤖',
    color: '#9B59FF',
    navTo: '/incident-management',
    navLabel: 'Incident Mgmt → AI RCA',
    objective: 'Show the end-to-end AI remediation pipeline and the LLM doing RCA.',
    talkingPoints: [
      '"Look at INC-4821 — PRB Overload on RAN-008 Mumbai. MTTD: under 1 minute. MTTR: 14 minutes. Fully auto-resolved. No human touched it."',
      'Point to the Agentic Workflow steps: "6 steps. Correlate → Classify → Impact assess → Select fix → Execute → Verify. The LLM is in step 4."',
      '"Click on the workflow drill-down. The model is llama-3.3-70B running on Red Hat Inference Server — vLLM backend, inference under 3 seconds."',
      'Switch to AI/GenAI RCA page. "Here\'s the actual LLM output. I\'ll click RAN-008." → show the real-time RCA generation.',
      '"The LLM has access to: the site\'s PM history, active alarm context, CM configuration, and a 200-procedure runbook library via RAG. It\'s not just describing the problem — it\'s executing the fix."',
    ],
    demo: 'On Incident page: click a row to expand AI resolution log. Click the Resolution Trend chart → drill-down. Navigate to AI RCA page → click a site → watch the LLM stream the RCA + remediation plan.',
    questionHandled: 'Q1 partial + Q4: LLM used for RCA',
  },
  {
    id: 'data',
    time: '16–20 min',
    title: 'Data & OSS/BSS Integration',
    icon: '⚙',
    color: '#00D4FF',
    navTo: '/data-integration',
    navLabel: 'Data Integration',
    objective: 'Answer the "where does this data come from" question with confidence.',
    talkingPoints: [
      '"Let me show you exactly what we\'re integrating and how."',
      'Point to the pipeline: "5 stages — Ingest → Normalize → Correlate → Analyse → Act. All using open standards. Apache Kafka for streaming. Apache Flink for real-time normalization."',
      '"Click PM feed — Ericsson OSS-RC, Nokia NetAct, Huawei U2000, ZTE UniSON — all supported. Protocol: SFTP + 3GPP TS 32.401. Every 15 minutes, 900 KPIs per site."',
      '"Click FM — real-time SNMP trap receiver. This is where the 280 alarms/day come in, and the correlation engine reduces it to 92."',
      '"Click BSS — CRM and subscriber data. This is how we know a site carries enterprise SLA subscribers and prioritize it higher. All anonymized before AI processing."',
      '"Standards: 3GPP TS 28.552, TMF 639, O-RAN WG10 SMO interface. No custom APIs. Standard integrations."',
    ],
    demo: 'Navigate to Data Integration page. Walk through the 5-step pipeline — click each stage. Then click through PM, FM, BSS data sources. Show the fields list and compatible systems.',
    questionHandled: 'Q1: Data and OSS/BSS integration',
  },
  {
    id: 'cx',
    time: '20–23 min',
    title: 'Traffic + Customer Experience',
    icon: '👤',
    color: '#00FF88',
    navTo: '/traffic-optimization',
    navLabel: 'Traffic → Customer Experience',
    objective: 'Connect network performance to business outcomes (NPS, churn).',
    talkingPoints: [
      '"Traffic page — Mumbai at 87% PRB. Click that city bar → AI recommendation: expand macro layer. This is capacity planning that used to take 14 days, now done in under an hour."',
      '"Switch to Customer Experience. NPS: 67, up from 51. 37% churn reduction. These are downstream effects of the network quality improvements we just showed."',
      '"The data chain is: better PM KPIs → fewer dropped calls → less complaint volume → higher NPS → lower churn. The platform connects the technical and business layers."',
      '"Click the Before vs After radar — call setup, drop rate, data speed, VoLTE quality. Every dimension improved. This is what NOC work translates to in customer terms."',
    ],
    demo: 'Traffic page: click city capacity bars, click AI Actions panel. Customer Experience: click all 4 KPI cards (NPS, CSAT, Churn, MOS). Click the Radar chart. Click Service Quality Trend.',
    questionHandled: 'Q3: How CX dashboard is generated',
  },
  {
    id: 'cluster',
    time: '23–27 min',
    title: 'Mumbai City Cluster — Depth Demo',
    icon: '🗺',
    color: '#FFB800',
    navTo: '/city-cluster',
    navLabel: 'City Cluster',
    objective: 'Show site-level granularity — proves this is production-ready, not a dashboard.',
    talkingPoints: [
      '"This is what it looks like when you zoom in to a single city. 100 sites across Mumbai — every district."',
      '"The topology canvas uses actual lat/lng coordinates. Click a site — you get every KPI for that site. Red sites have active alarms."',
      '"Switch to KPI Table. 100 sites, sortable by any column. I\'ll sort by Fault Probability." → sort descending.',
      '"Filter by Critical status." → show only critical sites. "These 8 sites get priority remediation. Everything automated — zero manual triage."',
      '"This level of detail — per site, per district, with color-coded health — is what a real NOC operator needs at 3am."',
    ],
    demo: 'Topology tab: click 3–4 different sites, show the detail panel. Click zone summary cards. Switch to Table tab: click column headers to sort (alarmCount, faultProbability). Use status filter to show only critical.',
    questionHandled: null,
  },
  {
    id: 'arch',
    time: '27–30 min',
    title: 'Architecture + Close',
    icon: '🏗',
    color: '#EE0000',
    navTo: '/architecture',
    navLabel: 'Architecture',
    objective: 'Anchor the technology stack and create a clear next step.',
    talkingPoints: [
      '"One slide on the tech. Red Hat OpenShift at the bottom — your team already knows Kubernetes. OpenShift AI on top — model lifecycle management, no separate MLOps platform needed."',
      '"Red Hat Inference Server serves the LLM. llama-stack provides the agentic framework. The models: LSTM+XGBoost for prediction, llama-3.3-70B for RCA and remediation generation."',
      '"Every integration through open standards. Every model change managed through OpenShift AI MLOps pipeline. Every action rollback-safe."',
      '"What we\'re proposing: a 90-day pilot on Vodafone\'s Mumbai cluster — 100 sites, real OSS integration, production data. We can be live in week 4 with the first AI recommendations."',
      '"The ask today: sign off on the pilot scope. We handle the Red Hat + Vodafone integration. You measure the outcomes against the KPIs we just showed you."',
    ],
    demo: 'Architecture page: walk through the 5 layers top to bottom. Point to Red Hat components (highlighted). Point to standards layer at bottom.',
    questionHandled: 'Q4 final: Complete LLM stack',
  },
];

const questionAnswers = [
  {
    q: 'Q1 — Data and OSS/BSS Integration',
    color: '#00D4FF',
    icon: '⚙',
    short: '2.4M events/hour from 7 source types via open standards',
    answer: [
      '7 data source types: PM (performance counters), FM (fault/alarms), CM (config), Network Probes/DPI, BSS/CRM, Network Inventory, External (weather/events)',
      'All ingestion via open standards: SFTP + 3GPP TS 32.401 for PM, SNMP/NETCONF for FM/CM, REST/Kafka for BSS',
      'Apache Kafka ingest layer — < 500ms latency. Apache Flink normalizes vendor-specific schemas (Ericsson, Nokia, Huawei, ZTE all supported)',
      'AI correlation engine suppresses 77% alarm noise before reaching NOC. 280/day → 92/day actionable alarms',
      'Standards: 3GPP TS 28.552, TMF 639/640, O-RAN WG10 SMO, ETSI NFV-IFA. No proprietary APIs required',
      'Navigate to: Data Integration page',
    ],
  },
  {
    q: 'Q2 — Measurable Outcomes Dashboard',
    color: '#00FF88',
    icon: '📊',
    short: 'Before/After on 16 KPIs + 12-month ROI trajectory + clickable drilldowns',
    answer: [
      '4 categories: Incident Management, Network Performance, Customer Experience, Operational Efficiency',
      '16 KPIs each with Before AI / After AI values, improvement % and clickable drill-down for trend analysis',
      'MTTD: 18 min → < 1 min (96% improvement). MTTR: 127 min → 8.4 min (93%). Auto-resolve: 22% → 78%',
      '12-month ROI trajectory: savings vs platform costs. Break-even at month 2. 340% ROI at month 12',
      'Business case for Vodafone: ₹4.2 Cr annual opex savings + ₹12.8 Cr revenue protected = ₹17 Cr total annual value',
      'Every clickable metric opens a trend chart with 8-month progression and AI insight narrative',
      'Navigate to: Measurable Outcomes page',
    ],
  },
  {
    q: 'Q3 — How Each Dashboard Is Generated',
    color: '#9B59FF',
    icon: '🔄',
    short: 'Real OSS/BSS data → Kafka → Flink → ML inference → React UI every 3–5 sec',
    answer: [
      'Fault Dashboard: LSTM model on 30-day PM history per site, updated every 5 min. Fault prob = ensemble (LSTM × 0.6 + XGBoost × 0.4). Anomaly detection (Isolation Forest) on real-time PM batches',
      'Incident Dashboard: FM alarm events → incident creation → agentic AI assigns severity → runbook selection → MTTD/MTTR from event timestamps',
      'Traffic Dashboard: PM throughput counters aggregated by city. Capacity forecast from Prophet model (festival calendar features). AI actions logged from Ansible change API',
      'CX Dashboard: VoLTE MOS from SIP probes. NPS/CSAT from BSS CRM batch. Churn risk from BSS ML model. Complaint volume from CRM ticketing API',
      'Main Dashboard: PM counters (PRB, throughput, UEs). FM alarm count. Health derived from composite KPI thresholds. Updates every 3 seconds',
      'Navigate to: Data Integration page → "How each dashboard is generated" section',
    ],
  },
  {
    q: 'Q4 — LLM Used for RCA',
    color: '#EE0000',
    icon: '🤖',
    short: 'llama-3.3-70B on Red Hat Inference Server (vLLM) + RAG over 200 runbooks',
    answer: [
      'Model: Meta llama-3.3-70B instruction-tuned, served via Red Hat Inference Server (vLLM backend)',
      'Platform: Red Hat OpenShift AI — model lifecycle management, A/B testing, monitoring',
      'Agentic framework: llama-stack with tool-calling capability — the LLM can query site data, look up runbooks, and execute network changes via Ansible',
      'Context assembled per incident: PM history (30-day), active alarms, CM configuration snapshot, probe data summary, similar historical incidents',
      'RAG source: 200+ network operations runbooks covering all common fault types across Ericsson/Nokia/Huawei/ZTE equipment',
      'Inference latency: < 3 seconds for RCA classification. Full remediation plan: 8–15 seconds (streamed to UI)',
      'Confidence scoring: model outputs probability score per fault type. Threshold >70% → auto-execute. 60–70% → NOC review. <60% → human triage',
      'Navigate to: AI/GenAI RCA page → click any site',
    ],
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export function DemoGuide() {
  const [activeSegment, setActiveSegment] = useState<string | null>('open');
  const [activeQ, setActiveQ] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'script' | 'qa'>('script');

  const seg = demoSegments.find(s => s.id === activeSegment);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="rounded-lg p-5" style={{ background: 'linear-gradient(135deg, rgba(238,0,0,0.06), rgba(155,89,255,0.04))', border: '1px solid rgba(238,0,0,0.25)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-2xl text-white">NOC Leadership Demo Guide — Vodafone</h2>
            <p className="text-xs font-mono text-[#8B9BB4] mt-1">30-minute structured demo for VP of Network Ops · Budget approval pitch · Handles all 4 key questions</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center px-4 py-2 rounded" style={{ background: 'rgba(238,0,0,0.1)', border: '1px solid rgba(238,0,0,0.3)' }}>
              <div className="font-display font-bold text-2xl text-[#EE0000]">30</div>
              <div className="text-[9px] font-mono text-[#4A5568]">MINUTES</div>
            </div>
            <div className="text-center px-4 py-2 rounded" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)' }}>
              <div className="font-display font-bold text-2xl text-[#00D4FF]">8</div>
              <div className="text-[9px] font-mono text-[#4A5568]">SEGMENTS</div>
            </div>
            <div className="text-center px-4 py-2 rounded" style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)' }}>
              <div className="font-display font-bold text-2xl text-[#00FF88]">4</div>
              <div className="text-[9px] font-mono text-[#4A5568]">Q&As HANDLED</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#0D1117', border: '1px solid #1E2936', display: 'inline-flex' }}>
        {(['script', 'qa'] as const).map(m => (
          <button key={m} onClick={() => setViewMode(m)}
            className="px-5 py-2 rounded font-mono text-sm transition-all duration-200"
            style={{
              background: viewMode === m ? '#1E2936' : 'transparent',
              color: viewMode === m ? '#F0F4F8' : '#4A5568',
              border: viewMode === m ? '1px solid #2D3F55' : '1px solid transparent',
            }}>
            {m === 'script' ? '📋 Demo Script' : '❓ Q&A Cheat Sheet'}
          </button>
        ))}
      </div>

      {/* DEMO SCRIPT MODE */}
      {viewMode === 'script' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Timeline */}
          <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="px-4 py-3 border-b border-[#1E2936]">
              <h3 className="font-display font-bold text-sm text-white">Timeline</h3>
              <p className="text-[9px] font-mono text-[#4A5568]">Click to expand segment</p>
            </div>
            <div className="divide-y divide-[#1E293640]">
              {demoSegments.map((seg, i) => (
                <div
                  key={seg.id}
                  onClick={() => setActiveSegment(activeSegment === seg.id ? null : seg.id)}
                  className="px-4 py-3 cursor-pointer transition-all duration-150 flex items-center gap-3"
                  style={{ background: activeSegment === seg.id ? seg.color + '0D' : 'transparent' }}
                  onMouseEnter={e => { if (activeSegment !== seg.id) (e.currentTarget as HTMLElement).style.background = '#141A22'; }}
                  onMouseLeave={e => { if (activeSegment !== seg.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                >
                  <div className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-base"
                    style={{ background: seg.color + '18', border: `1px solid ${seg.color}30` }}>
                    {seg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-mono font-bold text-[#F0F4F8] truncate">{seg.title}</span>
                      <span className="text-[9px] font-mono shrink-0" style={{ color: seg.color }}>{seg.time}</span>
                    </div>
                    <div className="text-[9px] font-mono text-[#4A5568] truncate">{seg.navTo}</div>
                  </div>
                  {seg.questionHandled && (
                    <span className="text-[8px] font-mono px-1 py-px rounded shrink-0" style={{ background: '#00FF8818', color: '#00FF88' }}>
                      Q
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Segment detail */}
          <div className="lg:col-span-2">
            {seg ? (
              <div className="space-y-4">
                {/* Header */}
                <div className="rounded-lg p-4" style={{ background: '#0D1117', border: `1px solid ${seg.color}30` }}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{seg.icon}</span>
                      <div>
                        <h3 className="font-display font-bold text-lg text-white">{seg.title}</h3>
                        <span className="text-[10px] font-mono" style={{ color: seg.color }}>⏱ {seg.time}</span>
                      </div>
                    </div>
                    {seg.questionHandled && (
                      <span className="text-[10px] font-mono px-2 py-1 rounded" style={{ background: '#00FF8818', color: '#00FF88', border: '1px solid #00FF8830' }}>
                        ✓ {seg.questionHandled}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 p-2.5 rounded" style={{ background: seg.color + '0D', border: `1px solid ${seg.color}20` }}>
                    <span className="text-[10px] font-mono text-[#4A5568]">OBJECTIVE: </span>
                    <span className="text-[10px] font-mono text-[#F0F4F8]">{seg.objective}</span>
                  </div>
                </div>

                {/* Navigation cue */}
                <div className="rounded-lg p-3 flex items-center gap-3" style={{ background: '#141A22', border: '1px solid #2D3F55' }}>
                  <span className="text-sm">🖥</span>
                  <div>
                    <div className="text-[9px] font-mono text-[#4A5568] uppercase">Navigate to</div>
                    <div className="text-xs font-mono font-bold text-[#00D4FF]">{seg.navLabel}</div>
                  </div>
                  <div className="ml-auto text-[9px] font-mono text-[#4A5568]">path: {seg.navTo}</div>
                </div>

                {/* Talking points */}
                <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
                  <h4 className="text-[10px] font-mono font-bold text-[#4A5568] uppercase mb-3">What to say</h4>
                  <div className="space-y-3">
                    {seg.talkingPoints.map((tp, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="shrink-0 w-5 h-5 rounded flex items-center justify-center text-[9px] font-mono font-bold mt-0.5"
                          style={{ background: seg.color + '18', color: seg.color, border: `1px solid ${seg.color}30` }}>
                          {i + 1}
                        </div>
                        <p className="text-xs font-mono text-[#8B9BB4] leading-relaxed">{tp}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Demo action */}
                <div className="rounded-lg p-4" style={{ background: '#141A22', border: '1px solid rgba(0,255,136,0.2)' }}>
                  <h4 className="text-[10px] font-mono font-bold text-[#00FF88] uppercase mb-2">What to click / show</h4>
                  <p className="text-xs font-mono text-[#8B9BB4] leading-relaxed">{seg.demo}</p>
                </div>

              </div>
            ) : (
              <div className="rounded-lg p-8 flex items-center justify-center" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
                <p className="text-xs font-mono text-[#4A5568]">← Select a segment to see script details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Q&A MODE */}
      {viewMode === 'qa' && (
        <div className="space-y-4">
          <div className="rounded-lg p-3 flex items-center gap-3" style={{ background: 'rgba(255,184,0,0.06)', border: '1px solid rgba(255,184,0,0.2)' }}>
            <span>💡</span>
            <p className="text-xs font-mono text-[#FFB800]">Keep this page open on a second screen. If a question comes up, click to expand the answer + see where to navigate in the demo.</p>
          </div>

          {questionAnswers.map((qa, i) => (
            <div key={i} className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: `1px solid ${activeQ === i ? qa.color + '40' : '#1E2936'}` }}>
              <div
                className="px-4 py-4 flex items-center gap-3 cursor-pointer transition-all"
                onClick={() => setActiveQ(activeQ === i ? null : i)}
                style={{ background: activeQ === i ? qa.color + '0A' : 'transparent' }}
              >
                <span className="text-xl shrink-0">{qa.icon}</span>
                <div className="flex-1">
                  <div className="font-display font-bold text-base text-white">{qa.q}</div>
                  <div className="text-[11px] font-mono text-[#4A5568] mt-0.5">{qa.short}</div>
                </div>
                <span className="text-[#4A5568] font-mono text-sm">{activeQ === i ? '▲' : '▼'}</span>
              </div>

              {activeQ === i && (
                <div className="px-4 pb-4 space-y-2">
                  <div className="h-px bg-[#1E2936] mb-3" />
                  {qa.answer.map((point, j) => {
                    const isNav = point.startsWith('Navigate to:');
                    return (
                      <div key={j} className="flex gap-3 items-start">
                        {isNav ? (
                          <>
                            <span className="text-sm shrink-0 mt-0.5">🖥</span>
                            <p className="text-xs font-mono leading-relaxed" style={{ color: qa.color }}>{point}</p>
                          </>
                        ) : (
                          <>
                            <div className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5" style={{ background: qa.color }} />
                            <p className="text-xs font-mono text-[#8B9BB4] leading-relaxed">{point}</p>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tips */}
      <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <h3 className="font-display font-bold text-sm text-white mb-3">Demo Execution Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          {[
            {
              title: 'Before you start',
              color: '#00D4FF',
              tips: [
                'Open demo in full-screen browser (F11)',
                'Collapse sidebar for more screen space',
                'Have this Demo Guide open on a second screen',
                'Pre-navigate to Dashboard — let it run for 60s so the ticker builds',
              ],
            },
            {
              title: 'During the demo',
              color: '#FFB800',
              tips: [
                'Always click drill-downs when pointing to a number — never just say it',
                'Use the "↗ drill down" hints as natural conversation cues',
                'If interrupted with a question, use the Q&A tab to find the answer',
                'Mumbai Cluster → KPI Table is your most impressive close — leave it for the end',
              ],
            },
            {
              title: 'Handling tough questions',
              color: '#EE0000',
              tips: [
                '"How long to integrate?" → Week 4 first AI recommendations, 90-day full pilot',
                '"What about data privacy?" → All subscriber data anonymized at ingest; MSISDN hashed',
                '"Does it work with Vodafone\'s vendor mix?" → Show Data Integration page — Ericsson OSS-RC, Nokia NetAct, Huawei U2000 all listed — Vodafone\'s deployed vendors supported natively',
                '"What if the AI is wrong?" → Every action rollback-safe in < 30 sec; human-in-loop gates for high-risk changes',
              ],
            },
          ].map(section => (
            <div key={section.title}>
              <div className="font-bold mb-2" style={{ color: section.color }}>{section.title}</div>
              <ul className="space-y-1.5">
                {section.tips.map((t, i) => (
                  <li key={i} className="flex gap-2 text-[#8B9BB4]">
                    <span style={{ color: section.color }} className="shrink-0">•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
