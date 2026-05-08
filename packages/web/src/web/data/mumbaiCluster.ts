// 100 synthetic RAN sites — Mumbai cluster
// Realistic district-based positioning

export type SiteStatus = 'healthy' | 'warning' | 'critical' | 'degraded';
export type SiteType = 'macro' | 'micro' | 'small_cell' | 'rooftop' | 'indoor';

export interface MumbaiSite {
  id: string;
  name: string;
  district: string;
  zone: 'North' | 'Central' | 'South' | 'Harbour' | 'Western' | 'Eastern';
  lat: number;
  lng: number;
  type: SiteType;
  status: SiteStatus;
  prb: number;
  rsu: number;
  throughput: number;
  latency: number;
  sinr: number;
  rsrp: number;
  activeUEs: number;
  voLTEMOS: number;
  handoverSuccess: number;
  alarmCount: number;
  faultProbability: number;
  predictedFault: boolean;
  vendor: string;
  frequency: string;
  technology: string;
  uptime: number;
  txPower: number;
  cellHeight: number;
  azimuth: number;
  tilt: number;
  lastIncident: string;
  sector: string;
}

const districts: Array<{ name: string; zone: MumbaiSite['zone']; lat: number; lng: number }> = [
  { name: 'Andheri', zone: 'Western', lat: 19.119, lng: 72.847 },
  { name: 'Bandra', zone: 'Western', lat: 19.054, lng: 72.836 },
  { name: 'Borivali', zone: 'Western', lat: 19.228, lng: 72.856 },
  { name: 'Dadar', zone: 'Central', lat: 19.018, lng: 72.843 },
  { name: 'Dharavi', zone: 'Central', lat: 19.037, lng: 72.851 },
  { name: 'Fort', zone: 'South', lat: 18.934, lng: 72.835 },
  { name: 'Goregaon', zone: 'Western', lat: 19.163, lng: 72.846 },
  { name: 'Juhu', zone: 'Western', lat: 19.100, lng: 72.826 },
  { name: 'Kurla', zone: 'Eastern', lat: 19.071, lng: 72.879 },
  { name: 'Lower Parel', zone: 'Central', lat: 18.999, lng: 72.829 },
  { name: 'Malad', zone: 'Western', lat: 19.187, lng: 72.848 },
  { name: 'Matunga', zone: 'Central', lat: 19.027, lng: 72.859 },
  { name: 'Mulund', zone: 'Eastern', lat: 19.175, lng: 72.957 },
  { name: 'Nariman Point', zone: 'South', lat: 18.924, lng: 72.822 },
  { name: 'Powai', zone: 'Eastern', lat: 19.116, lng: 72.904 },
  { name: 'Santacruz', zone: 'Western', lat: 19.082, lng: 72.836 },
  { name: 'Sion', zone: 'Central', lat: 19.040, lng: 72.862 },
  { name: 'Thane', zone: 'Eastern', lat: 19.218, lng: 72.978 },
  { name: 'Vikhroli', zone: 'Eastern', lat: 19.107, lng: 72.923 },
  { name: 'Worli', zone: 'South', lat: 18.994, lng: 72.818 },
];

const vendors = ['Ericsson', 'Nokia', 'Huawei', 'ZTE', 'Samsung'];
const frequencies = ['700 MHz', '900 MHz', '1800 MHz', '2100 MHz', '2300 MHz', '3500 MHz', '26 GHz'];
const technologies = ['4G LTE', '5G NR', '4G+5G NSA', '5G SA', '4G LTE-A'];
const types: SiteType[] = ['macro', 'micro', 'small_cell', 'rooftop', 'indoor'];

function seeded(seed: number, min = 0, max = 1): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  const r = x - Math.floor(x);
  return min + r * (max - min);
}

function getStatus(seed: number): SiteStatus {
  const r = seeded(seed);
  if (r < 0.08) return 'critical';
  if (r < 0.20) return 'warning';
  if (r < 0.32) return 'degraded';
  return 'healthy';
}

export const mumbaiSites: MumbaiSite[] = Array.from({ length: 100 }, (_, i) => {
  const distIdx = i % districts.length;
  const dist = districts[distIdx];
  const seed = i * 173 + 97;
  const status = getStatus(seed + 7);
  const faultProb = status === 'critical' ? Math.round(65 + seeded(seed + 1) * 30)
    : status === 'warning' ? Math.round(35 + seeded(seed + 1) * 30)
    : status === 'degraded' ? Math.round(15 + seeded(seed + 1) * 25)
    : Math.round(seeded(seed + 1) * 18);

  const prb = status === 'critical' ? Math.round(85 + seeded(seed + 3) * 14)
    : Math.round(30 + seeded(seed + 3) * 60);
  const latency = status === 'critical' ? Math.round(65 + seeded(seed + 4) * 90)
    : Math.round(5 + seeded(seed + 4) * 28);
  const throughput = status === 'critical' ? Math.round(80 + seeded(seed + 5) * 220)
    : Math.round(250 + seeded(seed + 5) * 650);

  const sectors = ['Alpha', 'Beta', 'Gamma', 'Omni'];
  const typeIdx = i % 5;

  return {
    id: `MUM-${String(i + 1).padStart(3, '0')}`,
    name: `${dist.name}-${types[typeIdx].toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
    district: dist.name,
    zone: dist.zone,
    lat: dist.lat + (seeded(seed + 8) - 0.5) * 0.04,
    lng: dist.lng + (seeded(seed + 9) - 0.5) * 0.04,
    type: types[typeIdx],
    status,
    prb,
    rsu: Math.round(prb * 0.92 + seeded(seed + 11) * 8),
    throughput,
    latency,
    sinr: Math.round(status === 'critical' ? 3 + seeded(seed + 6) * 8 : 12 + seeded(seed + 6) * 18),
    rsrp: Math.round(status === 'critical' ? -110 + seeded(seed + 7) * 10 : -90 + seeded(seed + 7) * 20),
    activeUEs: Math.round(40 + seeded(seed + 10) * 960),
    voLTEMOS: Math.round((status === 'critical' ? 2.5 + seeded(seed + 12) * 0.8 : 3.8 + seeded(seed + 12) * 1.1) * 10) / 10,
    handoverSuccess: Math.round(status === 'critical' ? 88 + seeded(seed + 13) * 6 : 95 + seeded(seed + 13) * 4.5),
    alarmCount: status === 'critical' ? Math.round(4 + seeded(seed + 14) * 14) : status === 'warning' ? Math.round(1 + seeded(seed + 14) * 4) : 0,
    faultProbability: faultProb,
    predictedFault: faultProb > 45,
    vendor: vendors[i % vendors.length],
    frequency: frequencies[i % frequencies.length],
    technology: technologies[i % technologies.length],
    uptime: Math.round(status === 'critical' ? 91 + seeded(seed + 15) * 4 : 97 + seeded(seed + 15) * 2.8),
    txPower: Math.round(20 + seeded(seed + 16) * 23),
    cellHeight: Math.round(types[typeIdx] === 'macro' ? 25 + seeded(seed + 17) * 35 : 8 + seeded(seed + 17) * 18),
    azimuth: Math.round(seeded(seed + 18) * 359),
    tilt: Math.round(2 + seeded(seed + 19) * 12),
    lastIncident: status !== 'healthy' ? `${Math.round(1 + seeded(seed + 20) * 47)}h ago` : `${Math.round(3 + seeded(seed + 20) * 18)}d ago`,
    sector: sectors[i % 4],
  };
});

export const mumbaiStats = {
  total: 100,
  healthy: mumbaiSites.filter(s => s.status === 'healthy').length,
  warning: mumbaiSites.filter(s => s.status === 'warning').length,
  critical: mumbaiSites.filter(s => s.status === 'critical').length,
  degraded: mumbaiSites.filter(s => s.status === 'degraded').length,
  avgPRB: Math.round(mumbaiSites.reduce((a, b) => a + b.prb, 0) / 100),
  avgThroughput: Math.round(mumbaiSites.reduce((a, b) => a + b.throughput, 0) / 100),
  avgLatency: Math.round(mumbaiSites.reduce((a, b) => a + b.latency, 0) / 100),
  avgUptime: Math.round(mumbaiSites.reduce((a, b) => a + b.uptime, 0) / 100 * 10) / 10,
  totalUEs: mumbaiSites.reduce((a, b) => a + b.activeUEs, 0),
  totalAlarms: mumbaiSites.reduce((a, b) => a + b.alarmCount, 0),
  predictedFaults: mumbaiSites.filter(s => s.predictedFault).length,
};
