import { useState, useEffect, useRef } from 'react';
import { ranSites } from '../data/ranSites';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

// Pull actual fault/anomaly sites from data
const faultSites = ranSites
  .filter(s => s.status === 'critical' || s.status === 'warning' || s.predictedFault)
  .sort((a, b) => b.faultProbability - a.faultProbability)
  .slice(0, 15);

const criticalSites = ranSites.filter(s => s.status === 'critical');
const warningSites = ranSites.filter(s => s.status === 'warning');
const predictedSites = ranSites.filter(s => s.predictedFault && s.status !== 'critical');

const statusColor: Record<string, string> = {
  critical: '#EE0000', warning: '#FFB800', healthy: '#00FF88', degraded: '#00D4FF'
};

// Generate contextual RCA responses based on actual site data
function generateRCAResponse(site: typeof ranSites[0]): string {
  const faultTypes: Record<string, string> = {
    critical: site.prb > 90 ? 'PRB Overload — Critical Capacity Breach' : site.latency > 80 ? 'Latency Anomaly — Routing/Backhaul Issue' : 'Multi-KPI Degradation — Probable Hardware Fault',
    warning: site.prb > 75 ? 'PRB Utilization Warning — Pre-congestion State' : 'Performance Degradation — KPI Drift Pattern',
    degraded: 'Service Quality Degradation — Interference/Config Drift',
  };

  const faultType = faultTypes[site.status] || 'Anomaly Detected';

  return `**AI Root Cause Analysis — ${site.id} (${site.city})**

**Site Profile:**
• Type: ${site.type.replace('_', ' ').toUpperCase()} | Vendor: ${site.vendor}
• Technology: ${site.technology} | Frequency: ${site.frequency}
• Active UEs: ${site.activeUEs.toLocaleString()} | Uptime: ${site.uptime}%

**Fault Classification:** ${faultType}

**Key Anomaly Indicators:**
• PRB Utilization: ${site.prb}% ${site.prb > 85 ? '⚠ CRITICAL — above 85% threshold' : site.prb > 70 ? '⚠ WARNING' : '✓ Normal'}
• Throughput: ${site.throughput} Mbps ${site.throughput < 200 ? '⚠ Degraded' : '✓ Acceptable'}
• Latency: ${site.latency} ms ${site.latency > 50 ? '⚠ High' : '✓ Normal'}
• Fault Probability: ${site.faultProbability}% — AI confidence

**Root Cause Hypothesis (AI — ${site.faultProbability > 70 ? '92%' : '78%'} confidence):**
${site.prb > 85
    ? `1. [PRIMARY] Physical Resource Block exhaustion on ${site.frequency} carrier\n2. [CONTRIBUTING] High UE density (${site.activeUEs} UEs) — peak hour loading\n3. [SECONDARY] No active load-balancing neighbor configured on X2 interface`
    : site.latency > 60
    ? `1. [PRIMARY] Backhaul congestion — transport layer latency spike detected\n2. [CONTRIBUTING] QoS policy mismatch causing VoLTE packet deprioritization\n3. [SECONDARY] PDCP reordering timer suboptimal for current traffic mix`
    : `1. [PRIMARY] Progressive KPI drift over 4h — thermal or firmware degradation pattern\n2. [CONTRIBUTING] ${site.vendor} baseband unit showing elevated error counters\n3. [SECONDARY] Interference from adjacent cell — SINR below threshold`
  }

**Impact:** ~${Math.round(site.activeUEs * 0.12)} subscribers experiencing degraded service | Alarm count: ${site.alarmCount}
**AI Model:** llama-3.3-70B on Red Hat Inference Server | **Confidence: ${site.faultProbability > 70 ? 92 : 78}%**`;
}

function generateRemediationResponse(site: typeof ranSites[0]): string {
  return `**Automated Remediation Plan — ${site.id}**

**Immediate Actions (Agentic AI — executing now):**
\`\`\`
${site.prb > 85
    ? `Step 1: [EXECUTING] X2 load balance → ${site.id.replace(/\d+$/, String(parseInt(site.id.split('-')[1]) + 1).padStart(3,'0'))}
         Target: Offload 30% PRB load via handover steering
         
Step 2: [QUEUED] DSS (Dynamic Spectrum Sharing) activation
         Redistribute spectrum to high-demand sectors

Step 3: [QUEUED] QoS policy tighten — background traffic de-prioritize`
    : site.latency > 60
    ? `Step 1: [EXECUTING] PDCP reordering timer optimization
         Adjust t-Reordering: 40ms → 25ms

Step 2: [QUEUED] Backhaul route failover via alternate transport
         Primary path: 34ms degraded → failover to 8ms standby

Step 3: [QUEUED] QoS DSCP remarking for VoLTE traffic`
    : `Step 1: [EXECUTING] Remote BBU health check + soft reset
         Target: Clear error counters, reload firmware

Step 2: [QUEUED] Antenna tilt optimization via RET
         Current: ${Math.round(3 + Math.random() * 5)}° → Recommended: ${Math.round(2 + Math.random() * 3)}°

Step 3: [QUEUED] Neighbor interference coordination update`
  }
\`\`\`

**Field Actions:**
- ${site.status === 'critical' ? `Field engineer dispatch scheduled — ETA 45 min\n- Spare ${site.vendor} module reserved from ${site.city} warehouse` : 'No field dispatch required — remote resolution expected'}

**Estimated Resolution:**
• Auto-stabilization: ${site.prb > 85 ? '8-12' : '5-8'} minutes
• Full KPI normalization: ${site.status === 'critical' ? '20-35' : '10-18'} minutes
• Predicted TTR: ${site.status === 'critical' ? '25 min (auto) or 2.5h (HW fix)' : '12 min via automation'}

**Rollback Guard:** ✅ Active — monitoring KPIs post-change with 5-min validation window`;
}

const workflowNodes = [
  { id: 'detect', label: 'AI Detection', desc: 'Multi-source telemetry correlation', color: '#EE0000' },
  { id: 'classify', label: 'GenAI Classification', desc: 'llama-3.3-70B fault typing + RCA', color: '#9B59FF' },
  { id: 'impact', label: 'Impact Assessment', desc: 'UE + SLA scoring', color: '#FFB800' },
  { id: 'runbook', label: 'RAG Runbook Match', desc: '890 runbooks — vector search', color: '#00D4FF' },
  { id: 'remediate', label: 'Agentic Remediation', desc: 'Auto-execute approved actions', color: '#00FF88' },
  { id: 'verify', label: 'Verify & Learn', desc: 'Post-fix KPI + model feedback', color: '#00D4FF' },
];

const rcaHistory = ranSites
  .filter(s => s.status !== 'healthy')
  .slice(0, 6)
  .map(s => ({
    id: `RCA-${s.id.split('-')[1]}`,
    site: s.id,
    city: s.city,
    fault: s.prb > 85 ? 'PRB Overload' : s.latency > 60 ? 'Latency Anomaly' : 'KPI Degradation',
    confidence: s.faultProbability > 70 ? 92 : 78,
    status: s.status === 'critical' ? 'active' : 'resolved',
    duration: s.status === 'critical' ? 'In progress' : `${Math.round(5 + Math.random() * 25)}m`,
  }));

export function RCARemediation() {
  const [selectedSite, setSelectedSite] = useState<typeof ranSites[0] | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'system',
      content: `◈ AI/GenAI RCA Assistant initialized
◈ Connected: Red Hat Inference Server | llama-3.3-70B
◈ Context: 100 RAN sites loaded | ${criticalSites.length} CRITICAL | ${warningSites.length} WARNING | ${predictedSites.length} AI-predicted faults
◈ 890 remediation runbooks indexed
◈ Select a fault site from the panel → or type a query below`,
      timestamp: new Date().toLocaleTimeString(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  function addMessages(msgs: Omit<Message, 'id'>[]) {
    let delay = 0;
    msgs.forEach((m, i) => {
      delay += i === 0 ? 600 : 1800;
      setTimeout(() => {
        setMessages(prev => [...prev, { ...m, id: `${Date.now()}-${i}` }]);
        if (i === msgs.length - 1) setIsTyping(false);
      }, delay);
    });
  }

  function handleSiteSelect(site: typeof ranSites[0]) {
    if (isTyping) return;
    setSelectedSite(site);
    setIsTyping(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: `Analyze ${site.id} — ${site.city} (${site.status.toUpperCase()})`,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages(prev => [...prev, userMsg]);

    addMessages([
      { role: 'system', content: `◈ Loading telemetry for ${site.id}...\n◈ PRB: ${site.prb}% | Latency: ${site.latency}ms | Throughput: ${site.throughput}Mbps | UEs: ${site.activeUEs}`, timestamp: new Date().toLocaleTimeString() },
      { role: 'assistant', content: generateRCAResponse(site), timestamp: new Date().toLocaleTimeString() },
    ]);
  }

  function sendMessage(text: string) {
    if (!text.trim() || isTyping) return;
    setInput('');
    setIsTyping(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages(prev => [...prev, userMsg]);

    const lowerText = text.toLowerCase();
    const matchedSite = faultSites.find(s =>
      lowerText.includes(s.id.toLowerCase()) || lowerText.includes(s.city.toLowerCase())
    );

    if (lowerText.includes('remediat') || lowerText.includes('fix') || lowerText.includes('resolve')) {
      const targetSite = matchedSite || selectedSite || criticalSites[0];
      if (targetSite) {
        addMessages([
          { role: 'system', content: `◈ Generating remediation plan for ${targetSite.id}...`, timestamp: new Date().toLocaleTimeString() },
          { role: 'assistant', content: generateRemediationResponse(targetSite), timestamp: new Date().toLocaleTimeString() },
        ]);
      }
    } else if (lowerText.includes('critical') || lowerText.includes('worst')) {
      addMessages([{
        role: 'assistant',
        content: `**Critical Sites Summary — ${criticalSites.length} Sites Requiring Immediate Action**

${criticalSites.slice(0, 5).map((s, i) =>
  `${i + 1}. **${s.id}** (${s.city}) — PRB: ${s.prb}% | Latency: ${s.latency}ms | Fault Prob: ${s.faultProbability}%`
).join('\n')}

**AI Priority Ranking:**
• Top priority: ${criticalSites[0]?.id} — highest fault probability at ${criticalSites[0]?.faultProbability}%
• Agentic AI has initiated auto-remediation on ${criticalSites.filter(s => s.alarmCount > 5).length} sites
• ${criticalSites.filter(s => s.alarmCount > 8).length} sites require field dispatch

Click any site in the panel to get full RCA and remediation plan.`,
        timestamp: new Date().toLocaleTimeString(),
      }]);
    } else if (lowerText.includes('predict') || lowerText.includes('forecast')) {
      addMessages([{
        role: 'assistant',
        content: `**AI Fault Prediction Summary — Next 4 Hours**

**High Risk (>70% fault probability):**
${faultSites.filter(s => s.faultProbability > 70).slice(0, 5).map(s =>
  `• ${s.id} (${s.city}) — ${s.faultProbability}% probability | ${s.type.replace('_',' ')} | ${s.technology}`
).join('\n')}

**Medium Risk (40-70%):**
${faultSites.filter(s => s.faultProbability >= 40 && s.faultProbability <= 70).slice(0, 4).map(s =>
  `• ${s.id} (${s.city}) — ${s.faultProbability}% probability`
).join('\n')}

**Model Confidence:** 94.7% F1 score on validation set
**Recommended:** Pre-emptive maintenance scheduling for top 5 high-risk sites`,
        timestamp: new Date().toLocaleTimeString(),
      }]);
    } else if (matchedSite) {
      setSelectedSite(matchedSite);
      addMessages([
        { role: 'system', content: `◈ Loading telemetry for ${matchedSite.id}...`, timestamp: new Date().toLocaleTimeString() },
        { role: 'assistant', content: generateRCAResponse(matchedSite), timestamp: new Date().toLocaleTimeString() },
      ]);
    } else {
      addMessages([{
        role: 'assistant',
        content: `**AI NOC Assistant Ready**

I can help with:
• **Site RCA** — "Analyze ${criticalSites[0]?.id}" or click any site in the fault list
• **Remediation** — "Generate remediation plan for ${criticalSites[0]?.id}"
• **Status overview** — "Show critical sites" or "Show predicted faults"
• **City query** — "What's happening in Mumbai?"

Currently monitoring:
• ${criticalSites.length} critical sites | ${warningSites.length} warning sites | ${predictedSites.length} predicted faults
• Active AI auto-remediation on ${criticalSites.filter(s => s.alarmCount > 5).length} sites`,
        timestamp: new Date().toLocaleTimeString(),
      }]);
    }
  }

  function renderContent(content: string) {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) return <div key={i} className="font-bold text-[#F0F4F8] mt-2 first:mt-0">{line.replace(/\*\*/g, '')}</div>;
      if (line.startsWith('```') || line === '```') return null;
      if (line.startsWith('• ') || line.startsWith('- ')) return <div key={i} className="flex gap-2"><span className="text-[#00D4FF] shrink-0">•</span><span className="text-[#8B9BB4]">{line.slice(2)}</span></div>;
      if (line.match(/^\d+\.\s/)) return <div key={i} className="text-[10px] font-mono text-[#00FF88] bg-[rgba(0,255,136,0.04)] px-2 py-0.5 rounded my-0.5">{line}</div>;
      if (line.startsWith('Step ')) return <div key={i} className="text-[10px] font-mono text-[#00FF88] bg-[rgba(0,255,136,0.04)] px-2 py-0.5 rounded my-0.5">{line}</div>;
      if (line.trim() === '') return <div key={i} className="h-1" />;
      if (line.includes('⚠') || line.includes('CRITICAL')) return <div key={i} className="text-[#EE0000]">{line}</div>;
      if (line.includes('✓')) return <div key={i} className="text-[#00FF88]">{line}</div>;
      return <div key={i} className="text-[#8B9BB4]">{line}</div>;
    }).filter(Boolean);
  }

  const suggestedPrompts = [
    `Show critical sites`,
    `Analyze ${criticalSites[0]?.id || 'RAN-008'}`,
    `Generate remediation plan`,
    `Show predicted faults`,
    `What's happening in Mumbai?`,
  ];

  return (
    <div className="space-y-4">
      {/* Model Card */}
      <div className="rounded-lg p-4" style={{ background: 'rgba(155,89,255,0.04)', border: '1px solid rgba(155,89,255,0.25)' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded flex items-center justify-center text-base shrink-0" style={{ background: 'rgba(155,89,255,0.15)', border: '1px solid rgba(155,89,255,0.4)' }}>🤖</div>
          <div>
            <div className="font-display font-bold text-sm text-[#9B59FF]">AI Model Card — Production Inference Stack</div>
            <div className="text-[9px] font-mono text-[#4A5568]">All RCA, classification, and remediation recommendations are generated by this stack</div>
          </div>
          <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded border border-[rgba(155,89,255,0.35)] bg-[rgba(155,89,255,0.08)]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#9B59FF] animate-pulse" />
            <span className="text-[10px] font-mono text-[#9B59FF] font-bold">MODEL ONLINE</span>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* LLM */}
          <div className="rounded p-3" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="text-[9px] font-mono text-[#4A5568] mb-1 uppercase tracking-wider">Foundation Model</div>
            <div className="text-[12px] font-mono font-bold text-[#9B59FF]">llama-3.3-70B</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">Meta · 70B parameters</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">128K context window</div>
            <div className="mt-2 text-[9px] font-mono text-[#00FF88]">✓ Instruction-tuned</div>
          </div>
          {/* Inference Server */}
          <div className="rounded p-3" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="text-[9px] font-mono text-[#4A5568] mb-1 uppercase tracking-wider">Inference Server</div>
            <div className="text-[12px] font-mono font-bold text-[#EE0000]">Red Hat AI</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">OpenShift AI platform</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">vLLM backend engine</div>
            <div className="mt-2 text-[9px] font-mono text-[#00FF88]">✓ &lt;3s P99 latency</div>
          </div>
          {/* Agentic Framework */}
          <div className="rounded p-3" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="text-[9px] font-mono text-[#4A5568] mb-1 uppercase tracking-wider">Agentic Framework</div>
            <div className="text-[12px] font-mono font-bold text-[#00D4FF]">llama-stack</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">Tool-calling agents</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">ReAct loop + rollback</div>
            <div className="mt-2 text-[9px] font-mono text-[#00FF88]">✓ Human-in-loop gates</div>
          </div>
          {/* RAG */}
          <div className="rounded p-3" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="text-[9px] font-mono text-[#4A5568] mb-1 uppercase tracking-wider">RAG Knowledge Base</div>
            <div className="text-[12px] font-mono font-bold text-[#FFB800]">890 Runbooks</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">Vector DB: pgvector</div>
            <div className="text-[9px] font-mono text-[#8B9BB4]">Embeddings: BGE-M3</div>
            <div className="mt-2 text-[9px] font-mono text-[#00FF88]">✓ Top-5 retrieval · k=5</div>
          </div>
        </div>
        {/* RAG Pipeline row */}
        <div className="mt-3 rounded p-3 flex items-center gap-2 flex-wrap" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <span className="text-[9px] font-mono text-[#4A5568] uppercase tracking-wider shrink-0">RAG Pipeline:</span>
          {[
            { label: 'Fault Alert', color: '#EE0000' },
            { label: 'Telemetry Context', color: '#FFB800' },
            { label: 'BGE-M3 Embed', color: '#9B59FF' },
            { label: 'pgvector kNN Search', color: '#00D4FF' },
            { label: 'Top-5 Runbooks', color: '#00D4FF' },
            { label: 'llama-3.3-70B Prompt', color: '#9B59FF' },
            { label: 'RCA + Action Plan', color: '#00FF88' },
          ].map((step, i, arr) => (
            <div key={step.label} className="flex items-center gap-1">
              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded" style={{ color: step.color, background: `${step.color}12`, border: `1px solid ${step.color}30` }}>{step.label}</span>
              {i < arr.length - 1 && <span className="text-[#1E2936] text-[9px]">→</span>}
            </div>
          ))}
          <div className="ml-auto flex gap-3 shrink-0">
            <span className="text-[9px] font-mono text-[#4A5568]">Confidence threshold: <span className="text-[#FFB800]">&gt;75%</span></span>
            <span className="text-[9px] font-mono text-[#4A5568]">Auto-exec threshold: <span className="text-[#00FF88]">&gt;90%</span></span>
            <span className="text-[9px] font-mono text-[#4A5568]">Human approval: <span className="text-[#EE0000]">75–90%</span></span>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center gap-4 p-4 rounded-lg" style={{ background: 'rgba(155,89,255,0.05)', border: '1px solid rgba(155,89,255,0.2)' }}>
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0" style={{ background: 'rgba(155,89,255,0.2)', border: '1px solid rgba(155,89,255,0.4)' }}>🤖</div>
        <div>
          <div className="font-display font-bold text-base text-[#9B59FF]">AI/GenAI Assisted RCA & Remediation</div>
          <div className="text-[10px] font-mono text-[#4A5568]">llama-3.3-70B · Red Hat Inference Server (vLLM) · llama-stack agents · RAG over 890 runbooks</div>
        </div>
        <div className="ml-auto flex gap-3 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[rgba(238,0,0,0.3)] bg-[rgba(238,0,0,0.05)]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#EE0000] animate-pulse" />
            <span className="text-[10px] font-mono text-[#EE0000]">{criticalSites.length} CRITICAL</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Fault Site Panel — LEFT */}
        <div className="lg:col-span-1 flex flex-col gap-3">
          {/* Critical Sites */}
          <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="px-3 py-2.5 border-b border-[#1E2936] flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#EE0000]" style={{ boxShadow: '0 0 6px #EE0000', animation: 'pulse-dot 1.5s infinite' }} />
              <span className="text-[10px] font-mono font-bold text-[#EE0000] uppercase">Critical — {criticalSites.length} Sites</span>
            </div>
            <div className="max-h-44 overflow-y-auto">
              {criticalSites.map(site => (
                <div
                  key={site.id}
                  onClick={() => handleSiteSelect(site)}
                  className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-[rgba(238,0,0,0.05)] transition-colors border-b border-[#0D1117]"
                  style={{ borderLeft: selectedSite?.id === site.id ? '2px solid #EE0000' : '2px solid transparent' }}
                >
                  <div>
                    <div className="text-[11px] font-mono font-bold text-[#00D4FF]">{site.id}</div>
                    <div className="text-[9px] font-mono text-[#4A5568]">{site.city} · PRB {site.prb}%</div>
                  </div>
                  <div className="ml-auto text-[10px] font-mono text-[#EE0000] font-bold shrink-0">{site.faultProbability}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* Warning Sites */}
          <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="px-3 py-2.5 border-b border-[#1E2936] flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#FFB800]" />
              <span className="text-[10px] font-mono font-bold text-[#FFB800] uppercase">Warning — {warningSites.length} Sites</span>
            </div>
            <div className="max-h-36 overflow-y-auto">
              {warningSites.slice(0, 8).map(site => (
                <div
                  key={site.id}
                  onClick={() => handleSiteSelect(site)}
                  className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-[rgba(255,184,0,0.04)] transition-colors border-b border-[#0D1117]"
                  style={{ borderLeft: selectedSite?.id === site.id ? '2px solid #FFB800' : '2px solid transparent' }}
                >
                  <div>
                    <div className="text-[11px] font-mono font-bold text-[#00D4FF]">{site.id}</div>
                    <div className="text-[9px] font-mono text-[#4A5568]">{site.city} · {site.latency}ms</div>
                  </div>
                  <div className="ml-auto text-[10px] font-mono text-[#FFB800] font-bold shrink-0">{site.faultProbability}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Predicted */}
          <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="px-3 py-2.5 border-b border-[#1E2936] flex items-center gap-2">
              <span className="text-[10px]">⚡</span>
              <span className="text-[10px] font-mono font-bold text-[#9B59FF] uppercase">AI Predicted — {predictedSites.length}</span>
            </div>
            <div className="max-h-32 overflow-y-auto">
              {predictedSites.slice(0, 6).map(site => (
                <div
                  key={site.id}
                  onClick={() => handleSiteSelect(site)}
                  className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-[rgba(155,89,255,0.04)] transition-colors border-b border-[#0D1117]"
                  style={{ borderLeft: selectedSite?.id === site.id ? '2px solid #9B59FF' : '2px solid transparent' }}
                >
                  <div>
                    <div className="text-[11px] font-mono font-bold text-[#00D4FF]">{site.id}</div>
                    <div className="text-[9px] font-mono text-[#4A5568]">{site.city} · {site.status}</div>
                  </div>
                  <div className="ml-auto text-[10px] font-mono text-[#9B59FF] font-bold shrink-0">{site.faultProbability}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat + Workflow — RIGHT */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* Selected Site Context Bar */}
          {selectedSite && (
            <div className="flex items-center gap-4 px-4 py-3 rounded-lg" style={{ background: '#141A22', border: `1px solid ${statusColor[selectedSite.status]}30` }}>
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: statusColor[selectedSite.status], boxShadow: `0 0 8px ${statusColor[selectedSite.status]}` }} />
              <div className="flex-1 grid grid-cols-6 gap-3 text-[10px] font-mono">
                <div><div className="text-[#4A5568] mb-0.5">SITE</div><div className="text-[#00D4FF] font-bold">{selectedSite.id}</div></div>
                <div><div className="text-[#4A5568] mb-0.5">CITY</div><div className="text-[#F0F4F8]">{selectedSite.city}</div></div>
                <div><div className="text-[#4A5568] mb-0.5">STATUS</div><div className="font-bold capitalize" style={{ color: statusColor[selectedSite.status] }}>{selectedSite.status}</div></div>
                <div><div className="text-[#4A5568] mb-0.5">PRB</div><div style={{ color: selectedSite.prb > 85 ? '#EE0000' : '#FFB800' }}>{selectedSite.prb}%</div></div>
                <div><div className="text-[#4A5568] mb-0.5">LATENCY</div><div style={{ color: selectedSite.latency > 50 ? '#EE0000' : '#00FF88' }}>{selectedSite.latency}ms</div></div>
                <div><div className="text-[#4A5568] mb-0.5">FAULT PROB</div><div className="text-[#FFB800] font-bold">{selectedSite.faultProbability}%</div></div>
              </div>
              {selectedSite.status !== 'healthy' && (
                <button
                  onClick={() => !isTyping && sendMessage(`Generate remediation plan for ${selectedSite.id}`)}
                  className="px-3 py-1.5 rounded text-[10px] font-mono font-bold transition-all shrink-0"
                  style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00FF88' }}
                  disabled={isTyping}
                >
                  ▶ Auto-Remediate
                </button>
              )}
            </div>
          )}

          {/* Chat */}
          <div className="flex flex-col rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936', height: 420 }}>
            <div className="px-4 py-2.5 border-b border-[#1E2936] flex items-center gap-3 shrink-0">
              <span className="font-mono text-xs font-bold text-[#9B59FF]">◈ GenAI RCA TERMINAL</span>
              {selectedSite && <span className="text-[10px] font-mono text-[#4A5568]">Context: {selectedSite.id} | {selectedSite.city} | {selectedSite.technology}</span>}
              {isTyping && (
                <div className="ml-auto flex items-center gap-2 text-[10px] font-mono text-[#9B59FF]">
                  <div className="flex gap-0.5">
                    {[0,150,300].map(d => <span key={d} className="w-1 h-1 rounded-full bg-[#9B59FF] animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
                  </div>
                  AI analyzing...
                </div>
              )}
            </div>

            <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold
                    ${msg.role === 'user' ? 'bg-[rgba(0,212,255,0.2)] text-[#00D4FF] border border-[rgba(0,212,255,0.3)]'
                      : msg.role === 'system' ? 'bg-[rgba(30,41,54,0.8)] text-[#4A5568] border border-[#1E2936]'
                      : 'bg-[rgba(155,89,255,0.2)] text-[#9B59FF] border border-[rgba(155,89,255,0.3)]'}`}>
                    {msg.role === 'user' ? '👤' : msg.role === 'system' ? '⚙' : '🤖'}
                  </div>
                  <div className={`flex-1 max-w-[90%] flex flex-col gap-0.5 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className="rounded-lg px-3 py-2 text-[11px] font-mono"
                      style={{
                        background: msg.role === 'user' ? 'rgba(0,212,255,0.08)' : msg.role === 'system' ? 'rgba(30,41,54,0.5)' : 'rgba(155,89,255,0.05)',
                        border: msg.role === 'user' ? '1px solid rgba(0,212,255,0.2)' : msg.role === 'system' ? '1px solid #1E2936' : '1px solid rgba(155,89,255,0.2)',
                      }}
                    >
                      {msg.role === 'system'
                        ? <pre className="text-[#4A5568] text-[9px] whitespace-pre-wrap font-mono">{msg.content}</pre>
                        : msg.role === 'user'
                        ? <span className="text-[#00D4FF]">{msg.content}</span>
                        : <div className="space-y-0.5">{renderContent(msg.content)}</div>
                      }
                    </div>
                    <span className="text-[8px] font-mono text-[#4A5568]">{msg.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Suggested prompts */}
            <div className="px-3 py-2 border-t border-[#1E2936] flex gap-2 overflow-x-auto shrink-0">
              {suggestedPrompts.map(p => (
                <button key={p} onClick={() => sendMessage(p)} disabled={isTyping}
                  className="shrink-0 text-[9px] font-mono px-2.5 py-1.5 rounded border border-[rgba(155,89,255,0.3)] text-[#9B59FF] hover:bg-[rgba(155,89,255,0.1)] transition-colors disabled:opacity-40">
                  {p}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-3 pb-3 pt-2 flex gap-2 shrink-0">
              <input type="text" value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
                placeholder={`Analyze a site, e.g. "Analyze ${criticalSites[0]?.id}" or "Show critical sites"...`}
                className="flex-1 px-3 py-2 rounded text-[11px] font-mono outline-none"
                style={{ background: '#141A22', border: '1px solid #1E2936', color: '#F0F4F8' }}
                disabled={isTyping}
              />
              <button onClick={() => sendMessage(input)} disabled={isTyping || !input.trim()}
                className="px-4 py-2 rounded text-xs font-mono font-bold transition-all disabled:opacity-40"
                style={{ background: '#EE0000', color: '#fff', boxShadow: '0 0 12px rgba(238,0,0,0.3)' }}>
                Send
              </button>
            </div>
          </div>

          {/* Agentic Pipeline + History — Bottom Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
              <h3 className="font-display font-bold text-sm text-white mb-3">Agentic AI Pipeline</h3>
              <div className="space-y-2">
                {workflowNodes.map((node, i) => (
                  <div key={node.id} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: node.color, boxShadow: `0 0 4px ${node.color}` }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-mono font-bold text-[#F0F4F8]">{node.label}</div>
                      <div className="text-[9px] font-mono text-[#4A5568]">{node.desc}</div>
                    </div>
                    {i < workflowNodes.length - 1 && <div className="text-[#1E2936] text-[9px] shrink-0">↓</div>}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
              <h3 className="font-display font-bold text-sm text-white mb-3">Recent RCA Cases</h3>
              <div className="space-y-1.5">
                {rcaHistory.map((r) => (
                  <div key={r.id} className="p-2 rounded" style={{ background: '#141A22' }}>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-mono text-[#00D4FF]">{r.site}</span>
                      <span className="text-[9px] font-mono" style={{ color: r.status === 'active' ? '#FFB800' : '#00FF88' }}>
                        {r.status === 'active' ? '● ACTIVE' : `✓ ${r.duration}`}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-[#8B9BB4]">{r.fault} — {r.city}</div>
                    <div className="text-[9px] font-mono text-[#9B59FF]">AI confidence: {r.confidence}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
