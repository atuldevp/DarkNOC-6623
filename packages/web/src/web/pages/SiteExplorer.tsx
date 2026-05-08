import { useState, useMemo } from 'react';
import { ranSites, type RANSite } from '../data/ranSites';
import { SiteDetailSheet } from '../components/SiteDetailSheet';

const statusColor: Record<string, string> = {
  critical: '#EE0000', warning: '#FFB800', healthy: '#00FF88', degraded: '#00D4FF',
};

type SortKey = keyof RANSite;
type SortDir = 'asc' | 'desc';

const CITIES = [...new Set(ranSites.map(s => s.city))].sort();
const VENDORS = [...new Set(ranSites.map(s => s.vendor))].sort();
const TECHS = [...new Set(ranSites.map(s => s.technology))].sort();
const STATUSES = ['critical', 'warning', 'degraded', 'healthy'];

export function SiteExplorer() {
  const [selected, setSelected] = useState<RANSite | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [vendorFilter, setVendorFilter] = useState('');
  const [techFilter, setTechFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('status');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const filtered = useMemo(() => {
    let sites = [...ranSites];
    if (search) {
      const q = search.toLowerCase();
      sites = sites.filter(s => s.id.toLowerCase().includes(q) || s.name.toLowerCase().includes(q) || s.city.toLowerCase().includes(q));
    }
    if (statusFilter) sites = sites.filter(s => s.status === statusFilter);
    if (cityFilter) sites = sites.filter(s => s.city === cityFilter);
    if (vendorFilter) sites = sites.filter(s => s.vendor === vendorFilter);
    if (techFilter) sites = sites.filter(s => s.technology === techFilter);

    sites.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return sites;
  }, [search, statusFilter, cityFilter, vendorFilter, techFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  const summary = useMemo(() => ({
    critical: filtered.filter(s => s.status === 'critical').length,
    warning: filtered.filter(s => s.status === 'warning').length,
    healthy: filtered.filter(s => s.status === 'healthy').length,
    degraded: filtered.filter(s => s.status === 'degraded').length,
  }), [filtered]);

  const TH = ({ k, label }: { k: SortKey; label: string }) => (
    <th
      className="text-left py-2 px-2 text-[9px] font-mono text-[#4A5568] uppercase tracking-wider cursor-pointer hover:text-[#8B9BB4] transition-colors select-none whitespace-nowrap"
      onClick={() => toggleSort(k)}
    >
      {label} {sortKey === k ? (sortDir === 'asc' ? '↑' : '↓') : <span className="opacity-20">↕</span>}
    </th>
  );

  return (
    <div className="space-y-4">
      <SiteDetailSheet site={selected} onClose={() => setSelected(null)} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-xl text-white">Site Explorer</h2>
          <p className="text-xs font-mono text-[#4A5568]">All 100 RAN sites · Click any row for full KPIs, alarms, RCA &amp; AI chat</p>
        </div>
        <div className="flex items-center gap-3">
          {(['critical', 'warning', 'degraded', 'healthy'] as const).map(s => (
            <div key={s} className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor[s] }} />
              <span className="text-[10px] font-mono" style={{ color: statusColor[s] }}>{summary[s]}</span>
            </div>
          ))}
          <span className="text-[10px] font-mono text-[#4A5568] ml-2">showing {filtered.length}/100</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search site ID, name, city..."
          className="px-3 py-1.5 rounded text-xs font-mono outline-none w-56"
          style={{ background: '#0D1117', border: '1px solid #1E2936', color: '#F0F4F8' }}
        />
        {[
          { label: 'Status', val: statusFilter, set: setStatusFilter, opts: STATUSES },
          { label: 'City', val: cityFilter, set: setCityFilter, opts: CITIES },
          { label: 'Vendor', val: vendorFilter, set: setVendorFilter, opts: VENDORS },
          { label: 'Technology', val: techFilter, set: setTechFilter, opts: TECHS },
        ].map(f => (
          <select
            key={f.label}
            value={f.val}
            onChange={e => f.set(e.target.value)}
            className="px-2 py-1.5 rounded text-xs font-mono outline-none"
            style={{ background: '#0D1117', border: '1px solid #1E2936', color: f.val ? '#F0F4F8' : '#4A5568' }}
          >
            <option value="">All {f.label}s</option>
            {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ))}
        {(search || statusFilter || cityFilter || vendorFilter || techFilter) && (
          <button
            onClick={() => { setSearch(''); setStatusFilter(''); setCityFilter(''); setVendorFilter(''); setTechFilter(''); }}
            className="px-3 py-1.5 rounded text-xs font-mono text-[#EE0000] border border-[rgba(238,0,0,0.3)] hover:bg-[rgba(238,0,0,0.1)] transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-lg overflow-hidden" style={{ background: '#0D1117', border: '1px solid #1E2936' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead style={{ background: '#141A22', borderBottom: '1px solid #1E2936' }}>
              <tr>
                <TH k="id" label="Site ID" />
                <TH k="city" label="City" />
                <TH k="status" label="Status" />
                <TH k="prb" label="PRB %" />
                <TH k="throughput" label="Throughput" />
                <TH k="latency" label="Latency" />
                <TH k="activeUEs" label="Active UEs" />
                <TH k="alarmCount" label="Alarms" />
                <TH k="faultProbability" label="Fault Prob" />
                <TH k="uptime" label="Uptime" />
                <TH k="vendor" label="Vendor" />
                <TH k="technology" label="Technology" />
                <TH k="type" label="Type" />
                <TH k="frequency" label="Freq" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(site => {
                const sc = statusColor[site.status] || '#8B9BB4';
                return (
                  <tr
                    key={site.id}
                    className="border-b border-[#0D1117] cursor-pointer transition-all duration-100 group"
                    style={{ borderLeft: `2px solid transparent` }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)';
                      (e.currentTarget as HTMLElement).style.borderLeftColor = sc;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.background = '';
                      (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent';
                    }}
                    onClick={() => setSelected(site)}
                  >
                    <td className="py-2 px-2 text-[#00D4FF] font-bold">{site.id}</td>
                    <td className="py-2 px-2 text-[#8B9BB4]">{site.city}</td>
                    <td className="py-2 px-2">
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase" style={{ background: `${sc}18`, color: sc, border: `1px solid ${sc}30` }}>
                        {site.status}
                      </span>
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-12 bg-[#1E2936] rounded-full h-1.5">
                          <div className="h-1.5 rounded-full" style={{ width: `${site.prb}%`, background: site.prb > 85 ? '#EE0000' : site.prb > 70 ? '#FFB800' : '#00FF88' }} />
                        </div>
                        <span style={{ color: site.prb > 85 ? '#EE0000' : site.prb > 70 ? '#FFB800' : '#F0F4F8' }}>{site.prb}%</span>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-[#00D4FF]">{site.throughput} Mbps</td>
                    <td className="py-2 px-2" style={{ color: site.latency > 50 ? '#EE0000' : '#8B9BB4' }}>{site.latency}ms</td>
                    <td className="py-2 px-2 text-[#9B59FF]">{site.activeUEs.toLocaleString()}</td>
                    <td className="py-2 px-2">
                      <span className="font-bold" style={{ color: site.alarmCount > 5 ? '#EE0000' : site.alarmCount > 2 ? '#FFB800' : '#8B9BB4' }}>
                        {site.alarmCount}
                      </span>
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-10 bg-[#1E2936] rounded-full h-1">
                          <div className="h-1 rounded-full" style={{ width: `${site.faultProbability}%`, background: site.faultProbability > 70 ? '#EE0000' : '#FFB800' }} />
                        </div>
                        <span style={{ color: site.faultProbability > 70 ? '#EE0000' : site.faultProbability > 40 ? '#FFB800' : '#8B9BB4' }}>{site.faultProbability}%</span>
                      </div>
                    </td>
                    <td className="py-2 px-2" style={{ color: site.uptime < 99 ? '#FFB800' : '#00FF88' }}>{site.uptime}%</td>
                    <td className="py-2 px-2 text-[#8B9BB4]">{site.vendor}</td>
                    <td className="py-2 px-2 text-[#8B9BB4]">{site.technology}</td>
                    <td className="py-2 px-2 text-[#4A5568] capitalize">{site.type.replace('_', ' ')}</td>
                    <td className="py-2 px-2 text-[#4A5568]">{site.frequency}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-[#4A5568] font-mono text-xs">No sites match current filters</div>
        )}
      </div>

      {/* Footer hint */}
      <div className="text-center text-[10px] font-mono text-[#2D3F55]">
        Click any row to open full site detail, alarms, KPI history, and AI RCA chat
      </div>
    </div>
  );
}
