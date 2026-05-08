import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ranSites, type RANSite } from '../data/ranSites';

// ── Helpers ────────────────────────────────────────────────────────────────────

const statusColor: Record<string, string> = {
  critical: '#EE0000', warning: '#FFB800', healthy: '#00FF88', degraded: '#00D4FF',
};

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getSiteAlarms(site: RANSite) {
  const alarmTypes = [
    { code: 'PRB-OVERLOAD', msg: 'Physical Resource Block utilization exceeded 90% threshold', sev: 'critical' },
    { code: 'HO-FAIL', msg: 'Handover failure rate above 6% — neighbor relation degraded', sev: 'warning' },
    { code: 'THERMAL-WARN', msg: 'Equipment temperature 8°C above baseline thermal limit', sev: 'warning' },
    { code: 'LATENCY-SPIKE', msg: 'UL/DL latency deviation +42% from 7-day rolling average', sev: 'warning' },
    { code: 'VSWR-ALM', msg: 'VSWR reading 2.4 on sector 2 — antenna feed suspected', sev: 'critical' },
    { code: 'BACKHAUL-DEGRADE', msg: 'Transport link packet loss 1.8% — BH path degraded', sev: 'warning' },
    { code: 'SW-EXCEPTION', msg: 'BBU software exception — L2 scheduler restart detected', sev: 'critical' },
    { code: 'SINR-DROP', msg: 'SINR on PUSCH dropped 8dB — inter-cell interference suspected', sev: 'warning' },
  ];
  const count = site.alarmCount || 0;
  return Array.from({ length: count }, (_, i) => {
    const r = seededRandom(parseInt(site.id.replace(/\D/g, '')) * 13 + i * 7);
    const alarm = alarmTypes[Math.floor(r * alarmTypes.length)];
    const minsAgo = Math.round(5 + seededRandom(i * 31) * 120);
    return {
      id: `ALM-${site.id}-${String(i + 1).padStart(3, '0')}`,
      ...alarm,
      raisedAt: `${minsAgo}m ago`,
      cleared: site.status === 'healthy',
    };
  });
}

function getSiteTimeline(site: RANSite) {
  const events = [
    { icon: '⚠', color: '#EE0000', msg: `${site.status === 'critical' ? 'CRITICAL alarm raised' : 'Warning alarm raised'} — ${site.alarmCount} active alarms`, time: '09:14' },
    { icon: '🤖', color: '#9B59FF', msg: `AI anomaly detection triggered — PRB ${site.prb}% flagged`, time: '09:12' },
    { icon: '📊', color: '#00D4FF', msg: `Telemetry correlation complete — fault probability ${site.faultProbability}%`, time: '09:10' },
    { icon: '⚡', color: '#FFB800', msg: `Performance counter batch ingested — 900 KPIs processed`, time: '08:45' },
    { icon: '✓', color: '#00FF88', msg: `Previous incident INC-${Math.floor(4800 + seededRandom(parseInt(site.id.replace(/\D/g, ''))) * 20)} auto-resolved`, time: '07:30' },
    { icon: '🔧', color: '#00D4FF', msg: `Configuration sync completed — CM snapshot updated`, time: '06:00' },
    { icon: '📡', color: '#8B9BB4', msg: `Site health check passed — all sector beams nominal`, time: '00:00' },
  ];
  return events;
}

function getSiteKPIHistory(site: RANSite) {
  const seed = parseInt(site.id.replace(/\D/g, ''));
  return Array.from({ length: 24 }, (_, i) => ({
    t: `${String(i).padStart(2, '0')}:00`,
    prb: Math.round(site.prb * (0.7 + seededRandom(seed + i * 3) * 0.6)),
    latency: Math.round(site.latency * (0.8 + seededRandom(seed + i * 7) * 0.5)),
    tp: Math.round(site.throughput * (0.75 + seededRandom(seed + i * 11) * 0.5)),
    ues: Math.round(site.activeUEs * (0.6 + seededRandom(seed + i * 5) * 0.8)),
  }));
}

// ── RCA Logic (inline) ─────────────────────────────────────────────────────────

interface Message {
  id: string; role: 'user' | 'assistant' | 'system'; content: string; ts: string;
}

function generateRCAResponse(site: RANSite): string {
  const faultType = site.prb > 90 ? 'PRB Overload — Critical Capacity Breach'
    : site.latency > 80 ? 'Latency Anomaly — Backhaul/Routing Issue'
    : site.status === 'critical' ? 'Multi-KPI Degradation — Hardware Fault Pattern'
    : site.status === 'warning' ? 'Pre-Congestion State — KPI Drift Pattern'
    : 'Anomaly Detected — Monitoring';

  return `**Root Cause Analysis — ${site.id} (${site.city})**

**Site:** ${site.type.replace('_', ' ').toUpperCase()} | ${site.vendor} | ${site.technology} | ${site.frequency}
**Active UEs:** ${site.activeUEs.toLocaleString()} | **Uptime:** ${site.uptime}%

**Fault Classification:** ${faultType}

**Anomaly Indicators:**
• PRB Utilization: ${site.prb}% ${site.prb > 85 ? '⚠ CRITICAL' : site.prb > 70 ? '⚠ WARNING' : '✓ OK'}
• Throughput: ${site.throughput} Mbps ${site.throughput < 200 ? '⚠ Degraded' : '✓ Normal'}
• Latency: ${site.latency} ms ${site.latency > 50 ? '⚠ High' : '✓ Normal'}
• Fault Probability: ${site.faultProbability}%

**Root Cause (AI ${site.faultProbability > 70 ? '92%' : '78%'} confidence):**
${site.prb > 85
    ? `1. [PRIMARY] Physical Resource Block exhaustion on ${site.frequency}\n2. [CONTRIBUTING] High UE density (${site.activeUEs} UEs) — peak loading\n3. [SECONDARY] No active load-balancing neighbor on X2 interface`
    : site.latency > 60
    ? `1. [PRIMARY] Backhaul congestion — transport layer latency spike\n2. [CONTRIBUTING] QoS policy mismatch — VoLTE packets deprioritized\n3. [SECONDARY] PDCP reordering timer suboptimal for current mix`
    : `1. [PRIMARY] KPI drift over 4h — thermal or firmware degradation\n2. [CONTRIBUTING] ${site.vendor} baseband unit showing elevated counters\n3. [SECONDARY] Interference from adjacent cell — SINR below threshold`
  }

**Impact:** ~${Math.round(site.activeUEs * 0.12)} subscribers affected | ${site.alarmCount} active alarms
**Model:** llama-3.3-70B on Red Hat Inference Server | RAG: 890 runbooks`;
}

function generateRemediationResponse(site: RANSite): string {
  return `**Automated Remediation Plan — ${site.id}**

**Immediate Actions (Agentic AI):**
${site.prb > 85
    ? `Step 1: [EXECUTING] X2 load balance → adjacent cells\n         Target: Offload 30% PRB via handover steering\n\nStep 2: [QUEUED] DSS activation — redistribute spectrum\n         Redistribute to high-demand sectors\n\nStep 3: [QUEUED] QoS policy — background traffic de-prioritize`
    : site.latency > 60
    ? `Step 1: [EXECUTING] PDCP reordering timer: 40ms → 25ms\n\nStep 2: [QUEUED] Backhaul route failover\n         Primary: 34ms degraded → standby 8ms path\n\nStep 3: [QUEUED] QoS DSCP remarking for VoLTE`
    : `Step 1: [EXECUTING] Remote BBU health check + soft reset\n         Clear error counters, reload firmware\n\nStep 2: [QUEUED] Antenna tilt optimization via RET\n\nStep 3: [QUEUED] Neighbor interference coordination`
  }

**Field Actions:**
${site.status === 'critical' ? `• Field engineer dispatch — ETA 45 min\n• Spare ${site.vendor} module reserved from ${site.city} depot` : '• Remote resolution — no field dispatch required'}

**ETA:**
• Auto-stabilization: ${site.prb > 85 ? '8–12' : '5–8'} minutes
• Full KPI normalization: ${site.status === 'critical' ? '20–35' : '10–18'} minutes

**Rollback Guard:** ✅ Active — 5-min KPI validation window post-change`;
}

// ── Mini RCA Chat ──────────────────────────────────────────────────────────────

function RCAChat({ site }: { site: RANSite }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0', role: 'system',
      content: `◈ AI RCA initialized — ${site.id} loaded\n◈ ${site.vendor} ${site.technology} @ ${site.city}\n◈ PRB: ${site.prb}% | Latency: ${site.latency}ms | Fault prob: ${site.faultProbability}%\n◈ 890 runbooks indexed | llama-3.3-70B ready`,
      ts: new Date().toLocaleTimeString(),
    }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [messages]);

  function addMsg(msgs: Omit<Message, 'id'>[]) {
    let delay = 0;
    msgs.forEach((m, i) => {
      delay += i === 0 ? 500 : 1600;
      setTimeout(() => {
        setMessages(p => [...p, { ...m, id: `${Date.now()}-${i}` }]);
        if (i === msgs.length - 1) setTyping(false);
      }, delay);
    });
  }

  function send(text: string) {
    if (!text.trim() || typing) return;
    setInput('');
    setTyping(true);
    setMessages(p => [...p, { id: Date.now().toString(), role: 'user', content: text, ts: new Date().toLocaleTimeString() }]);
    const t = text.toLowerCase();
    if (t.includes('remedi') || t.includes('fix') || t.includes('resol')) {
      addMsg([
        { role: 'system', content: `◈ Generating remediation plan for ${site.id}...`, ts: new Date().toLocaleTimeString() },
        { role: 'assistant', content: generateRemediationResponse(site), ts: new Date().toLocaleTimeString() },
      ]);
    } else if (t.includes('rca') || t.includes('root') || t.includes('cause') || t.includes('analyz') || t.includes('why')) {
      addMsg([
        { role: 'system', content: `◈ Running root cause analysis...`, ts: new Date().toLocaleTimeString() },
        { role: 'assistant', content: generateRCAResponse(site), ts: new Date().toLocaleTimeString() },
      ]);
    } else if (t.includes('impac') || t.includes('subscriber') || t.includes('ue')) {
      addMsg([{ role: 'assistant', content: `**Subscriber Impact — ${site.id}**\n\n• Affected subscribers: ~${Math.round(site.activeUEs * 0.12).toLocaleString()}\n• Active UEs on site: ${site.activeUEs.toLocaleString()}\n• SLA breach risk: ${site.status === 'critical' ? 'HIGH — enterprise SLAs at risk' : 'MEDIUM — consumer impact'}\n• Complaint prediction: ${Math.round(site.activeUEs * 0.006)} tickets expected in next 2h\n• NPS impact: -${site.status === 'critical' ? '4.2' : '1.8'} points if unresolved`, ts: new Date().toLocaleTimeString() }]);
    } else if (t.includes('neighbor') || t.includes('adjacent') || t.includes('handover')) {
      const neighborIdx = parseInt(site.id.replace(/\D/g, '')) % ranSites.length;
      const n1 = ranSites[(neighborIdx + 1) % ranSites.length];
      const n2 = ranSites[(neighborIdx + 2) % ranSites.length];
      addMsg([{ role: 'assistant', content: `**Neighbor Cell Analysis — ${site.id}**\n\n• Best neighbor for offload: ${n1.id} (${n1.city}) — PRB: ${n1.prb}% — capacity available: ${100 - n1.prb}%\n• Secondary neighbor: ${n2.id} (${n2.city}) — PRB: ${n2.prb}%\n• X2 interface status: Active\n• Recommended handover steering: Send 30% UEs to ${n1.id}\n• Estimated PRB relief on ${site.id}: -28%`, ts: new Date().toLocaleTimeString() }]);
    } else {
      addMsg([{ role: 'assistant', content: `**AI NOC Assistant — ${site.id}**\n\nI can help with:\n• RCA — "Analyze root cause" or "Why is this site failing?"\n• Remediation — "Generate fix plan" or "Resolve this"\n• Impact — "How many subscribers affected?"\n• Neighbors — "Show neighbor cells"\n\nCurrent status: ${site.status.toUpperCase()} | Fault probability: ${site.faultProbability}%`, ts: new Date().toLocaleTimeString() }]);
    }
  }

  function renderContent(content: string) {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) return <div key={i} className="font-bold text-[#F0F4F8] mt-2 first:mt-0 text-[11px]">{line.replace(/\*\*/g, '')}</div>;
      if (line.startsWith('• ') || line.startsWith('- ')) return <div key={i} className="flex gap-2 text-[10px]"><span className="text-[#00D4FF] shrink-0">•</span><span className="text-[#8B9BB4]">{line.slice(2)}</span></div>;
      if (line.match(/^\d+\.\s/) || line.startsWith('Step ')) return <div key={i} className="text-[10px] font-mono text-[#00FF88] bg-[rgba(0,255,136,0.04)] px-2 py-0.5 rounded my-0.5">{line}</div>;
      if (line.trim() === '') return <div key={i} className="h-1" />;
      if (line.includes('⚠') || line.includes('CRITICAL') || line.includes('[PRIMARY]')) return <div key={i} className="text-[10px] text-[#EE0000]">{line}</div>;
      if (line.includes('✓') || line.includes('[EXECUTING]')) return <div key={i} className="text-[10px] text-[#00FF88]">{line}</div>;
      return <div key={i} className="text-[10px] text-[#8B9BB4]">{line}</div>;
    }).filter(Boolean);
  }

  const prompts = ['Analyze root cause', 'Generate fix plan', 'How many subscribers affected?', 'Show neighbor cells'];

  return (
    <div className="flex flex-col rounded-lg overflow-hidden" style={{ background: '#080B0F', border: '1px solid #1E2936', height: 380 }}>
      <div className="px-3 py-2 border-b border-[#1E2936] flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-mono font-bold text-[#9B59FF]">◈ GenAI RCA — {site.id}</span>
        {typing && (
          <div className="ml-auto flex items-center gap-1.5 text-[9px] font-mono text-[#9B59FF]">
            {[0,150,300].map(d => <span key={d} className="w-1 h-1 rounded-full bg-[#9B59FF] animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
            thinking...
          </div>
        )}
      </div>
      <div ref={ref} className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[9px]
              ${msg.role === 'user' ? 'bg-[rgba(0,212,255,0.2)] text-[#00D4FF] border border-[rgba(0,212,255,0.3)]'
                : msg.role === 'system' ? 'bg-[#1E2936] text-[#4A5568]'
                : 'bg-[rgba(155,89,255,0.2)] text-[#9B59FF] border border-[rgba(155,89,255,0.3)]'}`}>
              {msg.role === 'user' ? '👤' : msg.role === 'system' ? '⚙' : '🤖'}
            </div>
            <div className={`flex-1 max-w-[92%] ${msg.role === 'user' ? 'items-end flex flex-col' : ''}`}>
              <div className="rounded px-2.5 py-1.5 font-mono"
                style={{
                  background: msg.role === 'user' ? 'rgba(0,212,255,0.08)' : msg.role === 'system' ? 'rgba(30,41,54,0.5)' : 'rgba(155,89,255,0.05)',
                  border: msg.role === 'user' ? '1px solid rgba(0,212,255,0.2)' : msg.role === 'system' ? '1px solid #1E2936' : '1px solid rgba(155,89,255,0.2)',
                }}>
                {msg.role === 'system'
                  ? <pre className="text-[8px] font-mono text-[#4A5568] whitespace-pre-wrap">{msg.content}</pre>
                  : msg.role === 'user'
                  ? <span className="text-[11px] text-[#00D4FF]">{msg.content}</span>
                  : <div className="space-y-0.5">{renderContent(msg.content)}</div>
                }
              </div>
              <span className="text-[7px] font-mono text-[#2D3F55] mt-0.5">{msg.ts}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="px-2 py-1.5 border-t border-[#1E2936] flex gap-1 overflow-x-auto shrink-0">
        {prompts.map(p => (
          <button key={p} onClick={() => send(p)} disabled={typing}
            className="shrink-0 text-[8px] font-mono px-2 py-1 rounded border border-[rgba(155,89,255,0.3)] text-[#9B59FF] hover:bg-[rgba(155,89,255,0.1)] transition-colors disabled:opacity-40 whitespace-nowrap">
            {p}
          </button>
        ))}
      </div>
      <div className="px-2 pb-2 pt-1 flex gap-2 shrink-0">
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send(input)}
          placeholder={`Ask about ${site.id}...`}
          className="flex-1 px-2.5 py-1.5 rounded text-[11px] font-mono outline-none"
          style={{ background: '#141A22', border: '1px solid #1E2936', color: '#F0F4F8' }}
          disabled={typing}
        />
        <button onClick={() => send(input)} disabled={typing || !input.trim()}
          className="px-3 py-1.5 rounded text-[10px] font-mono font-bold disabled:opacity-40 transition-all"
          style={{ background: '#EE0000', color: '#fff', boxShadow: '0 0 8px rgba(238,0,0,0.3)' }}>
          Send
        </button>
      </div>
    </div>
  );
}

// ── SiteDetailSheet ────────────────────────────────────────────────────────────

type Tab = 'overview' | 'kpis' | 'rca' | 'timeline';

interface SiteDetailSheetProps {
  site: RANSite | null;
  onClose: () => void;
}

export function SiteDetailSheet({ site, onClose }: SiteDetailSheetProps) {
  const [tab, setTab] = useState<Tab>('overview');
  const [alarms, setAlarms] = useState<ReturnType<typeof getSiteAlarms>>([]);
  const [timeline, setTimeline] = useState<ReturnType<typeof getSiteTimeline>>([]);
  const [kpiHistory, setKpiHistory] = useState<ReturnType<typeof getSiteKPIHistory>>([]);

  useEffect(() => {
    if (site) {
      setAlarms(getSiteAlarms(site));
      setTimeline(getSiteTimeline(site));
      setKpiHistory(getSiteKPIHistory(site));
      setTab('overview');
    }
  }, [site?.id]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!site) return null;

  const sc = statusColor[site.status] || '#8B9BB4';
  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'kpis', label: 'KPI History' },
    { id: 'rca', label: 'AI / RCA' },
    { id: 'timeline', label: 'Timeline' },
  ];

  const CT = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#141A22', border: '1px solid #1E2936', borderRadius: 4, padding: '6px 10px' }}>
        <p className="text-[#8B9BB4] text-[9px] font-mono mb-0.5">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="text-[9px] font-mono" style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className="fixed top-0 right-0 h-screen z-50 flex flex-col overflow-hidden"
        style={{
          width: 'min(900px, 80vw)',
          background: '#0D1117',
          borderLeft: `1px solid ${sc}40`,
          boxShadow: `-8px 0 40px rgba(0,0,0,0.6), 0 0 1px ${sc}60`,
          animation: 'slideInRight 0.25s ease-out',
        }}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#1E2936] flex items-center gap-4 shrink-0"
          style={{ background: 'rgba(13,17,23,0.98)' }}>
          <div className="w-3 h-3 rounded-full shrink-0" style={{ background: sc, boxShadow: `0 0 10px ${sc}` }} />
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-xl text-white">{site.id}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold" style={{ background: `${sc}18`, color: sc, border: `1px solid ${sc}30` }}>{site.status}</span>
              <span className="text-xs font-mono text-[#4A5568]">{site.type.replace('_', ' ')} · {site.vendor} · {site.technology}</span>
            </div>
            <div className="text-xs font-mono text-[#8B9BB4] mt-0.5">{site.name} · {site.city}, {site.state}</div>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-mono shrink-0">
            <div className="text-center">
              <div style={{ color: site.prb > 85 ? '#EE0000' : '#FFB800' }} className="font-bold text-base">{site.prb}%</div>
              <div className="text-[#4A5568]">PRB</div>
            </div>
            <div className="text-center">
              <div style={{ color: site.latency > 50 ? '#EE0000' : '#00FF88' }} className="font-bold text-base">{site.latency}ms</div>
              <div className="text-[#4A5568]">LATENCY</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-base" style={{ color: site.faultProbability > 70 ? '#EE0000' : '#FFB800' }}>{site.faultProbability}%</div>
              <div className="text-[#4A5568]">FAULT PROB</div>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-[#4A5568] hover:text-[#F0F4F8] hover:bg-[#1E2936] transition-all shrink-0 text-sm font-mono">
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#1E2936] shrink-0 px-5 gap-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="px-4 py-2.5 text-xs font-mono transition-all duration-150 border-b-2"
              style={{
                color: tab === t.id ? '#F0F4F8' : '#4A5568',
                borderBottomColor: tab === t.id ? sc : 'transparent',
                background: 'transparent',
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">

          {/* ── OVERVIEW TAB ── */}
          {tab === 'overview' && (
            <div className="space-y-4">
              {/* KPI grid */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { l: 'Throughput', v: `${site.throughput} Mbps`, c: '#00D4FF' },
                  { l: 'Active UEs', v: site.activeUEs.toLocaleString(), c: '#9B59FF' },
                  { l: 'Uptime', v: `${site.uptime}%`, c: '#00FF88' },
                  { l: 'Alarm Count', v: site.alarmCount, c: site.alarmCount > 5 ? '#EE0000' : '#FFB800' },
                ].map(m => (
                  <div key={m.l} className="rounded-lg p-3 text-center" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
                    <div className="text-[9px] font-mono text-[#4A5568] uppercase mb-1">{m.l}</div>
                    <div className="font-display font-bold text-lg" style={{ color: m.c }}>{m.v}</div>
                  </div>
                ))}
              </div>

              {/* Site info */}
              <div className="rounded-lg p-4" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
                <div className="text-[10px] font-mono font-bold text-[#4A5568] uppercase mb-3">Site Information</div>
                <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                  {[
                    { l: 'Site ID', v: site.id },
                    { l: 'Name', v: site.name },
                    { l: 'City', v: `${site.city}, ${site.state}` },
                    { l: 'Type', v: site.type.replace('_', ' ').toUpperCase() },
                    { l: 'Vendor', v: site.vendor },
                    { l: 'Technology', v: site.technology },
                    { l: 'Frequency', v: site.frequency },
                    { l: 'Coordinates', v: `${site.lat.toFixed(3)}, ${site.lng.toFixed(3)}` },
                    { l: 'Last Incident', v: site.lastIncident },
                  ].map(f => (
                    <div key={f.l}>
                      <div className="text-[#4A5568] text-[9px] mb-0.5">{f.l}</div>
                      <div className="text-[#F0F4F8]">{f.v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alarms */}
              {alarms.length > 0 && (
                <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #1E2936' }}>
                  <div className="px-4 py-2.5 border-b border-[#1E2936] flex items-center justify-between" style={{ background: '#141A22' }}>
                    <span className="text-xs font-mono font-bold text-[#EE0000]">Active Alarms ({alarms.length})</span>
                    <span className="text-[10px] font-mono text-[#4A5568]">Click → AI RCA</span>
                  </div>
                  <div className="divide-y divide-[#0D1117]">
                    {alarms.map(alarm => (
                      <div key={alarm.id}
                        className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-[rgba(238,0,0,0.04)]"
                        onClick={() => setTab('rca')}
                      >
                        <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: alarm.sev === 'critical' ? '#EE0000' : '#FFB800', boxShadow: alarm.sev === 'critical' ? '0 0 4px #EE0000' : 'none' }} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-mono font-bold" style={{ color: alarm.sev === 'critical' ? '#EE0000' : '#FFB800' }}>{alarm.code}</span>
                            <span className="text-[8px] font-mono text-[#4A5568]">{alarm.id}</span>
                          </div>
                          <p className="text-[10px] font-mono text-[#8B9BB4]">{alarm.msg}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[9px] font-mono text-[#4A5568]">{alarm.raisedAt}</span>
                          <span className="text-[9px] font-mono text-[#9B59FF]">→ RCA</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick RCA summary */}
              <div className="rounded-lg p-4" style={{ background: 'rgba(155,89,255,0.04)', border: '1px solid rgba(155,89,255,0.2)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold text-[#9B59FF]">AI Quick Assessment</span>
                  <button onClick={() => setTab('rca')} className="text-[9px] font-mono text-[#9B59FF] hover:text-white transition-colors">Open RCA Chat →</button>
                </div>
                <p className="text-[10px] font-mono text-[#8B9BB4] leading-relaxed">
                  {site.prb > 85 ? `PRB utilization critical at ${site.prb}%. Immediate load balancing recommended. ${Math.round(site.activeUEs * 0.12)} subscribers at risk.`
                    : site.latency > 60 ? `Elevated latency (${site.latency}ms). Backhaul degradation suspected. VoLTE quality impacted.`
                    : site.status === 'critical' ? `Multi-KPI degradation pattern. Fault probability ${site.faultProbability}%. Hardware inspection recommended.`
                    : `Site showing ${site.status} indicators. Fault probability ${site.faultProbability}%. Monitoring active.`}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#9B59FF] animate-pulse" />
                  <span className="text-[9px] font-mono text-[#9B59FF]">llama-3.3-70B | Red Hat Inference Server | Confidence: {site.faultProbability > 70 ? 92 : 78}%</span>
                </div>
              </div>
            </div>
          )}

          {/* ── KPI HISTORY TAB ── */}
          {tab === 'kpis' && (
            <div className="space-y-4">
              {[
                { key: 'prb', label: 'PRB Utilization (%)', color: site.prb > 85 ? '#EE0000' : '#FFB800', threshold: 85 },
                { key: 'latency', label: 'Latency (ms)', color: site.latency > 50 ? '#EE0000' : '#00D4FF', threshold: 50 },
                { key: 'tp', label: 'Throughput (Mbps)', color: '#00D4FF', threshold: null },
                { key: 'ues', label: 'Active UEs', color: '#9B59FF', threshold: null },
              ].map(({ key, label, color, threshold }) => (
                <div key={key} className="rounded-lg p-4" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold text-[#F0F4F8]">{label}</span>
                    <span className="text-xs font-mono font-bold" style={{ color }}>
                      Current: {key === 'prb' ? site.prb : key === 'latency' ? site.latency : key === 'tp' ? site.throughput : site.activeUEs}
                      {key === 'prb' ? '%' : key === 'latency' ? 'ms' : key === 'tp' ? ' Mbps' : ''}
                    </span>
                  </div>
                  <ResponsiveContainer width="100%" height={100}>
                    <LineChart data={kpiHistory} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                      <CartesianGrid stroke="#1E2936" strokeDasharray="3 3" />
                      <XAxis dataKey="t" stroke="#1E2936" tick={{ fill: '#2D3F55', fontSize: 8, fontFamily: 'JetBrains Mono' }} interval={5} />
                      <YAxis stroke="#1E2936" tick={{ fill: '#2D3F55', fontSize: 8, fontFamily: 'JetBrains Mono' }} />
                      <Tooltip content={<CT />} />
                      <Line type="monotone" dataKey={key} stroke={color} strokeWidth={1.5} dot={false} name={label} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>
          )}

          {/* ── RCA TAB ── */}
          {tab === 'rca' && (
            <div className="space-y-4">
              {/* Model Card */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { l: 'Model', v: 'llama-3.3-70B', c: '#9B59FF' },
                  { l: 'Inference', v: 'Red Hat AI (vLLM)', c: '#EE0000' },
                  { l: 'Framework', v: 'llama-stack', c: '#00D4FF' },
                  { l: 'Runbooks', v: '890 indexed', c: '#FFB800' },
                ].map(m => (
                  <div key={m.l} className="rounded p-2.5 text-center" style={{ background: '#141A22', border: '1px solid #1E2936' }}>
                    <div className="text-[8px] font-mono text-[#4A5568] uppercase mb-1">{m.l}</div>
                    <div className="text-[10px] font-mono font-bold" style={{ color: m.c }}>{m.v}</div>
                  </div>
                ))}
              </div>
              <RCAChat site={site} />
            </div>
          )}

          {/* ── TIMELINE TAB ── */}
          {tab === 'timeline' && (
            <div className="space-y-2">
              <div className="text-[10px] font-mono text-[#4A5568] mb-3 uppercase">Event log — {site.id} · Last 24 hours</div>
              {timeline.map((ev, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0" style={{ background: `${ev.color}18`, border: `1px solid ${ev.color}40` }}>
                      {ev.icon}
                    </div>
                    {i < timeline.length - 1 && <div className="w-px h-6 bg-[#1E2936] mt-1" />}
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[9px] font-mono text-[#4A5568]">{ev.time}</span>
                    </div>
                    <p className="text-[11px] font-mono text-[#8B9BB4]">{ev.msg}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}
