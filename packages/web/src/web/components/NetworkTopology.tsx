import { useEffect, useRef, useState } from 'react';
import { ranSites } from '../data/ranSites';

const statusColors: Record<string, string> = {
  healthy: '#00FF88',
  warning: '#FFB800',
  critical: '#EE0000',
  degraded: '#00D4FF',
};

interface Node {
  id: string;
  x: number;
  y: number;
  status: string;
  name: string;
  city: string;
  type: string;
  faultProbability: number;
}

interface Edge {
  source: string;
  target: string;
}

function buildTopology(width: number, height: number) {
  const cities: Record<string, { x: number; y: number }> = {
    Mumbai: { x: 0.15, y: 0.55 },
    Delhi: { x: 0.35, y: 0.2 },
    Bangalore: { x: 0.28, y: 0.75 },
    Hyderabad: { x: 0.32, y: 0.62 },
    Chennai: { x: 0.38, y: 0.78 },
    Kolkata: { x: 0.62, y: 0.35 },
    Pune: { x: 0.18, y: 0.6 },
    Ahmedabad: { x: 0.12, y: 0.42 },
    Jaipur: { x: 0.25, y: 0.3 },
    Lucknow: { x: 0.45, y: 0.28 },
    Surat: { x: 0.13, y: 0.5 },
    Kanpur: { x: 0.44, y: 0.32 },
    Nagpur: { x: 0.35, y: 0.52 },
    Indore: { x: 0.25, y: 0.45 },
    Thane: { x: 0.16, y: 0.56 },
    Bhopal: { x: 0.3, y: 0.43 },
    Visakhapatnam: { x: 0.5, y: 0.62 },
    Patna: { x: 0.55, y: 0.3 },
    Vadodara: { x: 0.14, y: 0.47 },
    Ghaziabad: { x: 0.37, y: 0.22 },
  };

  const nodes: Node[] = ranSites.map((site, i) => {
    const cityPos = cities[site.city] || { x: 0.5, y: 0.5 };
    const angle = (i % 5) * (Math.PI * 2 / 5);
    const radius = 0.04 + (Math.floor(i / 5) % 2) * 0.02;
    const scatter = 0.025;
    const seed = i * 137;
    const rx = Math.sin(seed) * scatter;
    const ry = Math.cos(seed * 2) * scatter;

    return {
      id: site.id,
      x: (cityPos.x + Math.cos(angle) * radius + rx) * width,
      y: (cityPos.y + Math.sin(angle) * radius + ry) * height,
      status: site.status,
      name: site.name,
      city: site.city,
      type: site.type,
      faultProbability: site.faultProbability,
    };
  });

  // Build edges: connect nearby nodes
  const edges: Edge[] = [];
  const cityGroups: Record<string, string[]> = {};
  ranSites.forEach(site => {
    if (!cityGroups[site.city]) cityGroups[site.city] = [];
    cityGroups[site.city].push(site.id);
  });

  // Intra-city connections
  Object.values(cityGroups).forEach(group => {
    for (let i = 0; i < group.length - 1; i++) {
      edges.push({ source: group[i], target: group[i + 1] });
      if (i % 3 === 0 && i + 2 < group.length) {
        edges.push({ source: group[i], target: group[i + 2] });
      }
    }
  });

  // Inter-city backbone
  const backbone = ['RAN-001', 'RAN-021', 'RAN-041', 'RAN-061', 'RAN-081'];
  for (let i = 0; i < backbone.length; i++) {
    edges.push({ source: backbone[i], target: backbone[(i + 1) % backbone.length] });
  }

  return { nodes, edges };
}

export function NetworkTopology({ height = 420 }: { height?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<Node | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const animRef = useRef<number>(0);
  const tickRef = useRef(0);
  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Edge[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.offsetWidth;
    canvas.width = width;
    canvas.height = height;

    const { nodes, edges } = buildTopology(width, height);
    nodesRef.current = nodes;
    edgesRef.current = edges;

    const ctx = canvas.getContext('2d')!;
    const nodeMap: Record<string, Node> = {};
    nodes.forEach(n => nodeMap[n.id] = n);

    function draw() {
      tickRef.current++;
      ctx.clearRect(0, 0, width, height);

      // Background
      ctx.fillStyle = '#080B0F';
      ctx.fillRect(0, 0, width, height);

      // Draw edges
      edges.forEach(edge => {
        const s = nodeMap[edge.source];
        const t = nodeMap[edge.target];
        if (!s || !t) return;

        const sColor = statusColors[s.status];
        const tColor = statusColors[t.status];

        const grad = ctx.createLinearGradient(s.x, s.y, t.x, t.y);
        grad.addColorStop(0, sColor + '30');
        grad.addColorStop(0.5, '#1E2936' + '60');
        grad.addColorStop(1, tColor + '30');

        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.8;
        ctx.setLineDash([]);
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();

        // Animated data packet
        const progress = ((tickRef.current * 0.01 + parseInt(edge.source.split('-')[1]) * 0.1) % 1);
        const px = s.x + (t.x - s.x) * progress;
        const py = s.y + (t.y - s.y) * progress;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = sColor + 'BB';
        ctx.fill();
      });

      // Draw nodes
      nodes.forEach(node => {
        const color = statusColors[node.status];
        const radius = node.type === 'macro' ? 6 : node.type === 'micro' ? 4 : 3;
        const isCritical = node.status === 'critical';
        const isPredicted = node.faultProbability > 60;

        // Pulse ring for critical
        if (isCritical) {
          const pulse = (Math.sin(tickRef.current * 0.05) + 1) / 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 6 + pulse * 6, 0, Math.PI * 2);
          ctx.strokeStyle = color + '40';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Prediction ring
        if (isPredicted && node.status !== 'critical') {
          const pulse = (Math.sin(tickRef.current * 0.03 + parseInt(node.id.split('-')[1])) + 1) / 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 4 + pulse * 4, 0, Math.PI * 2);
          ctx.strokeStyle = '#FFB800' + '50';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Glow
        const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius * 3);
        glow.addColorStop(0, color + '60');
        glow.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        // Node dot
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Inner dot
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [height]);

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    setMousePos({ x: e.clientX, y: e.clientY });

    const found = nodesRef.current.find(n => {
      const dx = n.x - mx;
      const dy = n.y - my;
      return Math.sqrt(dx * dx + dy * dy) < 12;
    });
    setHovered(found || null);
  }

  return (
    <div className="relative w-full rounded-lg overflow-hidden" style={{ border: '1px solid #1E2936', background: '#080B0F' }}>
      {/* Legend */}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10 bg-[rgba(8,11,15,0.8)] p-2 rounded border border-[#1E2936]">
        {Object.entries(statusColors).map(([status, color]) => (
          <div key={status} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
            <span className="text-[10px] font-mono capitalize" style={{ color: '#8B9BB4' }}>{status}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 mt-1 pt-1 border-t border-[#1E2936]">
          <div className="w-2 h-2 rounded-full border border-dashed border-[#FFB800]" />
          <span className="text-[10px] font-mono text-[#FFB800]">AI Predicted</span>
        </div>
      </div>

      {/* Title */}
      <div className="absolute top-3 left-3 z-10">
        <span className="text-[10px] font-mono text-[#4A5568] uppercase tracking-widest">RAN NETWORK TOPOLOGY — 100 SITES</span>
      </div>

      <canvas
        ref={canvasRef}
        style={{ width: '100%', height }}
        className="block cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(null)}
      />

      {/* Tooltip */}
      {hovered && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: mousePos.x + 14,
            top: mousePos.y - 10,
          }}
        >
          <div className="glass-card p-3 text-xs font-mono min-w-[180px]" style={{ background: '#141A22', border: `1px solid ${statusColors[hovered.status]}40` }}>
            <div className="font-bold text-white mb-1">{hovered.id}</div>
            <div className="text-[#8B9BB4] mb-1">{hovered.name}</div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: statusColors[hovered.status] }} />
              <span className="capitalize" style={{ color: statusColors[hovered.status] }}>{hovered.status.toUpperCase()}</span>
            </div>
            <div className="text-[#4A5568] capitalize">{hovered.type.replace('_', ' ')}</div>
            {hovered.faultProbability > 30 && (
              <div className="mt-1.5 text-[#FFB800]">⚡ Fault prob: {hovered.faultProbability}%</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
