import { useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface DataSource {
  id: string; name: string; protocol: string; frequency: string;
  volume: string; format: string; fields: string[]; systems: string[];
  color: string; icon: string; category: string;
  latency: string; description: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const dataSources: DataSource[] = [
  {
    id: 'pm',
    name: 'RAN Performance Management (PM)',
    protocol: 'SFTP / 3GPP TS 32.401',
    frequency: 'Every 15 min (900 KPIs × 100 sites)',
    volume: '2.4M data points / hour',
    format: 'XML (3GPP format) → Parquet (normalized)',
    latency: '< 30 sec streaming via Kafka',
    category: 'OSS',
    color: '#00D4FF',
    icon: '📡',
    description: 'Primary RAN telemetry feed. Counters collected from eNB/gNB via O&M interfaces. Parsed and mapped to KPIs: PRB utilization, throughput, BLER, handover success, RSRP, SINR, latency.',
    systems: ['Ericsson OSS-RC', 'Nokia NetAct', 'Huawei U2000', 'ZTE UniSON'],
    fields: ['prb_util_dl', 'prb_util_ul', 'throughput_dl', 'throughput_ul', 'ho_success_rate', 'rrc_setup_sr', 'erab_drop_rate', 'sinr_pusch', 'rsrp_avg', 'latency_ul', 'latency_dl', 'active_ues', 'cell_availability'],
  },
  {
    id: 'fm',
    name: 'Fault Management (FM) / Alarm Feed',
    protocol: 'SNMP Trap v3 / Restful NBI / CORBA (legacy)',
    frequency: 'Real-time event-driven (< 1 sec)',
    volume: '280 alarms/day raw → 92 after AI deduplication',
    format: 'Normalized alarm struct → Kafka topic',
    latency: 'Real-time event stream',
    category: 'OSS',
    color: '#EE0000',
    icon: '⚠',
    description: 'Alarm events from all network elements: BBU failures, antenna faults, VSWR alarms, clock sync failures, transport link down, software exceptions. Correlated with PM data for root cause enrichment.',
    systems: ['Netcracker EMS', 'Cisco NSO', 'ONAP', 'Ericsson ENM'],
    fields: ['alarm_id', 'ne_id', 'alarm_type', 'severity', 'raised_time', 'cleared_time', 'probable_cause', 'specific_problem', 'managed_object', 'additional_text'],
  },
  {
    id: 'cm',
    name: 'Configuration Management (CM)',
    protocol: 'NETCONF / YANG / REST NBI',
    frequency: 'On-change + daily full sync',
    volume: '100 sites × ~8,000 parameters each',
    format: 'YANG data models → JSON',
    latency: 'On-change events via NETCONF notifications',
    category: 'OSS',
    color: '#9B59FF',
    icon: '⚙',
    description: 'Complete network configuration state: RF parameters (tilt, power, frequency), neighbour relations (NCR tables), QoS policies, handover thresholds, admission control parameters. Used by AI for change-impact analysis and rollback.',
    systems: ['Ericsson ENM', 'Nokia NetAct CM', 'Red Hat Ansible Automation', 'Infosys OSM'],
    fields: ['cell_id', 'earfcn', 'tx_power', 'antenna_tilt', 'antenna_height', 'ncr_list', 'ho_a3_offset', 'qos_profile', 'scheduler_type', 'ca_config', 'nr_arfcn', 'dss_enabled'],
  },
  {
    id: 'trace',
    name: 'Network Probes / DPI / VoLTE Trace',
    protocol: 'IPFIX / NetFlow / SIP trace / Gx/Gy',
    frequency: 'Real-time 5-second samples',
    volume: '180 GB/day raw trace data',
    format: 'PCAP → enriched flow records → Parquet',
    latency: '5-second aggregates via Apache Flink',
    category: 'PROBE',
    color: '#00FF88',
    icon: '🔍',
    description: 'Passive probes on S1/N1/N2/N3 interfaces capture per-call KQIs: VoLTE MOS, video streaming QoE, gaming latency, web browsing experience. Subscriber-level anonymized. Correlated with cell-level PM for CX intelligence.',
    systems: ['NetScout nGeniusONE', 'VIAVI Observer', 'Tektronix Iris', 'Spirent Umetrix'],
    fields: ['session_id', 'cell_id', 'imsi_anon', 'service_type', 'volte_mos', 'video_rebuffering_ratio', 'web_page_load_time', 'jitter', 'packet_loss', 'throughput_session', 'qci', 'apn'],
  },
  {
    id: 'bss',
    name: 'BSS — CRM / Subscriber Data',
    protocol: 'REST API / Kafka events / DB replication',
    frequency: 'Near real-time (1–5 min lag)',
    volume: '2.4M subscribers × delta events',
    format: 'JSON events → subscriber profile store',
    latency: '1–5 min (privacy-safe aggregation delay)',
    category: 'BSS',
    color: '#FFB800',
    icon: '👤',
    description: 'Subscriber profiles, SLA tier (Gold/Silver/IoT), complaint tickets, churn risk scores, ARPU, device type. Enables subscriber-aware network prioritization — enterprise SLA sites get higher remediation priority. Anonymized before AI processing.',
    systems: ['Amdocs CES', 'Comverse BSS', 'Oracle BRM', 'Netcracker BSS'],
    fields: ['msisdn_hash', 'sla_tier', 'data_plan', 'device_type', 'complaint_count', 'churn_risk_score', 'arpu', 'service_start_date', 'roaming_status', 'enterprise_account'],
  },
  {
    id: 'topology',
    name: 'Network Inventory & Topology',
    protocol: 'TMF 639 API / GraphQL / ETSI NFV MANO',
    frequency: 'Daily sync + on-change events',
    volume: '100 sites × full HW/SW inventory',
    format: 'TMF-compliant JSON → graph database (Neo4j)',
    latency: 'Batch daily + real-time change events',
    category: 'OSS',
    color: '#00D4FF',
    icon: '🗺',
    description: 'Physical and logical network topology: site locations, backhaul paths, power infrastructure, hardware versions, software loads, spare parts inventory. Used by AI for field crew dispatch optimization and hardware lifecycle prediction.',
    systems: ['IBM Netcool', 'HP Network Node Manager', 'Cisco DNA Center', 'Red Hat Ansible'],
    fields: ['site_id', 'ne_type', 'vendor', 'hw_version', 'sw_version', 'location_lat', 'location_lng', 'backhaul_type', 'power_type', 'last_maintenance', 'spare_parts_status'],
  },
  {
    id: 'weather',
    name: 'External Enrichment (Weather / Events)',
    protocol: 'REST API (OpenWeatherMap, Ticketmaster)',
    frequency: 'Hourly + event-driven',
    volume: '100 site geolocations × 24h forecasts',
    format: 'JSON → feature engineering pipeline',
    latency: 'Hourly batch',
    category: 'EXTERNAL',
    color: '#8B9BB4',
    icon: '🌦',
    description: 'Weather (temperature, humidity, rain) enriches thermal fault prediction. Local event data (cricket matches, concerts, festivals) enriches traffic forecasting. These external signals improve AI model accuracy by 8–12% on anomalous days.',
    systems: ['OpenWeatherMap API', 'Ticketmaster API', 'Google Calendar API', 'India Meteorological Dept'],
    fields: ['site_id', 'temperature', 'humidity', 'rain_mm', 'wind_speed', 'nearby_event_name', 'expected_crowd_size', 'event_start_time', 'festival_flag', 'school_holiday_flag'],
  },
];

const pipelineSteps = [
  {
    id: 1, label: 'INGEST', color: '#00D4FF',
    desc: 'Multi-protocol collection layer',
    detail: 'Apache Kafka topics per source type. SFTP polling (PM), SNMP trap receivers (FM), NETCONF subscriptions (CM), REST pollers (BSS/ext). Raw data lands in Kafka with < 500ms end-to-end.',
    throughput: '2.4M events/hour',
  },
  {
    id: 2, label: 'NORMALIZE', color: '#9B59FF',
    desc: 'Schema mapping & enrichment',
    detail: 'Apache Flink streaming jobs normalize vendor-specific schemas to internal data model. Counter mapping tables per vendor (Ericsson, Nokia, Huawei, ZTE). Geo-enrichment, device lookup, SLA tier join.',
    throughput: '12 Flink jobs',
  },
  {
    id: 3, label: 'CORRELATE', color: '#FFB800',
    desc: 'Cross-domain event correlation',
    detail: 'AI correlation engine joins PM + FM + CM + probe streams in a 5-minute sliding window. Suppresses duplicate alarms (77% noise reduction). Enriches alarms with root cause context before they reach the NOC.',
    throughput: '280 → 92 alarms/day',
  },
  {
    id: 4, label: 'ANALYSE', color: '#EE0000',
    desc: 'ML inference pipeline',
    detail: 'OpenShift AI serving endpoints: fault prediction (LSTM+XGBoost every 5 min), anomaly detection (Isolation Forest + Autoencoder, real-time), traffic forecast (Prophet+NeuralODE, hourly). All models served via Red Hat Inference Server.',
    throughput: '< 100ms inference',
  },
  {
    id: 5, label: 'ACT', color: '#00FF88',
    desc: 'Agentic remediation & NOC display',
    detail: 'llama-stack agentic framework receives enriched context and executes: RCA analysis (llama-3.3-70B), runbook selection, parameter changes via OSS APIs (Ansible playbooks), escalation to NOC teams. All changes rollback-safe.',
    throughput: '78% auto-resolved',
  },
];

const categoryColor: Record<string, string> = {
  OSS: '#00D4FF', BSS: '#FFB800', PROBE: '#00FF88', EXTERNAL: '#8B9BB4',
};

// ─── Component ────────────────────────────────────────────────────────────────
export function DataIntegration() {
  const [selected, setSelected] = useState<DataSource | null>(dataSources[0]);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  return (
    <div className="space-y-6">

      {/* Hero */}
      <div className="rounded-lg p-5" style={{ background: 'linear-gradient(135deg, rgba(0,212,255,0.06), rgba(155,89,255,0.04))', border: '1px solid rgba(0,212,255,0.2)' }}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display font-bold text-xl text-white mb-1">Data Sources & OSS/BSS Integration — Vodafone</h2>
            <p className="text-xs font-mono text-[#8B9BB4] max-w-2xl">
              AI NOC integrates 7 data source types across OSS, BSS, probes and external enrichment — ingesting 2.4 million telemetry data points per hour from all 100 RAN sites. All integration uses open standards (3GPP, ETSI, TMF) compatible with Vodafone's deployed Ericsson, Nokia, and Huawei infrastructure with no vendor lock-in.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 shrink-0 ml-6">
            {[
              { v: '2.4M', l: 'Events/hour', c: '#00D4FF' },
              { v: '7', l: 'Source types', c: '#9B59FF' },
              { v: '< 500ms', l: 'Ingest latency', c: '#00FF88' },
              { v: '77%', l: 'Alarm noise cut', c: '#FFB800' },
            ].map(s => (
              <div key={s.l} className="text-center px-3 py-2 rounded" style={{ background: s.c + '0D', border: `1px solid ${s.c}28` }}>
                <div className="font-display font-bold text-lg" style={{ color: s.c }}>{s.v}</div>
                <div className="text-[9px] font-mono text-[#4A5568] uppercase">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Pipeline */}
      <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <h3 className="font-display font-bold text-base text-white mb-1">End-to-End Data Pipeline</h3>
        <p className="text-[10px] font-mono text-[#4A5568] mb-4">Click any stage to see details</p>
        <div className="flex items-stretch gap-0">
          {pipelineSteps.map((step, i) => (
            <div key={step.id} className="flex items-center flex-1">
              <div
                className="flex-1 rounded-lg p-3 cursor-pointer transition-all duration-200 text-center"
                style={{
                  background: activeStep === step.id ? step.color + '18' : '#141A22',
                  border: `1px solid ${activeStep === step.id ? step.color + '55' : '#1E2936'}`,
                  boxShadow: activeStep === step.id ? `0 0 16px ${step.color}18` : 'none',
                }}
                onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
              >
                <div className="text-[10px] font-mono font-bold mb-1" style={{ color: step.color }}>{step.label}</div>
                <div className="text-[9px] font-mono text-[#4A5568]">{step.desc}</div>
                <div className="mt-2 text-[9px] font-mono px-1.5 py-0.5 rounded inline-block" style={{ background: step.color + '15', color: step.color }}>
                  {step.throughput}
                </div>
              </div>
              {i < pipelineSteps.length - 1 && (
                <div className="flex items-center px-1.5">
                  <div className="w-4 h-px" style={{ background: '#1E2936' }} />
                  <div className="text-[#1E2936] text-xs">▶</div>
                </div>
              )}
            </div>
          ))}
        </div>
        {activeStep !== null && (
          <div className="mt-3 p-3 rounded" style={{ background: '#141A22', border: `1px solid ${pipelineSteps[activeStep - 1].color}30` }}>
            <div className="text-[11px] font-mono text-[#F0F4F8] leading-relaxed">
              {pipelineSteps[activeStep - 1].detail}
            </div>
          </div>
        )}
      </div>

      {/* Source catalogue + detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Source list */}
        <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          <div className="px-4 py-3 border-b border-[#1E2936]">
            <h3 className="font-display font-bold text-sm text-white">Data Sources</h3>
            <p className="text-[9px] font-mono text-[#4A5568]">Click to inspect fields & systems</p>
          </div>
          <div className="divide-y divide-[#1E2936]">
            {dataSources.map(ds => (
              <div
                key={ds.id}
                onClick={() => setSelected(ds)}
                className="px-4 py-3 cursor-pointer transition-all duration-150 flex items-center gap-3"
                style={{ background: selected?.id === ds.id ? ds.color + '0D' : 'transparent' }}
                onMouseEnter={e => { if (selected?.id !== ds.id) (e.currentTarget as HTMLElement).style.background = '#141A22'; }}
                onMouseLeave={e => { if (selected?.id !== ds.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <span className="text-base shrink-0">{ds.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-mono font-bold text-[#F0F4F8] truncate">{ds.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] font-mono px-1 py-px rounded" style={{ background: categoryColor[ds.category] + '18', color: categoryColor[ds.category] }}>
                      {ds.category}
                    </span>
                    <span className="text-[9px] font-mono text-[#4A5568] truncate">{ds.frequency}</span>
                  </div>
                </div>
                {selected?.id === ds.id && <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: ds.color, boxShadow: `0 0 6px ${ds.color}` }} />}
              </div>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="lg:col-span-2 space-y-4">
            {/* Header */}
            <div className="rounded-lg p-4" style={{ background: '#0D1117', border: `1px solid ${selected.color}30` }}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{selected.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-base text-white">{selected.name}</h3>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded" style={{ background: categoryColor[selected.category] + '18', color: categoryColor[selected.category] }}>
                      {selected.category}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-[#8B9BB4] mt-1">{selected.description}</p>
                </div>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { l: 'Protocol', v: selected.protocol },
                  { l: 'Frequency', v: selected.frequency },
                  { l: 'Volume', v: selected.volume },
                  { l: 'Format', v: selected.format },
                  { l: 'Streaming Latency', v: selected.latency },
                ].map(m => (
                  <div key={m.l} className="rounded p-2.5" style={{ background: '#141A22' }}>
                    <div className="text-[9px] font-mono text-[#4A5568] uppercase mb-1">{m.l}</div>
                    <div className="text-[11px] font-mono text-[#F0F4F8]">{m.v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Systems */}
            <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
              <h4 className="text-xs font-mono font-bold text-[#4A5568] uppercase mb-3">Compatible OSS/BSS Systems</h4>
              <div className="flex flex-wrap gap-2">
                {selected.systems.map(sys => (
                  <span key={sys} className="text-[10px] font-mono px-2 py-1 rounded" style={{ background: selected.color + '12', border: `1px solid ${selected.color}28`, color: selected.color }}>
                    {sys}
                  </span>
                ))}
              </div>
            </div>

            {/* Fields */}
            <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
              <h4 className="text-xs font-mono font-bold text-[#4A5568] uppercase mb-3">
                Key Data Fields <span className="text-[#1E2936] font-normal ml-2">(ingested into AI feature store)</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selected.fields.map(f => (
                  <code key={f} className="text-[10px] font-mono px-2 py-0.5 rounded" style={{ background: '#141A22', border: '1px solid #1E2936', color: '#9B59FF' }}>
                    {f}
                  </code>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* How dashboards are generated */}
      <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <div className="px-4 py-3 border-b border-[#1E2936]">
          <h3 className="font-display font-bold text-base text-white">How Each Dashboard Is Generated</h3>
          <p className="text-[10px] font-mono text-[#4A5568]">Real-time data flow from OSS/BSS to each dashboard view</p>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              page: 'Main Dashboard',
              icon: '⬡', color: '#00D4FF',
              sources: ['PM (15-min)', 'FM (real-time)', 'Inventory'],
              how: 'PRB, throughput, UE counts aggregated from PM counters. Alarm count from FM stream. Site health derived from composite KPI threshold logic. Topology positions from inventory lat/lng. Updates every 3 seconds via React state intervals.',
            },
            {
              page: 'Fault Prediction',
              icon: '⚡', color: '#FFB800',
              sources: ['PM (streaming)', 'FM (events)', 'Weather API'],
              how: 'LSTM model runs on 30-day PM history per site, updated every 5 min. Anomaly detection (Isolation Forest) scores each 15-min PM counter batch. Fault probability = ensemble (LSTM × 0.6 + XGBoost × 0.4). Served via Red Hat Inference Server REST API.',
            },
            {
              page: 'Incident Management',
              icon: '🔧', color: '#EE0000',
              sources: ['FM (real-time)', 'CM (on-change)', 'Ticketing'],
              how: 'FM alarm events trigger incident creation. Agentic AI (llama-stack) assigns severity, correlates with site history, selects runbook action. MTTD/MTTR calculated from event timestamps. Auto-resolve status reported back from OSS change APIs.',
            },
            {
              page: 'Traffic & Capacity',
              icon: '📡', color: '#9B59FF',
              sources: ['PM (15-min)', 'Probe/DPI', 'BSS plans'],
              how: 'Traffic volume from PM dl/ul throughput counters. Capacity forecast from Prophet model trained on 12 months of PM data with festival calendar features. City-level PRB aggregated from individual cell data. AI optimizations pulled from Ansible change log.',
            },
            {
              page: 'Customer Experience',
              icon: '👤', color: '#00FF88',
              sources: ['Probe/DPI', 'BSS CRM', 'NPS surveys'],
              how: 'VoLTE MOS from SIP trace probes on IMS interfaces. NPS/CSAT imported from BSS CRM weekly batch. Churn risk scores from BSS ML model (subscriber behaviour signals). Complaint volume from CRM ticketing API. Segment breakdown joins subscriber tier from BSS profile.',
            },
            {
              page: 'AI/GenAI RCA',
              icon: '🤖', color: '#9B59FF',
              sources: ['All above + runbook DB'],
              how: 'On incident creation, full site context (PM history, active alarms, CM config, probe data) is assembled as a structured prompt. llama-3.3-70B on Red Hat Inference Server generates RCA narrative + remediation plan via RAG over network runbook library (200+ procedures). Response streamed to UI.',
            },
          ].map(item => (
            <div key={item.page} className="rounded-lg p-4" style={{ background: '#141A22', border: `1px solid ${item.color}20` }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base">{item.icon}</span>
                <span className="text-xs font-mono font-bold" style={{ color: item.color }}>{item.page}</span>
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {item.sources.map(s => (
                  <span key={s} className="text-[9px] font-mono px-1.5 py-0.5 rounded" style={{ background: item.color + '15', color: item.color }}>
                    {s}
                  </span>
                ))}
              </div>
              <p className="text-[10px] font-mono text-[#8B9BB4] leading-relaxed">{item.how}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Standards compliance */}
      <div className="rounded-lg p-4" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <h3 className="font-display font-bold text-sm text-white mb-3">Standards & Compliance</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { std: '3GPP TS 28.552', desc: 'NR Performance Measurements', color: '#00D4FF' },
            { std: 'TMF 639/640', desc: 'Network Resource Management APIs', color: '#9B59FF' },
            { std: 'ETSI GS NFV-IFA', desc: 'VNF lifecycle management', color: '#00FF88' },
            { std: 'TM Forum ODA', desc: 'Open Digital Architecture components', color: '#FFB800' },
            { std: 'IETF RFC 7011', desc: 'IPFIX flow export protocol', color: '#00D4FF' },
            { std: 'O-RAN WG10', desc: 'SMO / Non-RT RIC integration', color: '#EE0000' },
            { std: 'GSMA IG60', desc: 'AI/ML in mobile networks', color: '#9B59FF' },
            { std: '3GPP TS 32.300', desc: 'Fault Management IRP', color: '#00FF88' },
          ].map(s => (
            <div key={s.std} className="rounded p-2.5" style={{ background: '#141A22' }}>
              <div className="text-[10px] font-mono font-bold" style={{ color: s.color }}>{s.std}</div>
              <div className="text-[9px] font-mono text-[#4A5568] mt-0.5">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
