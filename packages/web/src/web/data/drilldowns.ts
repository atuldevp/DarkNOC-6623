// All drill-down data configs for every clickable metric

// ── Dashboard ──────────────────────────────────────────────────────────────────

export const dd_totalSites = {
  title: 'Total RAN Sites — 100 Sites Overview',
  subtitle: 'Network footprint across 20 cities in India',
  color: '#00D4FF',
  insight: 'The 100-site network covers 20 major Indian cities across 5 technology bands. 5G NR deployment is active on 34 sites with SA architecture on 8. Coverage expansion roadmap targets +22 sites by Q4.',
  breakdown: [
    { label: 'Macro Sites', value: '25', delta: 'Core coverage layer', sub: 'Avg height: 38m' },
    { label: 'Micro Sites', value: '25', delta: 'Capacity infill', sub: 'Dense urban' },
    { label: 'Small Cells', value: '25', delta: 'Hotspot coverage', sub: 'Mall/metro/CBD' },
    { label: 'Rooftop Sites', value: '25', delta: 'Enterprise coverage', sub: 'B2B accounts' },
  ],
  chartData: [
    { city: 'Mumbai', sites: 8 }, { city: 'Delhi', sites: 7 }, { city: 'Bangalore', sites: 6 },
    { city: 'Hyderabad', sites: 6 }, { city: 'Chennai', sites: 6 }, { city: 'Kolkata', sites: 5 },
    { city: 'Pune', sites: 5 }, { city: 'Ahmedabad', sites: 5 }, { city: 'Jaipur', sites: 4 },
    { city: 'Others', sites: 43 },
  ],
  chartType: 'bar' as const,
  chartKey: 'sites',
  chartLabel: 'city',
};

export const dd_healthySites = {
  title: 'Healthy Sites Deep Dive',
  subtitle: 'Sites operating within all KPI thresholds',
  color: '#00FF88',
  insight: 'Healthy site count has improved from 58 to 68 over the past 8 months through predictive maintenance and proactive AI interventions. Sites in the Western zone consistently maintain the highest health ratio at 82%.',
  breakdown: [
    { label: 'PRB < 70%', value: '54 sites', delta: 'No congestion risk', sub: 'Optimal load' },
    { label: 'Latency < 20ms', value: '61 sites', delta: 'Below SLA threshold', sub: 'Gold QoS' },
    { label: 'VoLTE MOS > 4.0', value: '66 sites', delta: 'Good voice quality', sub: 'HD voice active' },
    { label: 'Uptime > 99.5%', value: '68 sites', delta: 'High availability', sub: '30-day rolling' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    healthy: [58, 60, 62, 63, 65, 66, 67, 68][i],
    target: 75,
  })),
  chartType: 'line' as const,
  chartKey: 'healthy',
  chartLabel: 'month',
};

export const dd_criticalAlarms = {
  title: 'Critical Alarms — Root Cause Analysis',
  subtitle: 'Active P1 alarms requiring immediate intervention',
  color: '#EE0000',
  insight: 'Critical alarm rate has been reduced by 63% through AI predictive prevention. Remaining critical alarms are predominantly hardware-related (BBU/antenna faults) that require field dispatch. AI auto-resolution handles 78% of software and config faults before they escalate to critical.',
  breakdown: [
    { label: 'Hardware Faults', value: '3 sites', delta: 'Field dispatch required', sub: 'Avg TTR: 142 min' },
    { label: 'PRB Overload', value: '3 sites', delta: 'Auto-remediation active', sub: 'Load balance in progress' },
    { label: 'Thermal Faults', value: '1 site', delta: 'Cooling initiated', sub: 'Temp: 68°C' },
    { label: 'Backhaul Issues', value: '1 site', delta: 'Failover triggered', sub: 'Redundant path active' },
  ],
  chartData: [
    { type: 'Hardware', count: 3 }, { type: 'PRB Overload', count: 3 },
    { type: 'Thermal', count: 1 }, { type: 'Backhaul', count: 1 },
  ],
  chartType: 'bar' as const,
  chartKey: 'count',
  chartLabel: 'type',
};

export const dd_predictedFaults = {
  title: 'AI Predicted Faults — Next 4 Hours',
  subtitle: 'Sites flagged by ML fault prediction model with >50% probability',
  color: '#FFB800',
  insight: 'The fault prediction model (LSTM + XGBoost ensemble, 94.7% accuracy) has identified 18 sites with high fault probability in the next 2–4 hours. Of these, 7 have >80% probability and are being pre-emptively remediated by the agentic AI. Predicted faults cost 97% less to fix proactively than reactively.',
  breakdown: [
    { label: '>80% Probability', value: '7 sites', delta: 'Pre-emptive action live', sub: 'Agentic AI executing' },
    { label: '60–80% Probability', value: '6 sites', delta: 'Monitoring elevated', sub: 'Ready to intervene' },
    { label: '50–60% Probability', value: '5 sites', delta: 'Watch list', sub: 'Enhanced telemetry' },
    { label: 'Prevented (30d)', value: '42 faults', delta: 'Saved ₹1.8L opex', sub: 'vs reactive baseline' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    predicted: [0, 4, 8, 14, 19, 24, 32, 42][i],
    missed: [84, 71, 62, 53, 44, 38, 35, 31][i],
  })),
  chartType: 'area' as const,
  chartKey: 'predicted',
  chartLabel: 'month',
};

export const dd_throughput = {
  title: 'Aggregate Network Throughput',
  subtitle: 'Total DL throughput across all 100 RAN sites — real-time',
  color: '#00D4FF',
  insight: 'AI-driven traffic optimization (dynamic spectrum sharing, carrier aggregation, load balancing) has increased effective network throughput by 61% from 420 Mbps to 678 Mbps average. Peak throughput of 1.2 Gbps was achieved during the Diwali festive load event with zero congestion incidents.',
  breakdown: [
    { label: 'Peak Throughput', value: '1.24 Gbps', delta: '+89% vs last year', sub: 'Festival event load' },
    { label: '5G NR Sites', value: '884 Mbps', delta: 'Avg on 5G sites', sub: '3.5 GHz band' },
    { label: '4G LTE Sites', value: '312 Mbps', delta: 'Avg on 4G sites', sub: 'Carrier aggregation' },
    { label: 'AI-Optimized Gain', value: '+258 Mbps', delta: '+61% vs baseline', sub: 'DSS + CA active' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    dl: Math.round(350 + Math.sin(i/3)*180 + 40),
    ul: Math.round(120 + Math.sin(i/3)*60 + 20),
    capacity: 1200,
  })),
  chartType: 'area' as const,
  chartKey: 'dl',
  chartLabel: 'hour',
};

export const dd_activeUEs = {
  title: 'Active UE Sessions',
  subtitle: 'Connected devices across all 100 sites — live count',
  color: '#9B59FF',
  insight: 'Peak concurrent UE sessions reached 62,400 during evening primetime (18:00–22:00). 5G NR devices now account for 34% of the UE base, up from 12% last year. Average session duration has increased 28% indicating better network stickiness post AI QoS improvement.',
  breakdown: [
    { label: '5G NR UEs', value: '16,400', delta: '34% of total', sub: 'Growing +8% MoM' },
    { label: '4G LTE UEs', value: '28,700', delta: '59% of total', sub: 'Stable base' },
    { label: '3G/Legacy UEs', value: '3,134', delta: '6.5% — declining', sub: 'Migration in progress' },
    { label: 'IoT/M2M UEs', value: '2,100', delta: 'Enterprise segment', sub: '+42% YoY' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    ues: Math.round(32000 + Math.sin((i-4)/3.8)*14000 + 1000),
    fiveG: Math.round(10000 + Math.sin((i-4)/3.8)*5000 + 400),
  })),
  chartType: 'area' as const,
  chartKey: 'ues',
  chartLabel: 'hour',
};

// ── Fault Prediction ───────────────────────────────────────────────────────────

export const dd_anomaliesDetected = {
  title: 'Anomalies Detected — 24h Analysis',
  subtitle: 'AI-classified anomaly events across all 100 RAN sites',
  color: '#EE0000',
  insight: 'The anomaly detection model (Isolation Forest + Autoencoder ensemble) processes 2.4M telemetry data points per hour across 100 sites. Anomaly rate has increased 12% vs yesterday — primarily driven by heatwave-related thermal stress on 9 outdoor macro sites in Rajasthan and Gujarat clusters.',
  breakdown: [
    { label: 'PRB Overload', value: '14 events', delta: 'Auto-throttled', sub: '6 sites affected' },
    { label: 'Thermal Stress', value: '9 events', delta: 'Cooling dispatched', sub: 'Outdoor macros' },
    { label: 'Interference Spikes', value: '12 events', delta: 'RFI analysis active', sub: '2.1 GHz band' },
    { label: 'Backhaul Jitter', value: '8 events', delta: 'MPLS rerouted', sub: '3 sites affected' },
    { label: 'KPI Drift Pattern', value: '6 events', delta: 'Watchlist active', sub: 'Pre-failure signature' },
    { label: 'Software Exceptions', value: '3 events', delta: 'Auto-restarted', sub: 'Zero impact' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    anomalies: Math.round(1 + Math.abs(Math.sin(i/3)) * 4 + (i > 6 && i < 10 ? 8 : 0) + (i > 16 && i < 20 ? 6 : 0)),
    baseline: 2,
  })),
  chartType: 'area' as const,
  chartKey: 'anomalies',
  chartLabel: 'hour',
};

export const dd_modelAccuracy = {
  title: 'AI Fault Prediction Model — Performance',
  subtitle: 'Model metrics for the LSTM + XGBoost ensemble deployed on OpenShift AI',
  color: '#00FF88',
  insight: 'The model is retrained weekly with new incident outcomes via the feedback loop on Red Hat OpenShift AI MLOps pipeline. The improvement from F1 0.71 (baseline random forest) to F1 0.943 was achieved through feature engineering on 180-day telemetry window and transfer learning from 3 other operator networks.',
  breakdown: [
    { label: 'Precision', value: '94.2%', delta: 'Low false positives', sub: '5.8% false alarm rate' },
    { label: 'Recall', value: '95.1%', delta: 'Low false negatives', sub: '4.9% missed faults' },
    { label: 'F1 Score', value: '0.943', delta: '+33% vs baseline RF', sub: 'Ensemble model' },
    { label: 'Avg Lead Time', value: '3.2h', delta: 'Before fault occurs', sub: 'Prediction window' },
  ],
  chartData: [
    { model: 'Baseline RF', f1: 0.71, precision: 0.68, recall: 0.74 },
    { model: 'XGBoost', f1: 0.82, precision: 0.80, recall: 0.84 },
    { model: 'LSTM', f1: 0.88, precision: 0.86, recall: 0.90 },
    { model: 'Ensemble v1', f1: 0.91, precision: 0.90, recall: 0.93 },
    { model: 'Ensemble v2', f1: 0.943, precision: 0.942, recall: 0.951 },
  ],
  chartType: 'bar' as const,
  chartKey: 'f1',
  chartLabel: 'model',
};

export const dd_avgLeadTime = {
  title: 'AI Prediction Lead Time',
  subtitle: 'Hours of advance warning before fault occurrence',
  color: '#00D4FF',
  insight: 'The 3.2h average lead time allows the agentic AI to execute 2–3 rounds of pre-emptive remediation before the fault materialises. Hardware faults have the longest lead time (5.4h) because thermal/wear signatures appear well before failure. Software faults have shorter lead time (1.8h) but are 100% auto-resolvable.',
  breakdown: [
    { label: 'Hardware Faults', value: '5.4h lead', delta: 'Thermal signature detection', sub: 'Field crew pre-positioned' },
    { label: 'RF/Interference', value: '3.8h lead', delta: 'SINR drift detection', sub: 'Auto-tilt adjustment' },
    { label: 'Capacity Crunch', value: '2.9h lead', delta: 'PRB trend extrapolation', sub: 'Load balance pre-activated' },
    { label: 'Software Faults', value: '1.8h lead', delta: 'Error counter anomaly', sub: 'Patch/restart pre-staged' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    leadTime: [1.1, 1.4, 1.8, 2.1, 2.5, 2.8, 3.0, 3.2][i],
    target: 2.0,
  })),
  chartType: 'line' as const,
  chartKey: 'leadTime',
  chartLabel: 'month',
};

// ── Incident Management ────────────────────────────────────────────────────────

export const dd_openIncidents = {
  title: 'Open Incidents — Live Status',
  subtitle: 'Real-time view of all active incidents in remediation pipeline',
  color: '#FFB800',
  insight: 'Open incident count has decreased 63% from 84 to 31 per month through AI prevention and faster auto-resolution. The 31 remaining open incidents include 3 hardware faults requiring field dispatch (avg wait: 2.5h) and 28 in active AI remediation (avg TTR: 12 min).',
  breakdown: [
    { label: 'In AI Auto-Remediation', value: '18', delta: 'Avg TTR: 12 min', sub: 'No human needed' },
    { label: 'Awaiting Field Dispatch', value: '3', delta: 'Engineer en-route', sub: 'Avg ETA: 38 min' },
    { label: 'Pending L2 Review', value: '6', delta: 'Requires approval', sub: 'High-risk changes' },
    { label: 'Monitoring (Auto-fixed)', value: '4', delta: 'Verification window', sub: 'Post-fix KPI watch' },
  ],
  chartData: Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],
    opened: [45, 41, 48, 38, 42, 31, 28][i],
    closed: [42, 44, 51, 40, 47, 35, 32][i],
    autoResolved: [30, 34, 40, 32, 38, 28, 26][i],
  })),
  chartType: 'bar' as const,
  chartKey: 'opened',
  chartLabel: 'day',
};

// ── Traffic Optimization ────────────────────────────────────────────────────────

export const dd_networkUtilization = {
  title: 'Network Utilization — Detailed View',
  subtitle: 'PRB and capacity utilization across all sites and bands',
  color: '#FFB800',
  insight: 'Overall utilization at 74% is healthy but 3 cities (Mumbai: 87%, Delhi: 78%, Bangalore: 72%) are approaching intervention thresholds. AI-driven dynamic spectrum sharing has effectively added 18% virtual capacity without physical infrastructure investment.',
  breakdown: [
    { label: 'Sites >85% PRB', value: '8 sites', delta: 'Critical — action needed', sub: 'Load balance active' },
    { label: 'Sites 70–85% PRB', value: '14 sites', delta: 'Warning zone', sub: 'DSS activated' },
    { label: 'Sites 50–70% PRB', value: '31 sites', delta: 'Optimal range', sub: 'Stable operation' },
    { label: 'Sites <50% PRB', value: '47 sites', delta: 'Under-utilised', sub: 'Offload candidates' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    prb: Math.round(45 + Math.sin((i-14)/3.5)*22 + 5),
    capacity: 100,
    threshold: 85,
  })),
  chartType: 'area' as const,
  chartKey: 'prb',
  chartLabel: 'hour',
};

export const dd_forecastAccuracy = {
  title: 'Traffic Forecasting Model — Accuracy Analysis',
  subtitle: 'AI traffic prediction performance metrics — Prophet + Neural ODE ensemble',
  color: '#00FF88',
  insight: 'The 96.3% forecast accuracy (MAPE 2.1%) enables 48-hour advance capacity planning. This allows procurement and configuration changes to be pre-staged — eliminating 87% of reactive capacity events. The model accounts for festival calendars, sporting events, and weather patterns.',
  breakdown: [
    { label: 'MAPE (7-day)', value: '2.1%', delta: 'Industry best: ~5%', sub: 'Mean Abs Pct Error' },
    { label: 'RMSE', value: '18.3 Mbps', delta: 'Low variance', sub: 'Root Mean Sq Error' },
    { label: 'Forecast Horizon', value: '48h', delta: 'Actionable window', sub: 'With 94% accuracy' },
    { label: 'Reactive Events Avoided', value: '87%', delta: 'vs pre-AI baseline', sub: '42 events/month' },
  ],
  chartData: Array.from({ length: 30 }, (_, i) => ({
    day: `D${i+1}`,
    actual: Math.round(420 + Math.sin(i/4)*120 + (Math.random()-0.5)*20),
    forecast: Math.round(420 + Math.sin(i/4)*120 + (Math.random()-0.5)*8),
  })),
  chartType: 'line' as const,
  chartKey: 'actual',
  chartLabel: 'day',
};

export const dd_capacityHeadroom = {
  title: 'Capacity Headroom Analysis',
  subtitle: '90-day forward-looking capacity headroom across city clusters',
  color: '#9B59FF',
  insight: 'At the current traffic growth rate of 8.3% MoM, Mumbai will breach 90% capacity threshold in 6.2 months without intervention. AI has recommended 3 capacity expansion scenarios: (1) Deploy 12 new small cells ₹2.1Cr, (2) Activate mmWave on 5 sites ₹0.8Cr, (3) Network slicing optimisation at zero cost — targeting 22% capacity uplift.',
  breakdown: [
    { label: 'Mumbai Headroom', value: '13%', delta: 'Breach in 6.2 months', sub: 'Action recommended' },
    { label: 'Delhi Headroom', value: '22%', delta: 'Breach in 8.4 months', sub: 'Monitor closely' },
    { label: 'Bangalore Headroom', value: '28%', delta: 'Breach in 11 months', sub: 'Plan initiated' },
    { label: 'Other Cities', value: '39–55%', delta: 'Comfortable range', sub: 'No action needed' },
  ],
  chartData: [
    { city: 'Mumbai', headroom: 13, threshold: 20 },
    { city: 'Delhi', headroom: 22, threshold: 20 },
    { city: 'Bangalore', headroom: 28, threshold: 20 },
    { city: 'Hyderabad', headroom: 35, threshold: 20 },
    { city: 'Chennai', headroom: 39, threshold: 20 },
    { city: 'Kolkata', headroom: 42, threshold: 20 },
    { city: 'Pune', headroom: 31, threshold: 20 },
  ],
  chartType: 'bar' as const,
  chartKey: 'headroom',
  chartLabel: 'city',
};

// ── Customer Experience ────────────────────────────────────────────────────────

export const dd_nps = {
  title: 'Net Promoter Score — Deep Dive',
  subtitle: 'NPS trend, segment breakdown, and driver analysis',
  color: '#00FF88',
  insight: 'NPS improvement from 51 to 67 is driven primarily by two factors: (1) Network drop complaints down 41%, (2) Data speed improvement perceived by 73% of surveyed subscribers. Enterprise 5G customers lead at NPS 74 — driven by SLA adherence improvement from 91% to 99.2%.',
  breakdown: [
    { label: 'Promoters (9–10)', value: '52%', delta: '+18pp vs baseline', sub: 'Highly loyal' },
    { label: 'Passives (7–8)', value: '31%', delta: '+3pp vs baseline', sub: 'Convertible' },
    { label: 'Detractors (0–6)', value: '17%', delta: '-21pp vs baseline', sub: 'At-risk — proactive care' },
    { label: 'Enterprise NPS', value: '74', delta: '+24 vs baseline 50', sub: '5G SLA impact' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    nps: [51, 53, 56, 59, 62, 64, 66, 67][i],
    industry: [44, 44, 45, 45, 46, 46, 47, 48][i],
  })),
  chartType: 'line' as const,
  chartKey: 'nps',
  chartLabel: 'month',
};

export const dd_csat = {
  title: 'Customer Satisfaction (CSAT) Analysis',
  subtitle: 'CSAT score breakdown by touchpoint and service type',
  color: '#00D4FF',
  insight: 'CSAT improved from 3.8 to 4.3/5 over 8 months. The largest single driver was network reliability improvement — 68% of surveyed customers cited "fewer dropped calls" as the primary reason for higher satisfaction. Self-service resolution rate also improved from 34% to 71% via AI chatbot deflection.',
  breakdown: [
    { label: 'Network Quality', value: '4.4/5', delta: '+0.7 vs baseline', sub: 'Top driver' },
    { label: 'Data Speed', value: '4.3/5', delta: '+0.6 vs baseline', sub: 'Speed test scores' },
    { label: 'Customer Support', value: '4.1/5', delta: '+0.4 vs baseline', sub: 'AI chatbot 71% deflection' },
    { label: 'App/Portal', value: '4.2/5', delta: '+0.5 vs baseline', sub: 'Self-service rate 71%' },
  ],
  chartData: [
    { category: 'Network Quality', score: 4.4 }, { category: 'Data Speed', score: 4.3 },
    { category: 'Customer Support', score: 4.1 }, { category: 'App/Portal', score: 4.2 },
    { category: 'Billing', score: 4.0 }, { category: 'Value for Money', score: 3.9 },
  ],
  chartType: 'bar' as const,
  chartKey: 'score',
  chartLabel: 'category',
};

export const dd_churn = {
  title: 'Subscriber Churn Analysis',
  subtitle: 'Monthly churn decomposed by driver and segment',
  color: '#00FF88',
  insight: 'Churn reduction from 1.9% to 1.2% represents ~2,400 subscribers retained per month at ₹450 ARPU = ₹1.08 Cr/month revenue protected. AI-driven proactive outreach identifies at-risk subscribers 14 days before predicted churn using network experience signals — intervention success rate: 68%.',
  breakdown: [
    { label: 'Network-driven Churn', value: '0.4%', delta: '-0.8pp vs baseline', sub: 'QoS improvement impact' },
    { label: 'Price-driven Churn', value: '0.5%', delta: '-0.2pp vs baseline', sub: 'Retention offers' },
    { label: 'Device upgrade Churn', value: '0.2%', delta: 'Stable', sub: 'Normal lifecycle' },
    { label: 'Proactive Saves', value: '68%', delta: 'Of at-risk contacts', sub: 'AI identifies 14d ahead' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    churn: [1.9, 1.8, 1.7, 1.6, 1.5, 1.4, 1.3, 1.2][i],
    industry: [2.4, 2.3, 2.3, 2.2, 2.2, 2.1, 2.1, 2.0][i],
  })),
  chartType: 'line' as const,
  chartKey: 'churn',
  chartLabel: 'month',
};

export const dd_voiceMOS = {
  title: 'VoLTE Voice Quality (MOS) — Analysis',
  subtitle: 'Mean Opinion Score for voice calls across all 100 sites',
  color: '#9B59FF',
  insight: 'MOS improved from 3.7 to 4.2 through AI-driven PDCP reordering optimisation, adaptive jitter buffer tuning, and proactive QoS re-marking on congested cells. Sites with MOS <3.5 are automatically flagged for RF optimisation — 14 sites were remediated this month.',
  breakdown: [
    { label: 'MOS > 4.0 (Excellent)', value: '62 sites', delta: '+24 vs baseline', sub: 'HD voice quality' },
    { label: 'MOS 3.5–4.0 (Good)', value: '28 sites', delta: 'Acceptable quality', sub: 'Minor optimisations' },
    { label: 'MOS 3.0–3.5 (Fair)', value: '8 sites', delta: 'Active remediation', sub: 'RF optimisation queued' },
    { label: 'MOS < 3.0 (Poor)', value: '2 sites', delta: 'Critical — P2 incident', sub: 'Hardware investigation' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    mos: Math.round((3.6 + Math.sin(i/4)*0.4 + 0.1) * 10) / 10,
    threshold: 3.5,
  })),
  chartType: 'line' as const,
  chartKey: 'mos',
  chartLabel: 'hour',
};

// ── Dashboard Charts ─────────────────────────────────────────────────────────

export const dd_networkTopology = {
  title: 'RAN Network Topology — 100 Sites',
  subtitle: 'Geographic distribution and live health status across India',
  color: '#00D4FF',
  insight: 'The 100-site RAN network spans 20 Indian cities in a hub-and-spoke topology. Macro sites provide the coverage backbone; small cells and rooftops handle urban capacity. The network carries 678 Mbps average aggregate throughput with 99.7% uptime. AI coordinates cross-site parameters in real time — tilt, power, NCR tables — treating all 100 sites as a single virtual network.',
  breakdown: [
    { label: 'Healthy (Green)', value: '68 sites', delta: '68% operational', sub: 'All KPIs nominal' },
    { label: 'Warning (Amber)', value: '16 sites', delta: 'Monitoring elevated', sub: 'Non-critical flags' },
    { label: 'Critical (Red)', value: '8 sites', delta: 'Immediate action', sub: 'Active incidents' },
    { label: 'Degraded (Cyan)', value: '8 sites', delta: 'Partial degradation', sub: 'Recovery in progress' },
  ],
  chartData: [
    { region: 'West (Mumbai/Pune)', sites: 13, healthy: 9, critical: 2 },
    { region: 'North (Delhi/Jaipur)', sites: 11, healthy: 8, critical: 1 },
    { region: 'South (Bangalore/Chennai)', sites: 12, healthy: 9, critical: 2 },
    { region: 'East (Kolkata/Bhubaneswar)', sites: 9, healthy: 7, critical: 1 },
    { region: 'Central (Hyderabad/Nagpur)', sites: 11, healthy: 8, critical: 1 },
    { region: 'Others', sites: 44, healthy: 27, critical: 1 },
  ],
  chartType: 'bar' as const,
  chartKey: 'healthy',
  chartLabel: 'region',
};

export const dd_throughputChart = {
  title: 'Network Throughput — 24h Deep Dive',
  subtitle: 'Aggregate DL/UL throughput pattern analysis — AI capacity optimization impact',
  color: '#00D4FF',
  insight: 'The 24h throughput pattern shows two peaks: morning commute (08:00–10:00) and evening primetime (18:00–22:00). AI traffic steering actively shifts load from congested cells to under-utilized neighbors during peaks — reducing peak PRB from 94% to 74%. The dip between 02:00–05:00 is used for automatic parameter optimization windows.',
  breakdown: [
    { label: 'Morning Peak', value: '842 Mbps', delta: 'AI offload active', sub: '08:00-10:00 window' },
    { label: 'Evening Peak', value: '1.24 Gbps', delta: 'Max throughput', sub: '19:00-21:00 window' },
    { label: 'Off-Peak Avg', value: '312 Mbps', delta: 'Optimization window', sub: '02:00-05:00 slot' },
    { label: 'AI Gain vs Baseline', value: '+61%', delta: '678 vs 420 Mbps', sub: 'DSS + CA + LB' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    dl: Math.round(350 + Math.sin(i/3)*180 + 40),
    ul: Math.round(120 + Math.sin(i/3)*60 + 20),
    aiOptimized: Math.round(320 + Math.sin(i/3)*160 + 35),
  })),
  chartType: 'area' as const,
  chartKey: 'dl',
  chartLabel: 'hour',
};

export const dd_siteStatus = {
  title: 'Site Status Distribution — Breakdown',
  subtitle: 'Health state of all 100 RAN sites with root cause classification',
  color: '#00FF88',
  insight: 'The 68 healthy sites represent a significant improvement from the 58-site healthy baseline 8 months ago. The 8 critical sites have active incidents — 5 in AI auto-remediation, 3 requiring field dispatch. Warning sites (16) are being proactively managed by the AI — their probability of escalating to Critical is 12% vs 68% before AI NOC deployment.',
  breakdown: [
    { label: 'Healthy', value: '68 sites', delta: '+10 from baseline', sub: 'All KPIs nominal' },
    { label: 'Warning', value: '16 sites', delta: 'AI monitoring', sub: 'Pre-emption active' },
    { label: 'Critical', value: '8 sites', delta: 'Active incidents', sub: '5 AI, 3 field crew' },
    { label: 'Degraded', value: '8 sites', delta: 'Partial recovery', sub: 'MTTR in progress' },
  ],
  chartData: [
    { month: 'Jan', healthy: 58, warning: 22, critical: 14, degraded: 6 },
    { month: 'Feb', healthy: 61, warning: 20, critical: 12, degraded: 7 },
    { month: 'Mar', healthy: 63, warning: 19, critical: 11, degraded: 7 },
    { month: 'Apr', healthy: 65, warning: 18, critical: 10, degraded: 7 },
    { month: 'May', healthy: 66, warning: 17, critical: 10, degraded: 7 },
    { month: 'Jun', healthy: 67, warning: 16, critical: 9, degraded: 8 },
    { month: 'Jul', healthy: 67, warning: 16, critical: 9, degraded: 8 },
    { month: 'Aug', healthy: 68, warning: 16, critical: 8, degraded: 8 },
  ],
  chartType: 'bar' as const,
  chartKey: 'healthy',
  chartLabel: 'month',
};

export const dd_topSites = {
  title: 'Priority Sites — Alarm Analysis',
  subtitle: 'Sites requiring immediate attention sorted by alarm count and severity',
  color: '#EE0000',
  insight: 'Priority sites are ranked by a composite score: (P1 alarms × 10) + (P2 × 3) + (P3 × 1) + fault_probability. The top 5 sites account for 62% of all active alarms. AI is actively remediating all P1 alarms — field crews pre-positioned for the 3 hardware faults. Historical data shows that addressing the top-10 priority sites resolves 78% of customer-impacting issues.',
  breakdown: [
    { label: 'Top 5 Sites', value: '62%', delta: 'Of all alarms', sub: 'Disproportionate impact' },
    { label: 'AI Remediating', value: '5 sites', delta: 'Automated fixes live', sub: 'Software/config' },
    { label: 'Field Crews Needed', value: '3 sites', delta: 'Hardware faults', sub: 'ETA: 38-90 min' },
    { label: 'Avg Fault Probability', value: '71%', delta: 'Top 10 sites', sub: 'AI risk score' },
  ],
  chartData: [
    { site: 'RAN-008', alarms: 9, faultProb: 87 },
    { site: 'RAN-078', alarms: 7, faultProb: 82 },
    { site: 'RAN-023', alarms: 7, faultProb: 79 },
    { site: 'RAN-041', alarms: 6, faultProb: 74 },
    { site: 'RAN-061', alarms: 5, faultProb: 68 },
    { site: 'RAN-055', alarms: 4, faultProb: 61 },
  ],
  chartType: 'bar' as const,
  chartKey: 'alarms',
  chartLabel: 'site',
};

export const dd_networkUptime = {
  title: 'Network Uptime — SLA Compliance',
  subtitle: '30-day rolling uptime across all 100 sites',
  color: '#00FF88',
  insight: 'Network uptime improved from 97.1% to 99.7% through AI predictive prevention. The 99.7% figure represents 99.7/100 sites maintaining >99.5% uptime — the 0.3% degradation is entirely from the 3 sites with hardware faults in field dispatch queue. AI has prevented 218 potential downtime events this month, saving an estimated 1,840 minutes of aggregate outage.',
  breakdown: [
    { label: 'Sites >99.9%', value: '54 sites', delta: 'Five nines approaching', sub: 'Best-in-class' },
    { label: 'Sites 99.5–99.9%', value: '38 sites', delta: 'Within SLA', sub: 'Target: 99.5%' },
    { label: 'Sites 99.0–99.5%', value: '5 sites', delta: 'Near SLA boundary', sub: 'AI monitoring' },
    { label: 'Sites <99.0%', value: '3 sites', delta: 'SLA breach risk', sub: 'Field crew dispatched' },
  ],
  chartData: Array.from({ length: 8 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][i],
    uptime: [97.1, 97.6, 98.0, 98.4, 98.8, 99.1, 99.4, 99.7][i],
    target: 99.5,
    sla: 99.0,
  })),
  chartType: 'line' as const,
  chartKey: 'uptime',
  chartLabel: 'month',
};

// ── Fault Prediction Charts ───────────────────────────────────────────────────

export const dd_prbAnomalyChart = {
  title: 'PRB Anomaly Detection — Real-Time Analysis',
  subtitle: 'Physical Resource Block utilization vs AI-predicted baseline — RAN-008 Mumbai',
  color: '#00D4FF',
  insight: 'The Isolation Forest model detects PRB anomalies within 30 seconds by comparing real-time utilization against the 30-day rolling baseline. The 5 anomaly events on this site correspond to a scheduled event load (cricket match at Wankhede Stadium, 1.2km away). The AI auto-scaled capacity by activating carrier aggregation and redirecting traffic to adjacent sites.',
  breakdown: [
    { label: 'Anomalies Detected', value: '5 events', delta: 'Event-driven surge', sub: 'Cricket match load' },
    { label: 'Peak PRB', value: '97%', delta: 'Critical threshold: 85%', sub: '+12pp overshoot' },
    { label: 'Detection Time', value: '28 sec', delta: 'Real-time streaming', sub: 'Before subscriber impact' },
    { label: 'AI Response', value: 'CA activated', delta: 'Capacity +40%', sub: 'Zero dropped sessions' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    actual: Math.round(55 + Math.sin(i/6)*25 + ([6,7,12,13,20].includes(i) ? 30 : 0) + (Math.random()-0.5)*8),
    predicted: Math.round(55 + Math.sin(i/6)*25),
    threshold: 85,
  })),
  chartType: 'area' as const,
  chartKey: 'actual',
  chartLabel: 'hour',
};

export const dd_faultForecastChart = {
  title: 'Fault Probability Forecast — 12h Ahead',
  subtitle: 'AI fault probability model output — RAN-023 Delhi (LSTM + XGBoost)',
  color: '#EE0000',
  insight: 'The 12-hour fault probability forecast for RAN-023 shows a rapidly increasing risk profile. The model identified a thermal runaway pattern at 3.2h prediction horizon — 87% confidence. Agentic AI has already initiated pre-emptive cooling, requested a spare BBU from inventory, and pre-positioned a field technician in the Delhi north zone.',
  breakdown: [
    { label: 'Current Probability', value: '87%', delta: 'Critical — act now', sub: '< 2h to failure' },
    { label: 'Confidence', value: '87%', delta: 'LSTM model output', sub: 'Thermal pattern' },
    { label: 'Estimated Failure', value: '1.8h', delta: 'Without intervention', sub: 'Thermal shutdown' },
    { label: 'Pre-emptive Actions', value: '3 taken', delta: 'AI executing', sub: 'Cooling + crew + spare' },
  ],
  chartData: Array.from({ length: 12 }, (_, i) => ({
    hour: `+${i + 1}h`,
    faultProb: Math.round(20 + i * 6 + Math.sin(i / 2) * 10),
    action: 70,
  })),
  chartType: 'area' as const,
  chartKey: 'faultProb',
  chartLabel: 'hour',
};

export const dd_anomalyTypes = {
  title: 'Anomaly Classification — Taxonomy',
  subtitle: 'AI-classified active anomaly types across all 100 sites',
  color: '#EE0000',
  insight: 'The anomaly taxonomy is built using a fine-tuned LLM (llama-3.1-70B on Red Hat OpenShift AI) that classifies network anomalies from raw alarm + telemetry streams. PRB Overload and Traffic Burst Anomalies are the most common — both event-driven and predictable. Thermal Anomalies are the most dangerous — hardware damage risk if not addressed within 2h.',
  breakdown: [
    { label: 'PRB Overload', value: '14 sites', delta: 'Auto load-balanced', sub: 'Event + capacity driven' },
    { label: 'Traffic Burst', value: '11 sites', delta: 'DSS activated', sub: '3σ above rolling avg' },
    { label: 'HO Failure Spike', value: '9 sites', delta: 'NCR updated', sub: 'X2/Xn failures' },
    { label: 'Interference Pattern', value: '7 sites', delta: 'RFI mitigation', sub: '2100MHz band' },
    { label: 'Thermal Anomaly', value: '5 sites', delta: 'Critical — cooling', sub: 'Hardware risk' },
    { label: 'KPI Drift', value: '6 sites', delta: 'Watchlist', sub: 'Pre-failure signature' },
  ],
  chartData: [
    { type: 'PRB Overload', count: 14 }, { type: 'Traffic Burst', count: 11 },
    { type: 'HO Failure', count: 9 }, { type: 'KPI Drift', count: 6 },
    { type: 'Interference', count: 7 }, { type: 'Thermal', count: 5 },
  ],
  chartType: 'bar' as const,
  chartKey: 'count',
  chartLabel: 'type',
};

export const dd_riskWatchlist = {
  title: 'AI Risk Watchlist — Fault Prediction',
  subtitle: 'Sites with >40% fault probability in next 4 hours — ranked by risk score',
  color: '#FFB800',
  insight: 'The watchlist is generated by the LSTM + XGBoost ensemble model every 5 minutes. Sites are ranked by a risk score combining fault probability, subscriber impact (UE count, enterprise SLA status), and time-to-failure estimate. The agentic AI is actively executing pre-emptive actions on all sites in the top 7 (>70% probability).',
  breakdown: [
    { label: '>80% Probability', value: '7 sites', delta: 'Pre-emption active', sub: 'AI executing actions' },
    { label: '60-80% Probability', value: '6 sites', delta: 'Enhanced monitoring', sub: 'Ready to intervene' },
    { label: '40-60% Probability', value: '5 sites', delta: 'Watch list', sub: 'Telemetry elevated' },
    { label: 'Enterprise SLA Sites', value: '4 in list', delta: 'Priority treatment', sub: '99.9% SLA commitment' },
  ],
  chartData: Array.from({ length: 18 }, (_, i) => ({
    site: `RAN-${String(i * 5 + 3).padStart(3, '0')}`,
    prob: Math.round(85 - i * 3 + (Math.random() - 0.5) * 5),
  })).filter(d => d.prob > 40),
  chartType: 'bar' as const,
  chartKey: 'prob',
  chartLabel: 'site',
};

export const dd_liveAlerts = {
  title: 'Live Anomaly Alert Feed',
  subtitle: 'Real-time streaming anomaly events from all 100 RAN sites',
  color: '#EE0000',
  insight: 'The live alert feed processes events from the streaming telemetry pipeline (Apache Kafka → Flink → anomaly detection model). Alert volume has decreased 67% from 280/day to 92/day through AI noise reduction — filtering false positives before they reach the NOC team. The remaining alerts are high-confidence actionable events.',
  breakdown: [
    { label: 'Alerts Today', value: '92', delta: '-67% vs baseline 280', sub: 'AI noise reduction' },
    { label: 'P1 Alerts', value: '5', delta: '5.4% of total', sub: 'Immediate action' },
    { label: 'Auto-Actioned', value: '74%', delta: '68 of 92', sub: 'No human needed' },
    { label: 'False Positive Rate', value: '4.8%', delta: '-71% vs rule-based', sub: 'ML filtering' },
  ],
  chartData: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2,'0')}:00`,
    alerts: Math.round(2 + Math.abs(Math.sin(i/4)) * 5 + (i > 7 && i < 10 ? 8 : 0) + (i > 17 && i < 20 ? 6 : 0)),
    autoActioned: Math.round(1 + Math.abs(Math.sin(i/4)) * 4),
  })),
  chartType: 'bar' as const,
  chartKey: 'alerts',
  chartLabel: 'hour',
};

// ── Traffic Optimization Charts ───────────────────────────────────────────────

export const dd_trafficVsCapacity = {
  title: 'Traffic vs AI-Optimized Capacity — 30-Day View',
  subtitle: 'Actual load vs AI-predicted baseline vs AI-optimized output',
  color: '#00D4FF',
  insight: 'The AI optimization engine (DSS + load balancing + CA) has consistently maintained the optimized traffic load 12-18% below the raw actual level, effectively creating virtual capacity headroom. The growing gap between forecast and optimized lines demonstrates increasing efficiency as the AI learning model matures with more data.',
  breakdown: [
    { label: 'Avg Actual Load', value: '492 Gbps', delta: '+8.3% MoM growth', sub: '30-day average' },
    { label: 'AI Optimized Load', value: '421 Gbps', delta: '-14% vs actual', sub: 'DSS + LB savings' },
    { label: 'Peak Actual', value: '724 Gbps', delta: 'Day 27 evening peak', sub: 'Handled without congestion' },
    { label: 'Capacity Ceiling', value: '900 Gbps', delta: '24% headroom at peak', sub: 'Well within limits' },
  ],
  chartData: Array.from({ length: 30 }, (_, i) => ({
    day: `D${i+1}`,
    actual: Math.round(350 + Math.sin(i/4)*100 + i*8 + (Math.random()-0.5)*20),
    predicted: Math.round(355 + Math.sin(i/4)*100 + i*8),
    optimized: Math.round(320 + Math.sin(i/4)*80 + i*7),
    capacity: 900,
  })),
  chartType: 'line' as const,
  chartKey: 'actual',
  chartLabel: 'day',
};

export const dd_capacityForecast = {
  title: '12-Month Capacity Forecast',
  subtitle: 'AI demand forecast using Prophet + Neural ODE with festival/event calendar',
  color: '#9B59FF',
  insight: "The 12-month forecast model predicts network demand breaching 80% of installed capacity by Month 9 (October) at current growth rates. The forecast accounts for India's festival calendar (Diwali: +34%, IPL: +22%, New Year: +18%). Three capacity expansion scenarios have been modeled — small cell densification is the most cost-effective for the next 18 months.",
  breakdown: [
    { label: 'Current Capacity', value: '900 Gbps', delta: 'Installed ceiling', sub: 'Across all 100 sites' },
    { label: 'M9 Forecast', value: '762 Gbps', delta: '85% utilization', sub: 'Action needed by M7' },
    { label: 'Growth Rate', value: '8.3% MoM', delta: 'Accelerating', sub: '5G adoption driving' },
    { label: 'AI Forecast MAPE', value: '2.1%', delta: 'Highly accurate', sub: '48h horizon' },
  ],
  chartData: Array.from({ length: 12 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
    forecast: Math.round(420 + i*30 + Math.sin(i/2)*20),
    capacity: 900,
    action: 720,
  })),
  chartType: 'area' as const,
  chartKey: 'forecast',
  chartLabel: 'month',
};

export const dd_cityCapacity = {
  title: 'City-Level Capacity Utilization',
  subtitle: 'PRB utilization by city with AI-recommended actions',
  color: '#FFB800',
  insight: 'Mumbai (87%) and Delhi (78%) are the two cities closest to capacity intervention thresholds. Both cities have high 5G adoption rates driving disproportionate traffic growth. AI has recommended differentiated interventions: Mumbai needs macro layer expansion (12 new sites), Delhi requires small cell densification in the CBD and metro corridors.',
  breakdown: [
    { label: 'Mumbai', value: '87%', delta: 'Expand macro layer', sub: 'Breach in 6 months' },
    { label: 'Delhi', value: '78%', delta: 'Deploy 5G carriers', sub: 'Breach in 8 months' },
    { label: 'Bangalore', value: '72%', delta: 'Add small cells', sub: 'Breach in 11 months' },
    { label: 'Others (5 cities)', value: '55–69%', delta: 'Stable range', sub: 'Monitor quarterly' },
  ],
  chartData: [
    { city: 'Mumbai', util: 87 }, { city: 'Delhi', util: 78 }, { city: 'Bangalore', util: 72 },
    { city: 'Pune', util: 69 }, { city: 'Hyderabad', util: 65 }, { city: 'Chennai', util: 61 },
    { city: 'Kolkata', util: 58 }, { city: 'Ahmedabad', util: 55 },
  ],
  chartType: 'bar' as const,
  chartKey: 'util',
  chartLabel: 'city',
};

export const dd_aiActions = {
  title: 'AI Optimization Actions Log',
  subtitle: 'Autonomous and recommended network optimizations executed today',
  color: '#9B59FF',
  insight: '31 optimization actions were executed today — 27 fully autonomous (zero human touch), 4 pending L2 review for high-risk configuration changes. The agentic AI uses a rollback-safe execution model: every change is staged, verified, and can be reversed in < 30 seconds. Historical rollback rate: 0.8% (8 rollbacks in 1,000 actions).',
  breakdown: [
    { label: 'Auto-Executed', value: '27 actions', delta: 'Zero human touch', sub: 'Full AI autonomy' },
    { label: 'Pending L2 Review', value: '4 actions', delta: 'High-risk changes', sub: 'Approval required' },
    { label: 'Rollback Rate', value: '0.8%', delta: 'High reliability', sub: '8 in 1,000 actions' },
    { label: 'Avg Impact', value: '-18% PRB', delta: 'Per action', sub: 'Load reduction' },
  ],
  chartData: [
    { day: 'Mon', auto: 18, pending: 2 }, { day: 'Tue', auto: 22, pending: 3 },
    { day: 'Wed', auto: 28, pending: 4 }, { day: 'Thu', auto: 25, pending: 3 },
    { day: 'Fri', auto: 31, pending: 4 }, { day: 'Sat', auto: 19, pending: 2 },
    { day: 'Sun', auto: 14, pending: 1 },
  ],
  chartType: 'bar' as const,
  chartKey: 'auto',
  chartLabel: 'day',
};

// ── Incident Management Charts ────────────────────────────────────────────────

export const dd_resolutionTrend = {
  title: 'Manual vs AI Auto-Resolution Trend',
  subtitle: '7-day view of AI automation displacing manual incident resolution',
  color: '#00FF88',
  insight: 'The trend clearly shows AI automation increasing its share of resolution from 30% on Monday to 89% on Sunday. This is not just efficiency — it is a fundamental shift in the role of the NOC team from reactive firefighting to proactive strategic work. Estimated engineer hours saved per week: 142h (equivalent to 3.5 FTE). Cost saved: ~₹8.5L/month.',
  breakdown: [
    { label: 'AI Auto This Week', value: '42/day avg', delta: '+40% vs last week', sub: 'Accelerating adoption' },
    { label: 'Manual Reduced', value: '5/day avg', delta: '-82% vs Mon baseline', sub: 'FTE hours freed' },
    { label: 'FTE Hours Saved', value: '142h/week', delta: '3.5 FTE equivalent', sub: 'Redeployed to projects' },
    { label: 'Monthly Savings', value: '₹8.5L', delta: '142h × ₹600/h blended', sub: 'OPEX reduction' },
  ],
  chartData: [
    { day: 'Mon', manual: 28, auto: 12 }, { day: 'Tue', manual: 22, auto: 19 },
    { day: 'Wed', manual: 18, auto: 25 }, { day: 'Thu', manual: 15, auto: 30 },
    { day: 'Fri', manual: 12, auto: 35 }, { day: 'Sat', manual: 8, auto: 38 },
    { day: 'Sun', manual: 5, auto: 42 },
  ],
  chartType: 'bar' as const,
  chartKey: 'auto',
  chartLabel: 'day',
};

export const dd_agenticWorkflow = {
  title: 'Agentic AI Resolution Workflow',
  subtitle: 'End-to-end pipeline from event detection to verified resolution',
  color: '#9B59FF',
  insight: 'The 6-step agentic workflow processes from raw alarm to verified fix in under 15 minutes for software/config faults. The key innovation is Step 4 (Remediation Selection) — when no existing runbook matches, the LLM generates a novel remediation plan grounded on similar historical incidents. This generative capability has resolved 23 previously unknown fault types this month.',
  breakdown: [
    { label: 'Avg End-to-End', value: '8.4 min', delta: 'For software faults', sub: 'All 6 steps combined' },
    { label: 'Novel Fault Types', value: '23 this month', delta: 'LLM-generated fixes', sub: 'No prior runbook' },
    { label: 'Step 4 AI Model', value: 'llama-3.1-70B', delta: 'On OpenShift AI', sub: 'Inference < 3s' },
    { label: 'Rollback Capability', value: '< 30 sec', delta: 'Instant revert', sub: 'Zero-risk execution' },
  ],
  chartData: [
    { step: 'Correlate', time: 0.5 }, { step: 'Classify', time: 0.75 },
    { step: 'Impact', time: 1.0 }, { step: 'Select Fix', time: 2.5 },
    { step: 'Execute', time: 8.0 }, { step: 'Verify', time: 5.0 },
  ],
  chartType: 'bar' as const,
  chartKey: 'time',
  chartLabel: 'step',
};

export const dd_incidentTable = {
  title: 'Incident Pipeline — Status Overview',
  subtitle: 'Distribution of active incidents by severity and resolution path',
  color: '#FFB800',
  insight: 'The incident pipeline currently has 8 recent incidents — 5 fully auto-resolved, 1 in AI remediation, 1 escalated for field dispatch, and 1 open pending investigation. The mix reflects the 78% auto-resolve rate target being met. Field dispatch incidents (hardware faults) are the primary MTTR outliers — pre-positioning of crews is reducing their impact.',
  breakdown: [
    { label: 'Auto-Resolved', value: '5 incidents', delta: 'Zero human touch', sub: 'MTTR: 4-14 min' },
    { label: 'In Progress (AI)', value: '1 incident', delta: 'RAN-023 Delhi', sub: 'Hardware fault' },
    { label: 'Escalated (Field)', value: '1 incident', delta: 'RAN-078 Kolkata', sub: 'Thermal fault' },
    { label: 'Open (Investigating)', value: '1 incident', delta: 'RAN-089 Jaipur', sub: 'Interference' },
  ],
  chartData: [
    { status: 'Auto-Resolved', count: 5, avgTTR: 9 },
    { status: 'In Progress', count: 1, avgTTR: 45 },
    { status: 'Escalated', count: 1, avgTTR: 142 },
    { status: 'Open', count: 1, avgTTR: 0 },
  ],
  chartType: 'bar' as const,
  chartKey: 'count',
  chartLabel: 'status',
};

// ── Customer Experience Charts ────────────────────────────────────────────────

export const dd_serviceQualityTrend = {
  title: 'Service Quality Trend — 30-Day MOS Analysis',
  subtitle: 'Mean Opinion Score by service type — AI-assisted QoS improvement',
  color: '#00D4FF',
  insight: 'All three service quality metrics have shown consistent improvement over 30 days, driven by AI-controlled QoS parameter optimization. Voice MOS improvement is the most impactful on NPS — VoLTE calls now average 4.2 MOS (up from 3.7) representing the difference between "Fair" and "Good" quality perception. Video streaming MOS improvement (+1.1) has driven a 28% reduction in mid-stream buffering complaints.',
  breakdown: [
    { label: 'Voice MOS', value: '4.2', delta: '+0.5 in 30 days', sub: 'VoLTE AI optimization' },
    { label: 'Data Quality', value: '4.3', delta: '+1.0 in 30 days', sub: 'PRB + throughput' },
    { label: 'Video Streaming', value: '4.1', delta: '+1.1 in 30 days', sub: 'Biggest improvement' },
    { label: 'Industry Avg MOS', value: '3.6', delta: '+0.5–0.7 above avg', sub: 'Competitive advantage' },
  ],
  chartData: Array.from({ length: 30 }, (_, i) => ({
    day: `D${i+1}`,
    voice: Math.round((3.5 + Math.min(i/30,1)*0.8 + Math.sin(i/5)*0.1) * 10) / 10,
    data: Math.round((3.2 + Math.min(i/30,1)*1.0 + Math.sin(i/4)*0.1) * 10) / 10,
    video: Math.round((3.0 + Math.min(i/30,1)*1.1 + Math.sin(i/6)*0.1) * 10) / 10,
  })),
  chartType: 'line' as const,
  chartKey: 'voice',
  chartLabel: 'day',
};

export const dd_beforeAfterRadar = {
  title: 'Before vs After AI NOC — CX Impact',
  subtitle: 'Customer experience KPI scores before and after AI NOC deployment',
  color: '#00FF88',
  insight: 'The radar chart comparison across 6 CX dimensions shows consistent improvement, with Call Setup Success and VoLTE Quality showing the largest gains (+26 and +27 points respectively). The weakest dimension before AI NOC (Call Setup at 65) is now the third-strongest metric at 91. Drop Rate improvement (+30 points) had the single largest impact on NPS — it was the top complaint driver.',
  breakdown: [
    { label: 'Call Setup', value: '91 (+26)', delta: 'Biggest improvement area', sub: 'Was: 65' },
    { label: 'Drop Rate', value: '88 (+30)', delta: 'Top NPS driver fixed', sub: 'Was: 58' },
    { label: 'Data Speed', value: '93 (+21)', delta: 'AI throughput gains', sub: 'Was: 72' },
    { label: 'VoLTE Quality', value: '90 (+27)', delta: 'MOS 3.7→4.2', sub: 'Was: 63' },
  ],
  chartData: [
    { metric: 'Call Setup', before: 65, after: 91 }, { metric: 'Drop Rate', before: 58, after: 88 },
    { metric: 'Data Speed', before: 72, after: 93 }, { metric: 'Latency', before: 61, after: 87 },
    { metric: 'Coverage', before: 70, after: 89 }, { metric: 'VoLTE Quality', before: 63, after: 90 },
  ],
  chartType: 'bar' as const,
  chartKey: 'after',
  chartLabel: 'metric',
};

export const dd_segmentBreakdown = {
  title: 'CX by Customer Segment',
  subtitle: 'NPS, CSAT, and MOS segmented by subscriber type',
  color: '#00D4FF',
  insight: 'Enterprise 5G customers have the highest NPS (74) driven by SLA adherence improvement from 91% to 99.2%. Consumer 5G customers at NPS 68 benefit disproportionately from speed improvements — their average experience improved from "4G with congestion" to "true 5G performance." The Consumer 4G segment (NPS 55) presents the biggest NPS uplift opportunity via targeted 5G device migration.',
  breakdown: [
    { label: 'Enterprise 5G NPS', value: '74', delta: '+24 vs baseline 50', sub: 'SLA 91% → 99.2%' },
    { label: 'Consumer 5G NPS', value: '68', delta: '+18 vs baseline 50', sub: 'Speed experience' },
    { label: 'Consumer 4G NPS', value: '55', delta: '+4 vs baseline 51', sub: 'Migration opportunity' },
    { label: 'IoT/M2M NPS', value: '71', delta: '+21 vs baseline 50', sub: 'Uptime improvement' },
  ],
  chartData: [
    { segment: 'Enterprise 5G', nps: 74, csat: 90, mos: 88 },
    { segment: 'Consumer 5G', nps: 68, csat: 84, mos: 82 },
    { segment: 'Consumer 4G', nps: 55, csat: 78, mos: 76 },
    { segment: 'IoT/M2M', nps: 71, csat: 86, mos: 78 },
    { segment: 'Fixed Wireless', nps: 61, csat: 80, mos: 80 },
  ],
  chartType: 'bar' as const,
  chartKey: 'nps',
  chartLabel: 'segment',
};

export const dd_complaintsAnalytics = {
  title: 'Complaint Analytics — AI Auto-Resolution',
  subtitle: 'Complaint volume and AI resolution rate by category',
  color: '#FFB800',
  insight: 'Total complaints have fallen 34% from 1,140/week to 744/week. AI auto-resolves 68% of complaints directly, and pre-resolves another 18% through proactive outreach before the customer even contacts care. Network Drop complaints showed the largest absolute reduction (-34%), driven by AI anomaly prevention. Billing complaints are the hardest to auto-resolve (18% AI rate) — they require financial system integration.',
  breakdown: [
    { label: 'Network Drop', value: '234 complaints', delta: '-34% trend', sub: '80% AI auto-resolved' },
    { label: 'Slow Data', value: '189 complaints', delta: '-28% trend', sub: '76% AI auto-resolved' },
    { label: 'Call Quality', value: '156 complaints', delta: '-41% trend', sub: '72% AI auto-resolved' },
    { label: 'Coverage Gap', value: '98 complaints', delta: '-19% trend', sub: '55% AI auto-resolved' },
  ],
  chartData: [
    { type: 'Network Drop', total: 234, auto: 187, trend: -34 },
    { type: 'Slow Data', total: 189, auto: 143, trend: -28 },
    { type: 'Call Quality', total: 156, auto: 112, trend: -41 },
    { type: 'Coverage Gap', total: 98, auto: 54, trend: -19 },
    { type: 'Billing', total: 67, auto: 12, trend: -8 },
  ],
  chartType: 'bar' as const,
  chartKey: 'total',
  chartLabel: 'type',
};
