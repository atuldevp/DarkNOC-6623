// Synthetic RAN Site Data - 100 sites across India

export type SiteStatus = 'healthy' | 'warning' | 'critical' | 'degraded';
export type SiteType = 'macro' | 'micro' | 'small_cell' | 'rooftop';

export interface RANSite {
  id: string;
  name: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  type: SiteType;
  status: SiteStatus;
  rsu: number; // Radio Signal Utilization %
  prb: number; // Physical Resource Block utilization %
  throughput: number; // Mbps
  latency: number; // ms
  activeUEs: number;
  alarmCount: number;
  lastIncident: string;
  predictedFault: boolean;
  faultProbability: number; // 0-100
  vendor: string;
  frequency: string;
  technology: string;
  uptime: number; // %
}

const cities: Array<{ name: string; state: string; lat: number; lng: number }> = [
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.877 },
  { name: 'Delhi', state: 'Delhi', lat: 28.613, lng: 77.209 },
  { name: 'Bangalore', state: 'Karnataka', lat: 12.972, lng: 77.594 },
  { name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.487 },
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.083, lng: 80.270 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.573, lng: 88.364 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.520, lng: 73.857 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.023, lng: 72.572 },
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.912, lng: 75.788 },
  { name: 'Lucknow', state: 'UP', lat: 26.847, lng: 80.947 },
  { name: 'Surat', state: 'Gujarat', lat: 21.170, lng: 72.831 },
  { name: 'Kanpur', state: 'UP', lat: 26.465, lng: 80.350 },
  { name: 'Nagpur', state: 'Maharashtra', lat: 21.146, lng: 79.089 },
  { name: 'Indore', state: 'MP', lat: 22.719, lng: 75.857 },
  { name: 'Thane', state: 'Maharashtra', lat: 19.218, lng: 72.978 },
  { name: 'Bhopal', state: 'MP', lat: 23.259, lng: 77.413 },
  { name: 'Visakhapatnam', state: 'AP', lat: 17.687, lng: 83.218 },
  { name: 'Patna', state: 'Bihar', lat: 25.594, lng: 85.137 },
  { name: 'Vadodara', state: 'Gujarat', lat: 22.307, lng: 73.181 },
  { name: 'Ghaziabad', state: 'UP', lat: 28.668, lng: 77.444 },
];

const vendors = ['Ericsson', 'Nokia', 'Huawei', 'ZTE', 'Samsung'];
const frequencies = ['700 MHz', '1800 MHz', '2100 MHz', '2300 MHz', '3500 MHz'];
const technologies = ['4G LTE', '5G NR', '4G+5G NSA', '5G SA'];
const types: SiteType[] = ['macro', 'micro', 'small_cell', 'rooftop'];

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getStatus(seed: number): SiteStatus {
  const r = seededRandom(seed);
  if (r < 0.08) return 'critical';
  if (r < 0.20) return 'warning';
  if (r < 0.32) return 'degraded';
  return 'healthy';
}

export const ranSites: RANSite[] = Array.from({ length: 100 }, (_, i) => {
  const cityIndex = i % cities.length;
  const city = cities[cityIndex];
  const seed = i * 137 + 42;
  const status = getStatus(seed);
  const faultProb = status === 'critical' ? 70 + seededRandom(seed + 1) * 30
    : status === 'warning' ? 40 + seededRandom(seed + 1) * 30
    : status === 'degraded' ? 20 + seededRandom(seed + 1) * 20
    : seededRandom(seed + 1) * 15;

  return {
    id: `RAN-${String(i + 1).padStart(3, '0')}`,
    name: `${city.name}-${types[i % 4].toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
    city: city.name,
    state: city.state,
    lat: city.lat + (seededRandom(seed + 2) - 0.5) * 0.5,
    lng: city.lng + (seededRandom(seed + 3) - 0.5) * 0.5,
    type: types[i % 4],
    status,
    rsu: Math.round(status === 'critical' ? 85 + seededRandom(seed + 4) * 15
      : 40 + seededRandom(seed + 4) * 50),
    prb: Math.round(status === 'critical' ? 90 + seededRandom(seed + 5) * 10
      : 35 + seededRandom(seed + 5) * 55),
    throughput: Math.round(status === 'critical' ? 50 + seededRandom(seed + 6) * 200
      : 300 + seededRandom(seed + 6) * 700),
    latency: Math.round(status === 'critical' ? 80 + seededRandom(seed + 7) * 120
      : 5 + seededRandom(seed + 7) * 30),
    activeUEs: Math.round(50 + seededRandom(seed + 8) * 950),
    alarmCount: status === 'critical' ? Math.round(5 + seededRandom(seed + 9) * 15)
      : status === 'warning' ? Math.round(1 + seededRandom(seed + 9) * 5)
      : 0,
    lastIncident: status !== 'healthy'
      ? `${Math.round(1 + seededRandom(seed + 10) * 48)}h ago`
      : `${Math.round(5 + seededRandom(seed + 10) * 20)}d ago`,
    predictedFault: faultProb > 50,
    faultProbability: Math.round(faultProb),
    vendor: vendors[i % vendors.length],
    frequency: frequencies[i % frequencies.length],
    technology: technologies[i % technologies.length],
    uptime: Math.round(status === 'critical' ? 88 + seededRandom(seed + 11) * 5
      : 96 + seededRandom(seed + 11) * 4),
  };
});

export const siteStats = {
  total: 100,
  healthy: ranSites.filter(s => s.status === 'healthy').length,
  warning: ranSites.filter(s => s.status === 'warning').length,
  critical: ranSites.filter(s => s.status === 'critical').length,
  degraded: ranSites.filter(s => s.status === 'degraded').length,
  predictedFaults: ranSites.filter(s => s.predictedFault).length,
  avgUptime: Math.round(ranSites.reduce((a, b) => a + b.uptime, 0) / 100 * 10) / 10,
  avgThroughput: Math.round(ranSites.reduce((a, b) => a + b.throughput, 0) / 100),
  totalAlarms: ranSites.reduce((a, b) => a + b.alarmCount, 0),
};
