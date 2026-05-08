import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';

const navItems = [
  { path: '/', icon: '⬡', label: 'Main Dashboard', short: 'DASH' },
  { path: '/fault-prediction', icon: '⚡', label: 'Fault Prediction', short: 'FAULT' },
  { path: '/incident-management', icon: '🔧', label: 'Incident Mgmt', short: 'INC' },
  { path: '/traffic-optimization', icon: '📡', label: 'Traffic & Capacity', short: 'TRAF' },
  { path: '/customer-experience', icon: '👤', label: 'Customer Experience', short: 'CX' },
  { path: '/rca-remediation', icon: '🤖', label: 'AI/GenAI RCA', short: 'RCA' },
  { path: '/architecture', icon: '🏗', label: 'Architecture', short: 'ARCH' },
  { path: '/outcomes', icon: '📊', label: 'Measurable Outcomes', short: 'ROI' },
  { path: '/city-cluster', icon: '🗺', label: 'City Cluster', short: 'CITY' },
  { path: '/sites', icon: '📋', label: 'Site Explorer', short: 'SITES' },
  { path: '/data-integration', icon: '⚙', label: 'Data & OSS/BSS', short: 'DATA' },
  { path: '/data-model', icon: '⊕', label: 'Data Model', short: 'MODEL' },
  { path: '/demo-guide', icon: '🎯', label: 'Demo Guide', short: 'DEMO' },
];

function StatusTicker() {
  const alerts = [
    'CRITICAL: RAN-008 Mumbai-MACRO-008 — PRB Utilization 98%',
    'PREDICTED: RAN-023 Delhi-MICRO-023 — Fault probability 87% in next 2h',
    'AUTO-RESOLVED: INC-4421 Bangalore-SMALL_CELL — Handover drop rate normalized',
    'CAPACITY: Chennai cluster approaching 90% — AI recommending load redistribution',
    'AI INSIGHT: 14 sites showing pre-failure thermal signatures — preventive action recommended',
    'RESTORED: RAN-045 Hyderabad-MACRO-045 — Service restored after 23min automated remediation',
  ];
  return (
    <div className="overflow-hidden h-6 flex items-center">
      <span className="text-xs font-mono text-[#FFB800] mr-3 shrink-0 font-bold">◈ LIVE</span>
      <div className="overflow-hidden flex-1">
        <div style={{ animation: 'ticker 40s linear infinite', whiteSpace: 'nowrap', display: 'inline-block' }}>
          {alerts.concat(alerts).map((a, i) => (
            <span key={i} className="text-xs font-mono text-[#8B9BB4] mr-12">
              <span className="text-[#EE0000] mr-1">◆</span>{a}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="font-mono text-xs text-[#8B9BB4]">
      {time.toUTCString().slice(0, 25)} UTC
    </span>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [criticalCount] = useState(8);

  return (
    <div className="flex h-screen bg-[#080B0F] overflow-hidden">
      {/* Sidebar */}
      <aside
        className="flex flex-col shrink-0 transition-all duration-300 border-r border-[#1E2936]"
        style={{ width: collapsed ? 64 : 240, background: '#0D1117' }}
      >
        {/* Logo */}
        <div className="flex items-center px-3 py-4 border-b border-[#1E2936] gap-3 min-h-[64px]">
          {!collapsed && (
            <>
              {/* Red Hat Logo SVG */}
              <svg width="32" height="32" viewBox="0 0 100 100" fill="none">
                <ellipse cx="50" cy="72" rx="38" ry="16" fill="#EE0000"/>
                <ellipse cx="50" cy="72" rx="38" ry="16" fill="url(#shadow)" opacity="0.4"/>
                <path d="M 20 55 Q 22 35 50 30 Q 78 35 80 55 Q 78 70 50 70 Q 22 70 20 55Z" fill="#EE0000"/>
                <path d="M 34 55 Q 35 45 50 43 Q 58 43 62 48 L 66 48 Q 62 38 50 36 Q 36 36 30 48 L 34 48 Z" fill="#1A1A1A"/>
                <defs>
                  <linearGradient id="shadow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="transparent"/>
                    <stop offset="100%" stopColor="#000"/>
                  </linearGradient>
                </defs>
              </svg>
              <div>
                <div className="font-display font-bold text-sm text-white leading-tight">AI NOC</div>
                <div className="text-[10px] text-[#8B9BB4] font-mono">by Red Hat AI</div>
              </div>
            </>
          )}
          {collapsed && (
            <svg width="28" height="28" viewBox="0 0 100 100" fill="none">
              <ellipse cx="50" cy="72" rx="38" ry="16" fill="#EE0000"/>
              <path d="M 20 55 Q 22 35 50 30 Q 78 35 80 55 Q 78 70 50 70 Q 22 70 20 55Z" fill="#EE0000"/>
              <path d="M 34 55 Q 35 45 50 43 Q 58 43 62 48 L 66 48 Q 62 38 50 36 Q 36 36 30 48 L 34 48 Z" fill="#1A1A1A"/>
            </svg>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {navItems.map((item) => {
            const active = location === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 mx-2 mb-1 rounded cursor-pointer transition-all duration-200 group
                    ${active
                      ? 'bg-[rgba(238,0,0,0.15)] border border-[rgba(238,0,0,0.3)]'
                      : 'hover:bg-[rgba(255,255,255,0.04)] border border-transparent'
                    }`}
                >
                  <span className={`text-base shrink-0 ${active ? 'text-[#EE0000]' : 'text-[#4A5568] group-hover:text-[#8B9BB4]'}`}>
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className={`text-xs font-mono font-medium truncate transition-colors
                      ${active ? 'text-[#EE0000]' : 'text-[#8B9BB4] group-hover:text-[#F0F4F8]'}`}>
                      {item.label}
                    </span>
                  )}
                  {active && !collapsed && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#EE0000] shrink-0" style={{ boxShadow: '0 0 6px #EE0000' }} />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-[#1E2936]">
          {!collapsed && (
            <div className="mb-2 px-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-[#4A5568]">ACTIVE ALARMS</span>
                <span className="text-xs font-mono text-[#EE0000] font-bold">{criticalCount}</span>
              </div>
              <div className="w-full bg-[#1E2936] rounded-full h-1">
                <div className="h-1 rounded-full bg-[#EE0000]" style={{ width: `${criticalCount * 5}%`, boxShadow: '0 0 6px #EE0000' }} />
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 py-1.5 rounded text-[#4A5568] hover:text-[#8B9BB4] hover:bg-[rgba(255,255,255,0.04)] transition-colors text-xs font-mono"
          >
            {collapsed ? '▶' : '◀'}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center px-6 gap-4 border-b border-[#1E2936] shrink-0" style={{ background: '#0D1117' }}>
          <div className="flex items-center gap-2 flex-1">
            <span className="font-display font-bold text-lg text-white">
              {navItems.find(n => n.path === location)?.label || 'Dashboard'}
            </span>
            <span className="text-[#1E2936]">|</span>
            <span className="text-xs font-mono text-[#4A5568]">AI-DRIVEN TELCO NOC v2.0</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Live indicator */}
            <div className="flex items-center gap-2">
              <div className="relative w-2 h-2">
                <div className="w-2 h-2 rounded-full bg-[#00FF88]" style={{ boxShadow: '0 0 8px #00FF88' }} />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-[#00FF88] animate-ping opacity-50" />
              </div>
              <span className="text-[10px] font-mono text-[#00FF88]">LIVE</span>
            </div>
            <LiveClock />
            {/* Critical badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded border bg-status-critical">
              <span className="text-xs font-mono font-bold text-[#EE0000]">⚠ {criticalCount} CRITICAL</span>
            </div>
            {/* AI Status */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#9B59FF]/30 bg-[rgba(155,89,255,0.1)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#9B59FF] animate-pulse" />
              <span className="text-[10px] font-mono text-[#9B59FF]">AI ENGINE ACTIVE</span>
            </div>
          </div>
        </header>

        {/* Ticker */}
        <div className="h-8 px-6 flex items-center border-b border-[#1E2936] shrink-0" style={{ background: 'rgba(238,0,0,0.03)' }}>
          <StatusTicker />
        </div>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 grid-bg">
          {children}
        </main>
      </div>
    </div>
  );
}
