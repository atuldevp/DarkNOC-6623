const layers = [
  {
    id: 'data',
    label: 'DATA INGESTION LAYER',
    color: '#00D4FF',
    components: [
      { name: 'RAN Telemetry', desc: '5G NR / LTE KPIs', icon: '📡' },
      { name: 'OSS/BSS Feeds', desc: 'Fault & alarm streams', icon: '⚙' },
      { name: 'Customer Data', desc: 'CRM / experience signals', icon: '👤' },
      { name: 'Network Probes', desc: 'IPFIX / DPI / VoLTE', icon: '🔍' },
    ]
  },
  {
    id: 'platform',
    label: 'RED HAT AI PLATFORM',
    color: '#EE0000',
    highlight: true,
    components: [
      { name: 'OpenShift AI', desc: 'ML model lifecycle & serving', icon: '🔴', tag: 'Red Hat' },
      { name: 'Red Hat Inference Server', desc: 'vLLM-based LLM serving at scale', icon: '⚡', tag: 'Red Hat' },
      { name: 'llama-stack', desc: 'Agentic AI framework & tool calling', icon: '🦙', tag: 'Meta + Red Hat' },
      { name: 'Red Hat OpenShift', desc: 'Kubernetes platform — multi-cloud', icon: '🔴', tag: 'Red Hat' },
    ]
  },
  {
    id: 'ai',
    label: 'AI/ML INTELLIGENCE LAYER',
    color: '#9B59FF',
    components: [
      { name: 'Fault Prediction Model', desc: 'Time-series LSTM + XGBoost', icon: '⚡' },
      { name: 'Anomaly Detection', desc: 'Isolation Forest + Autoencoder', icon: '🎯' },
      { name: 'GenAI RCA Engine', desc: 'llama-3.3-70B + RAG runbooks', icon: '🤖' },
      { name: 'Capacity Forecasting', desc: 'Prophet + Neural ODE', icon: '📈' },
    ]
  },
  {
    id: 'agentic',
    label: 'AGENTIC AI LAYER',
    color: '#00FF88',
    components: [
      { name: 'Remediation Agent', desc: 'Tool-calling + runbook execution', icon: '🔧' },
      { name: 'Orchestration Agent', desc: 'Multi-step workflow coordination', icon: '🎼' },
      { name: 'Planning Agent', desc: 'Capacity & optimization planning', icon: '🗺' },
      { name: 'Human-in-Loop', desc: 'Approval gates for critical changes', icon: '👁' },
    ]
  },
  {
    id: 'noc',
    label: 'NOC OPERATIONS LAYER',
    color: '#FFB800',
    components: [
      { name: 'AI NOC Dashboard', desc: 'This UI — real-time situational awareness', icon: '🖥' },
      { name: 'Alert Management', desc: 'Enriched, de-duplicated alerts', icon: '🔔' },
      { name: 'SLA Monitoring', desc: 'Real-time breach detection', icon: '📋' },
      { name: 'Reporting & Analytics', desc: 'Operational & executive views', icon: '📊' },
    ]
  },
];

const integrations = [
  { name: 'Ericsson ENIQ', type: 'OSS', color: '#00D4FF' },
  { name: 'Nokia NetAct', type: 'OSS', color: '#00D4FF' },
  { name: 'ServiceNow', type: 'ITSM', color: '#FFB800' },
  { name: 'Grafana', type: 'Observability', color: '#9B59FF' },
  { name: 'Kafka / AMQ Streams', type: 'Streaming', color: '#00FF88' },
  { name: 'Elasticsearch', type: 'Log Analytics', color: '#EE0000' },
  { name: 'Prometheus', type: 'Metrics', color: '#FFB800' },
  { name: 'Ansible Automation', type: 'Execution', color: '#EE0000' },
];

const modelSpecs = [
  { model: 'llama-3.3-70B-Instruct', use: 'GenAI RCA & NL Analysis', serving: 'Red Hat Inference Server (vLLM)', quantization: 'INT4 AWQ', tokens: '128K ctx' },
  { model: 'llama-3.1-8B-Instruct', use: 'Alert classification & triage', serving: 'Red Hat Inference Server', quantization: 'FP16', tokens: '32K ctx' },
  { model: 'Custom LSTM (in-house)', use: 'Fault prediction time-series', serving: 'OpenShift AI Model Server', quantization: 'N/A', tokens: 'Regression' },
  { model: 'Isolation Forest', use: 'Anomaly detection', serving: 'OpenShift AI', quantization: 'N/A', tokens: 'Streaming' },
];

export function Architecture() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">AI NOC Architecture</h2>
          <p className="text-xs font-mono text-[#4A5568] mt-1">Built on Red Hat AI — OpenShift AI · Inference Server · llama-stack · Agentic Frameworks</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Red Hat Logo */}
          <div className="flex items-center gap-3 px-4 py-2 rounded-lg" style={{ background: 'rgba(238,0,0,0.05)', border: '1px solid rgba(238,0,0,0.2)' }}>
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none">
              <ellipse cx="50" cy="72" rx="38" ry="16" fill="#EE0000"/>
              <path d="M 20 55 Q 22 35 50 30 Q 78 35 80 55 Q 78 70 50 70 Q 22 70 20 55Z" fill="#EE0000"/>
              <path d="M 34 55 Q 35 45 50 43 Q 58 43 62 48 L 66 48 Q 62 38 50 36 Q 36 36 30 48 L 34 48 Z" fill="#1A1A1A"/>
            </svg>
            <div>
              <div className="font-display font-bold text-sm text-white">Red Hat</div>
              <div className="text-[10px] font-mono text-[#EE0000]">Enterprise AI Platform</div>
            </div>
          </div>
        </div>
      </div>

      {/* Architecture Layers */}
      <div className="space-y-3">
        {layers.map((layer) => (
          <div
            key={layer.id}
            className="rounded-lg overflow-hidden"
            style={{
              background: layer.highlight ? `rgba(238,0,0,0.04)` : '#0D1117',
              border: `1px solid ${layer.color}${layer.highlight ? '50' : '25'}`,
              boxShadow: layer.highlight ? `0 0 20px rgba(238,0,0,0.08)` : 'none',
            }}
          >
            <div
              className="px-4 py-2.5 border-b flex items-center gap-3"
              style={{ borderColor: `${layer.color}20`, background: `${layer.color}08` }}
            >
              <div className="w-2 h-2 rounded-full" style={{ background: layer.color, boxShadow: `0 0 6px ${layer.color}` }} />
              <span className="text-[11px] font-mono font-bold tracking-widest" style={{ color: layer.color }}>{layer.label}</span>
              {layer.highlight && (
                <span className="ml-2 text-[10px] font-mono px-2 py-0.5 rounded border" style={{ color: '#EE0000', borderColor: 'rgba(238,0,0,0.3)', background: 'rgba(238,0,0,0.1)' }}>
                  ◈ POWERED BY RED HAT
                </span>
              )}
            </div>
            <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              {layer.components.map((comp, i) => (
                <div
                  key={i}
                  className="rounded p-3 flex flex-col gap-1.5 group hover:border-opacity-60 transition-all"
                  style={{ background: '#141A22', border: `1px solid ${layer.color}15` }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{comp.icon}</span>
                    <div>
                      <div className="text-xs font-mono font-bold text-[#F0F4F8]">{comp.name}</div>
                      {(comp as any).tag && (
                        <div className="text-[9px] font-mono text-[#EE0000]">{(comp as any).tag}</div>
                      )}
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-[#4A5568]">{comp.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Data Flow Arrow */}
      <div className="flex items-center justify-center py-2">
        <div className="flex items-center gap-2 text-[10px] font-mono text-[#4A5568]">
          <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#1E2936] to-transparent" />
          ↑ Data flows up through layers — AI decisions flow down ↓
          <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#1E2936] to-transparent" />
        </div>
      </div>

      {/* Models + Integrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Model Registry */}
        <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <div className="px-4 py-3 border-b border-[#1E2936]">
            <h3 className="font-display font-bold text-base text-white">AI Model Registry</h3>
            <p className="text-[10px] font-mono text-[#4A5568]">Models deployed on OpenShift AI + Red Hat Inference Server</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-[#1E2936]">
                  {['Model', 'Use Case', 'Serving', 'Quant', 'Context'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-[#4A5568] text-[10px] uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modelSpecs.map((m, i) => (
                  <tr key={i} className="border-b border-[#0D1117] hover:bg-[rgba(255,255,255,0.02)]">
                    <td className="py-2.5 px-3 text-[#9B59FF] font-bold">{m.model}</td>
                    <td className="py-2.5 px-3 text-[#8B9BB4]">{m.use}</td>
                    <td className="py-2.5 px-3 text-[#EE0000]">{m.serving}</td>
                    <td className="py-2.5 px-3 text-[#00D4FF]">{m.quantization}</td>
                    <td className="py-2.5 px-3 text-[#4A5568]">{m.tokens}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Integrations */}
        <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <h3 className="font-display font-bold text-base text-white mb-1">Ecosystem Integrations</h3>
          <p className="text-[10px] font-mono text-[#4A5568] mb-3">Existing Telco tools connected to AI NOC platform</p>
          <div className="grid grid-cols-2 gap-2">
            {integrations.map((intg, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 rounded" style={{ background: '#141A22' }}>
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: intg.color }} />
                <div>
                  <div className="text-xs font-mono font-bold text-[#F0F4F8]">{intg.name}</div>
                  <div className="text-[9px] font-mono text-[#4A5568]">{intg.type}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Key principles */}
          <div className="mt-4 p-3 rounded" style={{ background: 'rgba(238,0,0,0.04)', border: '1px solid rgba(238,0,0,0.15)' }}>
            <div className="text-[10px] font-mono font-bold text-[#EE0000] mb-2">◈ RED HAT AI PRINCIPLES</div>
            <div className="space-y-1">
              {[
                'Open source foundation — no vendor lock-in',
                'Enterprise-grade security & compliance',
                'On-premises & hybrid cloud deployment',
                'Responsible AI with explainability',
              ].map((p, i) => (
                <div key={i} className="flex items-center gap-2 text-[10px] font-mono text-[#8B9BB4]">
                  <span className="text-[#EE0000]">→</span> {p}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
