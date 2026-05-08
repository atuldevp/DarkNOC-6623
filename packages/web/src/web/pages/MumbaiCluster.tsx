import { useState, useRef, useEffect, useMemo } from 'react';
import { mumbaiSites, mumbaiStats, type MumbaiSite } from '../data/mumbaiCluster';
import { UniversalDrilldown } from '../components/UniversalDrilldown';

// ─── Colors ──────────────────────────────────────────────────────────────────
const STATUS_COLOR: Record<string, string> = {
  healthy: '#00FF88', warning: '#FFB800', critical: '#EE0000', degraded: '#00D4FF',
};
const TYPE_SHAPE: Record<string, string> = {
  macro: '⬡', micro: '◆', small_cell: '●', rooftop: '▲', indoor: '■',
};
const ZONE_HUE: Record<string, string> = {
  Western: '#00D4FF', Central: '#9B59FF', South: '#00FF88',
  Harbour: '#FFB800', Eastern: '#EE0000', North: '#FF6B9D',
};

// ─── KPI Card ────────────────────────────────────────────────────────────────
function KPICard({ label, value, unit, sub, color = '#00D4FF', onClick }: {
  label: string; value: string | number; unit?: string; sub?: string;
  color?: string; onClick?: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="rounded-lg p-4 transition-all duration-200"
      style={{
        background: color + '0D',
        border: `1px solid ${hover && onClick ? color + '55' : color + '28'}`,
        cursor: onClick ? 'pointer' : 'default',
        transform: hover && onClick ? 'translateY(-2px)' : 'none',
        boxShadow: hover && onClick ? `0 4px 16px ${color}18` : 'none',
      }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-mono text-[#4A5568] uppercase tracking-widest">{label}</span>
        {onClick && <span className="text-[9px] font-mono" style={{ color, opacity: hover ? 1 : 0.3 }}>↗</span>}
      </div>
      <div className="font-display font-bold text-2xl" style={{ color }}>
        {value}{unit && <span className="text-sm text-[#8B9BB4] ml-1">{unit}</span>}
      </div>
      {sub && <div className="text-[10px] font-mono text-[#4A5568] mt-1">{sub}</div>}
    </div>
  );
}

// ─── Topology Canvas ─────────────────────────────────────────────────────────
function TopologyCanvas({ sites, onSelect, selected }: {
  sites: MumbaiSite[]; onSelect: (s: MumbaiSite | null) => void; selected: MumbaiSite | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; site: MumbaiSite } | null>(null);
  const W = 800, H = 480;

  // normalize lat/lng → canvas coords
  const lats = sites.map(s => s.lat);
  const lngs = sites.map(s => s.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const PAD = 40;

  function toCanvas(lat: number, lng: number): [number, number] {
    const x = PAD + ((lng - minLng) / (maxLng - minLng)) * (W - PAD * 2);
    const y = PAD + (1 - (lat - minLat) / (maxLat - minLat)) * (H - PAD * 2);
    return [x, y];
  }

  const nodePositions = useMemo(() => sites.map(s => ({ ...s, cx: toCanvas(s.lat, s.lng)[0], cy: toCanvas(s.lat, s.lng)[1] })), [sites]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);

    // background grid
    ctx.strokeStyle = '#1E2936';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(PAD + i * (W - PAD * 2) / 8, PAD); ctx.lineTo(PAD + i * (W - PAD * 2) / 8, H - PAD); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(PAD, PAD + i * (H - PAD * 2) / 8); ctx.lineTo(W - PAD, PAD + i * (H - PAD * 2) / 8); ctx.stroke();
    }

    // district label zones (light zone fills)
    const zoneGroups: Record<string, { cx: number; cy: number; count: number }> = {};
    nodePositions.forEach(n => {
      if (!zoneGroups[n.zone]) zoneGroups[n.zone] = { cx: 0, cy: 0, count: 0 };
      zoneGroups[n.zone].cx += n.cx; zoneGroups[n.zone].cy += n.cy; zoneGroups[n.zone].count++;
    });
    Object.entries(zoneGroups).forEach(([zone, v]) => {
      const cx = v.cx / v.count, cy = v.cy / v.count;
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillStyle = (ZONE_HUE[zone] || '#8B9BB4') + '40';
      ctx.textAlign = 'center';
      ctx.fillText(zone, cx, cy + 4);
    });

    // draw backhaul edges (connect sites in same district)
    const byDistrict: Record<string, typeof nodePositions> = {};
    nodePositions.forEach(n => { if (!byDistrict[n.district]) byDistrict[n.district] = []; byDistrict[n.district].push(n); });
    Object.values(byDistrict).forEach(group => {
      if (group.length < 2) return;
      for (let i = 0; i < group.length - 1; i++) {
        const a = group[i], b = group[i + 1];
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy); ctx.lineTo(b.cx, b.cy);
        ctx.strokeStyle = '#1E293680';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    });

    // draw nodes
    nodePositions.forEach(n => {
      const r = n.type === 'macro' ? 7 : n.type === 'micro' ? 5 : 4;
      const color = STATUS_COLOR[n.status];
      const isSelected = selected?.id === n.id;

      if (isSelected) {
        ctx.beginPath(); ctx.arc(n.cx, n.cy, r + 6, 0, Math.PI * 2);
        ctx.fillStyle = color + '25'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
      }

      // glow for critical/warning
      if (n.status === 'critical' || n.status === 'warning') {
        ctx.beginPath(); ctx.arc(n.cx, n.cy, r + 3, 0, Math.PI * 2);
        ctx.fillStyle = color + '20'; ctx.fill();
      }

      ctx.beginPath();
      if (n.type === 'macro') {
        // hexagon
        for (let k = 0; k < 6; k++) {
          const angle = (Math.PI / 3) * k - Math.PI / 6;
          const px = n.cx + r * Math.cos(angle), py = n.cy + r * Math.sin(angle);
          k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.arc(n.cx, n.cy, r, 0, Math.PI * 2);
      }
      ctx.fillStyle = color + (n.status === 'healthy' ? 'CC' : 'FF');
      ctx.fill();
      if (isSelected) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke(); }

      // site ID label for macro sites
      if (n.type === 'macro' || isSelected) {
        ctx.font = `${isSelected ? 'bold ' : ''}8px JetBrains Mono, monospace`;
        ctx.fillStyle = '#8B9BB4';
        ctx.textAlign = 'center';
        ctx.fillText(n.id.replace('MUM-', ''), n.cx, n.cy + r + 10);
      }
    });
  }, [nodePositions, selected]);

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = canvasRef.current!.getBoundingClientRect();
    const scaleX = W / rect.width, scaleY = H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const hit = nodePositions.find(n => Math.hypot(n.cx - mx, n.cy - my) < 12);
    if (hit) setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, site: hit });
    else setTooltip(null);
    canvasRef.current!.style.cursor = hit ? 'pointer' : 'default';
  }

  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = canvasRef.current!.getBoundingClientRect();
    const scaleX = W / rect.width, scaleY = H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const hit = nodePositions.find(n => Math.hypot(n.cx - mx, n.cy - my) < 12);
    onSelect(hit || null);
  }

  return (
    <div className="relative">
      <canvas
        ref={canvasRef} width={W} height={H}
        style={{ width: '100%', height: 'auto', borderRadius: 6 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
        onClick={handleClick}
      />
      {tooltip && (
        <div
          className="absolute z-10 pointer-events-none rounded-lg px-3 py-2 text-xs font-mono"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10, background: '#141A22', border: `1px solid ${STATUS_COLOR[tooltip.site.status]}44`, minWidth: 160 }}
        >
          <div className="font-bold" style={{ color: STATUS_COLOR[tooltip.site.status] }}>{tooltip.site.id}</div>
          <div className="text-[#8B9BB4]">{tooltip.site.name}</div>
          <div className="text-[#4A5568]">{tooltip.site.district} · {tooltip.site.type}</div>
          <div className="mt-1 flex gap-3">
            <span className="text-[#00D4FF]">PRB {tooltip.site.prb}%</span>
            <span className="text-[#00FF88]">{tooltip.site.throughput}M</span>
            <span className="text-[#9B59FF]">{tooltip.site.alarmCount} alarms</span>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-2 right-2 flex flex-col gap-1.5 bg-[#0D111799] backdrop-blur-sm rounded-lg p-2.5">
        {Object.entries(STATUS_COLOR).map(([s, c]) => (
          <div key={s} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: c }} />
            <span className="text-[9px] font-mono text-[#8B9BB4] capitalize">{s}</span>
          </div>
        ))}
        <div className="border-t border-[#1E2936] mt-1 pt-1 space-y-1">
          <div className="flex items-center gap-1.5"><span className="text-[9px] font-mono text-[#4A5568]">⬡ Macro</span><span className="text-[9px] font-mono text-[#4A5568] ml-1">● Small</span></div>
        </div>
      </div>
    </div>
  );
}

// ─── Site Detail Panel ────────────────────────────────────────────────────────
function SiteDetail({ site, onClose }: { site: MumbaiSite; onClose: () => void }) {
  const color = STATUS_COLOR[site.status];
  const kpis = [
    { l: 'PRB Util', v: `${site.prb}%`, c: site.prb > 80 ? '#EE0000' : site.prb > 65 ? '#FFB800' : '#00FF88' },
    { l: 'Throughput', v: `${site.throughput}M`, c: '#00D4FF' },
    { l: 'Latency', v: `${site.latency}ms`, c: '#9B59FF' },
    { l: 'SINR', v: `${site.sinr}dB`, c: '#00FF88' },
    { l: 'RSRP', v: `${site.rsrp}dBm`, c: '#FFB800' },
    { l: 'Active UEs', v: site.activeUEs, c: '#00D4FF' },
    { l: 'VoLTE MOS', v: site.voLTEMOS, c: site.voLTEMOS > 4 ? '#00FF88' : '#FFB800' },
    { l: 'HO Success', v: `${site.handoverSuccess}%`, c: '#00FF88' },
    { l: 'Uptime', v: `${site.uptime}%`, c: site.uptime < 98 ? '#EE0000' : '#00FF88' },
    { l: 'Fault Prob', v: `${site.faultProbability}%`, c: site.faultProbability > 50 ? '#EE0000' : '#FFB800' },
    { l: 'Alarms', v: site.alarmCount, c: site.alarmCount > 3 ? '#EE0000' : site.alarmCount > 0 ? '#FFB800' : '#4A5568' },
    { l: 'Tx Power', v: `${site.txPower}W`, c: '#8B9BB4' },
  ];
  return (
    <div className="rounded-lg p-4" style={{ background: '#141A22', border: `1px solid ${color}33` }}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-sm" style={{ color }}>{site.id}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded capitalize" style={{ background: color + '20', color }}>
              {site.status}
            </span>
          </div>
          <div className="text-xs font-mono text-[#8B9BB4] mt-0.5">{site.name}</div>
          <div className="text-[10px] font-mono text-[#4A5568]">{site.district} · {site.zone} · {site.type} · {site.technology} · {site.vendor}</div>
        </div>
        <button onClick={onClose} className="text-[#4A5568] hover:text-white transition-colors font-mono text-sm">✕</button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {kpis.map(k => (
          <div key={k.l} className="rounded p-2" style={{ background: '#0D1117' }}>
            <div className="text-[9px] font-mono text-[#4A5568] uppercase">{k.l}</div>
            <div className="font-mono font-bold text-sm mt-0.5" style={{ color: k.c }}>{k.v}</div>
          </div>
        ))}
      </div>
      {site.lastIncident && (
        <div className="mt-2 text-[10px] font-mono text-[#4A5568]">Last incident: {site.lastIncident}</div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
type SortKey = keyof MumbaiSite;
type SortDir = 'asc' | 'desc';

export function MumbaiCluster() {
  const [tab, setTab] = useState<'topology' | 'table'>('topology');
  const [selected, setSelected] = useState<MumbaiSite | null>(null);
  const [drill, setDrill] = useState<any>(null);
  const [sortKey, setSortKey] = useState<SortKey>('alarmCount');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filterDistrict, setFilterDistrict] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [search, setSearch] = useState('');

  const districts = ['All', ...Array.from(new Set(mumbaiSites.map(s => s.district))).sort()];
  const statuses = ['All', 'healthy', 'warning', 'critical', 'degraded'];
  const types = ['All', 'macro', 'micro', 'small_cell', 'rooftop', 'indoor'];

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  const filteredSites = useMemo(() => {
    let s = [...mumbaiSites];
    if (filterDistrict !== 'All') s = s.filter(x => x.district === filterDistrict);
    if (filterStatus !== 'All') s = s.filter(x => x.status === filterStatus);
    if (filterType !== 'All') s = s.filter(x => x.type === filterType);
    if (search) s = s.filter(x => x.id.toLowerCase().includes(search.toLowerCase()) || x.name.toLowerCase().includes(search.toLowerCase()) || x.district.toLowerCase().includes(search.toLowerCase()));
    return s.sort((a, b) => {
      const av = a[sortKey] as any, bv = b[sortKey] as any;
      return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }, [filterDistrict, filterStatus, filterType, search, sortKey, sortDir]);

  // Drill configs
  const dd_mumStats = {
    title: 'Mumbai Cluster — Overview',
    subtitle: '100 RAN sites across 20 districts in Mumbai metropolitan area',
    color: '#00D4FF',
    insight: 'The Mumbai cluster is the highest-density deployment with 100 sites covering all 20 districts. Western zone sites experience the highest load due to commercial activity. Eastern zone sites are newer and predominantly 5G NR with lower utilization.',
    breakdown: [
      { label: 'Healthy Sites', value: `${mumbaiStats.healthy}`, delta: `${mumbaiStats.healthy}% nominal`, sub: 'All KPIs within range' },
      { label: 'Warning Sites', value: `${mumbaiStats.warning}`, delta: 'Elevated monitoring', sub: 'Pre-emptive AI active' },
      { label: 'Critical Sites', value: `${mumbaiStats.critical}`, delta: 'Active incidents', sub: 'Remediation in progress' },
      { label: 'Predicted Faults', value: `${mumbaiStats.predictedFaults}`, delta: 'Next 4 hours', sub: 'AI pre-emption active' },
    ],
    chartData: [
      { status: 'Healthy', count: mumbaiStats.healthy }, { status: 'Warning', count: mumbaiStats.warning },
      { status: 'Critical', count: mumbaiStats.critical }, { status: 'Degraded', count: mumbaiStats.degraded },
    ],
    chartType: 'bar' as const,
    chartKey: 'count',
    chartLabel: 'status',
  };

  const dd_mumPRB = {
    title: 'Mumbai — PRB Utilization Distribution',
    subtitle: 'Physical Resource Block utilization across all 100 Mumbai sites',
    color: '#FFB800',
    insight: `Average PRB utilization across Mumbai is ${mumbaiStats.avgPRB}%. Sites in BKC, Andheri West, and Lower Parel experience peak utilization above 85% during business hours — AI traffic steering offloads to adjacent micro sites.`,
    breakdown: [
      { label: 'Sites >85% PRB', value: `${mumbaiSites.filter(s => s.prb > 85).length} sites`, delta: 'Critical load', sub: 'Auto-offload active' },
      { label: 'Sites 70-85% PRB', value: `${mumbaiSites.filter(s => s.prb > 70 && s.prb <= 85).length} sites`, delta: 'Warning zone', sub: 'DSS activated' },
      { label: 'Sites <70% PRB', value: `${mumbaiSites.filter(s => s.prb <= 70).length} sites`, delta: 'Optimal range', sub: 'Normal operation' },
      { label: 'Avg PRB', value: `${mumbaiStats.avgPRB}%`, delta: 'Cluster average', sub: 'All 100 sites' },
    ],
    chartData: Array.from({ length: 10 }, (_, i) => ({
      range: `${i * 10}–${(i + 1) * 10}%`,
      count: mumbaiSites.filter(s => s.prb >= i * 10 && s.prb < (i + 1) * 10).length,
    })),
    chartType: 'bar' as const,
    chartKey: 'count',
    chartLabel: 'range',
  };

  const colDefs: { key: SortKey; label: string; width?: string }[] = [
    { key: 'id', label: 'Site ID', width: 'w-20' },
    { key: 'district', label: 'District', width: 'w-24' },
    { key: 'zone', label: 'Zone', width: 'w-20' },
    { key: 'type', label: 'Type', width: 'w-20' },
    { key: 'status', label: 'Status', width: 'w-20' },
    { key: 'prb', label: 'PRB%' },
    { key: 'throughput', label: 'DL(M)' },
    { key: 'latency', label: 'Lat(ms)' },
    { key: 'sinr', label: 'SINR' },
    { key: 'rsrp', label: 'RSRP' },
    { key: 'activeUEs', label: 'UEs' },
    { key: 'voLTEMOS', label: 'MOS' },
    { key: 'handoverSuccess', label: 'HO%' },
    { key: 'uptime', label: 'Uptime%' },
    { key: 'faultProbability', label: 'Fault%' },
    { key: 'alarmCount', label: 'Alarms' },
    { key: 'vendor', label: 'Vendor' },
    { key: 'technology', label: 'Tech' },
  ];

  return (
    <div className="space-y-6">
      {drill && <UniversalDrilldown config={drill} onClose={() => setDrill(null)} />}

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">Mumbai City Cluster</h2>
          <p className="text-xs font-mono text-[#4A5568] mt-1">100 RAN Sites · 20 Districts · Live AI Monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#EE0000]" style={{ boxShadow: '0 0 8px #EE0000', animation: 'pulse-dot 1.5s infinite' }} />
          <span className="text-[10px] font-mono text-[#EE0000]">LIVE</span>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <KPICard label="Total Sites" value={mumbaiStats.total} sub="Mumbai metro" color="#00D4FF" onClick={() => setDrill(dd_mumStats)} />
        <KPICard label="Healthy" value={mumbaiStats.healthy} sub={`${mumbaiStats.healthy}% nominal`} color="#00FF88" />
        <KPICard label="Critical" value={mumbaiStats.critical} sub="Active incidents" color="#EE0000" />
        <KPICard label="Avg PRB" value={mumbaiStats.avgPRB} unit="%" sub="Cluster load" color="#FFB800" onClick={() => setDrill(dd_mumPRB)} />
        <KPICard label="Total UEs" value={mumbaiStats.totalUEs.toLocaleString()} sub="Active sessions" color="#9B59FF" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Avg Throughput" value={mumbaiStats.avgThroughput} unit="Mbps" sub="Per site" color="#00D4FF" />
        <KPICard label="Avg Latency" value={mumbaiStats.avgLatency} unit="ms" sub="E2E" color="#9B59FF" />
        <KPICard label="Avg Uptime" value={mumbaiStats.avgUptime} unit="%" sub="30-day" color="#00FF88" />
        <KPICard label="Predicted Faults" value={mumbaiStats.predictedFaults} sub="Next 4h" color="#FFB800" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#0D1117', border: '1px solid #1E2936', display: 'inline-flex' }}>
        {(['topology', 'table'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-5 py-2 rounded font-mono text-sm transition-all duration-200"
            style={{
              background: tab === t ? '#1E2936' : 'transparent',
              color: tab === t ? '#F0F4F8' : '#4A5568',
              border: tab === t ? '1px solid #2D3F55' : '1px solid transparent',
            }}
          >
            {t === 'topology' ? '🗺 Network Topology' : '📊 KPI Table'}
          </button>
        ))}
      </div>

      {/* Topology Tab */}
      {tab === 'topology' && (
        <div className="space-y-4">
          <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
            <div className="px-4 py-3 border-b border-[#1E2936] flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-white">Mumbai RAN Topology</h3>
                <p className="text-[10px] font-mono text-[#4A5568]">Click any site for details · Nodes positioned by actual lat/lng coordinates</p>
              </div>
              <div className="flex gap-4">
                {Object.entries(STATUS_COLOR).map(([s, c]) => (
                  <div key={s} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                    <span className="text-[10px] font-mono" style={{ color: c }}>
                      {mumbaiSites.filter(x => x.status === s).length}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-3">
              <TopologyCanvas sites={mumbaiSites} onSelect={setSelected} selected={selected} />
            </div>
          </div>

          {/* Zone summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(ZONE_HUE).map(([zone, color]) => {
              const zoneSites = mumbaiSites.filter(s => s.zone === zone);
              if (!zoneSites.length) return null;
              const crit = zoneSites.filter(s => s.status === 'critical').length;
              const avgPRB = Math.round(zoneSites.reduce((a, b) => a + b.prb, 0) / zoneSites.length);
              return (
                <div key={zone} className="rounded-lg p-3" style={{ background: '#0D1117', border: `1px solid ${color}22` }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold" style={{ color }}>{zone}</span>
                    <span className="text-[10px] font-mono text-[#4A5568]">{zoneSites.length} sites</span>
                  </div>
                  <div className="flex gap-4 text-[10px] font-mono">
                    <span className="text-[#4A5568]">PRB <span style={{ color }}>{avgPRB}%</span></span>
                    {crit > 0 && <span className="text-[#EE0000]">{crit} critical</span>}
                  </div>
                  <div className="mt-2 flex gap-1">
                    {zoneSites.map(s => (
                      <div
                        key={s.id}
                        title={s.id}
                        onClick={() => setSelected(s)}
                        className="w-2 h-2 rounded-sm cursor-pointer transition-transform hover:scale-150"
                        style={{ background: STATUS_COLOR[s.status] }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {selected && <SiteDetail site={selected} onClose={() => setSelected(null)} />}
        </div>
      )}

      {/* Table Tab */}
      {tab === 'table' && (
        <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
          {/* Filters */}
          <div className="px-4 py-3 border-b border-[#1E2936] flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Search site / district..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="rounded px-3 py-1.5 text-xs font-mono bg-[#141A22] border border-[#1E2936] text-[#F0F4F8] placeholder-[#4A5568] focus:outline-none focus:border-[#00D4FF55]"
              style={{ width: 180 }}
            />
            <select value={filterDistrict} onChange={e => setFilterDistrict(e.target.value)}
              className="rounded px-2 py-1.5 text-[10px] font-mono bg-[#141A22] border border-[#1E2936] text-[#8B9BB4] focus:outline-none">
              {districts.map(d => <option key={d} value={d}>{d === 'All' ? 'All Districts' : d}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="rounded px-2 py-1.5 text-[10px] font-mono bg-[#141A22] border border-[#1E2936] text-[#8B9BB4] focus:outline-none">
              {statuses.map(s => <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>)}
            </select>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="rounded px-2 py-1.5 text-[10px] font-mono bg-[#141A22] border border-[#1E2936] text-[#8B9BB4] focus:outline-none">
              {types.map(t => <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>)}
            </select>
            <span className="text-[10px] font-mono text-[#4A5568] ml-auto">{filteredSites.length} sites</span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-xs font-mono min-w-[1200px]">
              <thead className="sticky top-0" style={{ background: '#0D1117' }}>
                <tr className="border-b border-[#1E2936]">
                  {colDefs.map(col => (
                    <th
                      key={col.key}
                      onClick={() => toggleSort(col.key)}
                      className={`text-left py-2.5 px-2 text-[#4A5568] uppercase text-[9px] tracking-wider cursor-pointer select-none hover:text-[#8B9BB4] transition-colors ${col.width || ''}`}
                    >
                      {col.label}
                      {sortKey === col.key && <span className="ml-1 text-[#00D4FF]">{sortDir === 'asc' ? '↑' : '↓'}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredSites.map((site, idx) => {
                  const sc = STATUS_COLOR[site.status];
                  const isSelected = selected?.id === site.id;
                  return (
                    <tr
                      key={site.id}
                      onClick={() => setSelected(isSelected ? null : site)}
                      className="border-b border-[#1E293630] transition-colors cursor-pointer"
                      style={{ background: isSelected ? '#1E293640' : idx % 2 === 0 ? '' : '#141A2218' }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#1E293622'; }}
                      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = idx % 2 === 0 ? '' : '#141A2218'; }}
                    >
                      <td className="py-2 px-2 font-bold" style={{ color: '#00D4FF' }}>{site.id}</td>
                      <td className="py-2 px-2 text-[#8B9BB4]">{site.district}</td>
                      <td className="py-2 px-2">
                        <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ background: (ZONE_HUE[site.zone] || '#8B9BB4') + '18', color: ZONE_HUE[site.zone] || '#8B9BB4' }}>
                          {site.zone}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-[#4A5568]">{site.type.replace('_', ' ')}</td>
                      <td className="py-2 px-2">
                        <span className="capitalize font-bold text-[10px]" style={{ color: sc }}>{site.status}</span>
                      </td>
                      <td className="py-2 px-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-10 bg-[#1E2936] rounded-full h-1">
                            <div className="h-1 rounded-full" style={{ width: `${site.prb}%`, background: site.prb > 80 ? '#EE0000' : site.prb > 65 ? '#FFB800' : '#00FF88' }} />
                          </div>
                          <span style={{ color: site.prb > 80 ? '#EE0000' : site.prb > 65 ? '#FFB800' : '#8B9BB4' }}>{site.prb}</span>
                        </div>
                      </td>
                      <td className="py-2 px-2 text-[#00D4FF]">{site.throughput}</td>
                      <td className="py-2 px-2" style={{ color: site.latency > 25 ? '#EE0000' : site.latency > 18 ? '#FFB800' : '#00FF88' }}>{site.latency}</td>
                      <td className="py-2 px-2" style={{ color: site.sinr < 10 ? '#EE0000' : site.sinr < 15 ? '#FFB800' : '#00FF88' }}>{site.sinr}</td>
                      <td className="py-2 px-2" style={{ color: site.rsrp < -100 ? '#EE0000' : site.rsrp < -85 ? '#FFB800' : '#00FF88' }}>{site.rsrp}</td>
                      <td className="py-2 px-2 text-[#9B59FF]">{site.activeUEs}</td>
                      <td className="py-2 px-2" style={{ color: site.voLTEMOS > 4 ? '#00FF88' : site.voLTEMOS > 3.5 ? '#FFB800' : '#EE0000' }}>{site.voLTEMOS}</td>
                      <td className="py-2 px-2" style={{ color: site.handoverSuccess > 96 ? '#00FF88' : site.handoverSuccess > 93 ? '#FFB800' : '#EE0000' }}>{site.handoverSuccess}%</td>
                      <td className="py-2 px-2" style={{ color: site.uptime > 99 ? '#00FF88' : site.uptime > 97 ? '#FFB800' : '#EE0000' }}>{site.uptime}%</td>
                      <td className="py-2 px-2" style={{ color: site.faultProbability > 60 ? '#EE0000' : site.faultProbability > 35 ? '#FFB800' : '#4A5568' }}>{site.faultProbability}%</td>
                      <td className="py-2 px-2">
                        <span style={{ color: site.alarmCount > 3 ? '#EE0000' : site.alarmCount > 0 ? '#FFB800' : '#4A5568' }}>
                          {site.alarmCount > 0 ? `⚠ ${site.alarmCount}` : '—'}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-[#4A5568]">{site.vendor}</td>
                      <td className="py-2 px-2 text-[#9B59FF]">{site.technology}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Selected row detail */}
          {selected && tab === 'table' && (
            <div className="p-4 border-t border-[#1E2936]">
              <SiteDetail site={selected} onClose={() => setSelected(null)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
