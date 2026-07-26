import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { Layers, Server, Activity, Thermometer, MemoryStick, Wifi, AlertTriangle, RefreshCw, Cpu, Shield, Box, Terminal } from 'lucide-react';
import { motion } from 'motion/react';
import { TowerNode } from '@/src/types';
import { StatusBadge } from '../components/StatusBadge';

// ─── Helpers for Node Monitor ───────────────────────────────────────────────

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  if (d > 0) return `${d}d ${h}h`;
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function parseLoadFirst(load: string): string {
  return load.split(' ')[0] ?? load;
}

function getTempColor(temp: string): string {
  const t = parseFloat(temp);
  if (isNaN(t)) return 'text-text-secondary';
  if (t >= 75) return 'text-red-500';
  if (t >= 70) return 'text-amber-400';
  return 'text-emerald-500';
}

function memPercent(used: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((used / total) * 100);
}

function isControlPlane(name: string): boolean {
  return name.toLowerCase().includes('sixty') || name.toLowerCase().includes('sweet');
}

const TowerNodeCard = memo(({ node, index }: { node: TowerNode; index: number }) => {
  const isOnline = node.status === 'online';
  const memPct = isOnline ? memPercent(node.mem_used, node.mem_total) : 0;
  const diskPct = isOnline ? memPercent(node.disk_used, node.disk_total) : 0;
  const isThrottled = isOnline && node.throttled !== '0x0' && node.throttled !== '';
  const tempColor = isOnline ? getTempColor(node.temp) : 'text-text-secondary';
  const isCP = isControlPlane(node.name);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={[
        'bg-card-bg rounded-xl p-4 border-2 transition-all relative overflow-hidden glass-effect interactive-lift',
        isOnline ? 'border-emerald-500/40' : 'border-red-500/50',
      ].join(' ')}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Server size={14} className={isOnline ? 'text-emerald-500' : 'text-red-500'} />
            <span className="text-sm font-bold text-text-primary font-mono">{node.name}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={[
              'text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border font-mono',
              isCP
                ? 'bg-accent/10 text-accent border-accent/30'
                : 'bg-bg-tertiary text-text-secondary border-border-color',
            ].join(' ')}>
              {isCP ? 'control-plane' : 'worker'}
            </span>
            {isThrottled && (
              <span className="flex items-center gap-0.5 text-[9px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1 py-0.5 rounded">
                <AlertTriangle size={9} />
                THROTTLED
              </span>
            )}
          </div>
        </div>
        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5 ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1 text-text-secondary font-mono">
            <Thermometer size={11} /> Temp
          </span>
          <span className={`font-mono font-bold ${tempColor}`}>
            {isOnline && node.temp !== '' ? `${node.temp}°C` : 'N/A'}
          </span>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="flex items-center gap-1 text-text-secondary font-mono">
              <MemoryStick size={11} /> RAM
            </span>
            <span className="font-mono text-text-primary">
              {isOnline ? `${node.mem_used}M / ${node.mem_total}M` : 'N/A'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                memPct > 85 ? 'bg-red-500' : memPct > 70 ? 'bg-amber-400' : 'bg-emerald-500'
              }`}
              style={{ width: `${memPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="flex items-center gap-1 text-text-secondary font-mono">
              <Activity size={11} /> Disk
            </span>
            <span className="font-mono text-text-primary">
              {isOnline ? `${node.disk_used}G / ${node.disk_total}G` : 'N/A'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                diskPct > 85 ? 'bg-red-500' : diskPct > 70 ? 'bg-amber-400' : 'bg-accent/70'
              }`}
              style={{ width: `${diskPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono text-text-secondary">
            Load: <span className="text-text-primary font-bold">{isOnline ? parseLoadFirst(node.load) : 'N/A'}</span>
          </span>
          <span className="flex items-center gap-1 font-mono">
            <span className={`w-1.5 h-1.5 rounded-full ${isOnline && node.k3s_status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <span className={isOnline && node.k3s_status === 'active' ? 'text-emerald-500' : 'text-red-500'}>
              k3s
            </span>
          </span>
        </div>

        <div className="flex items-center justify-between text-[10px] text-text-secondary font-mono pt-1 border-t border-border-color/40">
          <span className="flex items-center gap-1">
            <Wifi size={10} />
            {isOnline ? (node.connected_ip || '—') : 'Offline'}
          </span>
          <span>{isOnline ? `up ${formatUptime(node.uptime)}` : 'Offline'}</span>
        </div>
      </div>
    </motion.div>
  );
});
TowerNodeCard.displayName = 'TowerNodeCard';

// ─── Platform Overview Page ──────────────────────────────────────────────────

export function Platform() {
  const [nodes, setNodes] = useState<TowerNode[]>([]);
  const [towerLoading, setTowerLoading] = useState(true);
  const [towerError, setTowerError] = useState<string | null>(null);
  const [towerLastUpdated, setTowerLastUpdated] = useState<Date | null>(null);

  const fetchTower = useCallback(async () => {
    setTowerError(null);
    try {
      const resp = await fetch('/api/tower/status');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json() as TowerNode[];
      setNodes(Array.isArray(data) ? data : []);
      setTowerLastUpdated(new Date());
    } catch (err: any) {
      setTowerError(err.message ?? 'Control Tower unreachable');
    } finally {
      setTowerLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTower();
    const interval = setInterval(fetchTower, 30000);
    return () => clearInterval(interval);
  }, [fetchTower]);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col">
      {/* Title Header */}
      <div className="sticky top-0 z-10 h-20 bg-bg-secondary/95 backdrop-blur-sm border-b border-border-color px-8 flex justify-between items-center transition-colors duration-300 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded flex items-center justify-center">
            <Layers size={22} className="text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-text-primary">PLATFORM ARCHITECTURE &amp; CLUSTER OVERVIEW</h2>
            <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold">
              System Blueprint &middot; Real-Time Hardware Cluster Node Telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {towerLastUpdated && (
            <span className="text-[10px] font-mono text-text-secondary">
              Updated: {towerLastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={() => { setTowerLoading(true); fetchTower(); }}
            className="flex items-center gap-2 px-3 py-1.5 bg-bg-tertiary border border-border-color hover:border-accent rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <RefreshCw size={13} className={towerLoading ? 'animate-spin' : ''} />
            Refresh Telemetry
          </button>
        </div>
      </div>

      <div className="p-8 max-w-7xl w-full mx-auto space-y-8 flex-1">

        {/* SECTION 1: Hardware Cluster Node Telemetry Monitor */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl glass-effect space-y-4">
          <div className="flex justify-between items-center border-b border-border-color pb-3">
            <div className="flex items-center gap-2">
              <Server size={18} className="text-accent" />
              <h3 className="text-md font-bold font-mono text-text-primary uppercase tracking-wider">
                Cluster Hardware Telemetry Monitor
              </h3>
            </div>
            {nodes.length > 0 && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                {nodes.filter(n => n.status === 'online').length}/{nodes.length} ONLINE
              </span>
            )}
          </div>

          {towerLoading && nodes.length === 0 ? (
            <div className="p-12 text-center text-text-secondary font-mono text-sm">
              <RefreshCw size={18} className="animate-spin text-accent inline-block mr-2" /> Connecting to Control Tower...
            </div>
          ) : towerError ? (
            <div className="p-8 border border-amber-500/30 bg-amber-500/5 rounded-xl text-center space-y-2">
              <AlertTriangle size={24} className="text-amber-400 mx-auto" />
              <p className="text-xs font-mono text-text-secondary">{towerError}</p>
              <button onClick={() => { setTowerLoading(true); fetchTower(); }} className="text-xs text-accent font-mono font-bold hover:underline cursor-pointer">
                Retry Connection
              </button>
            </div>
          ) : nodes.length === 0 ? (
            <div className="p-12 text-center text-text-secondary font-mono text-sm">No hardware cluster nodes reported.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
              {nodes.map((node, i) => (
                <TowerNodeCard key={node.id} node={node} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: Architecture Blueprint (From architecture.html styled with Aether visual tokens) */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl glass-effect space-y-6">
          <div className="flex justify-between items-center border-b border-border-color pb-3">
            <div className="flex items-center gap-2">
              <Cpu size={18} className="text-accent" />
              <h3 className="text-md font-bold font-mono text-text-primary uppercase tracking-wider">
                Aether System Architecture Blueprint
              </h3>
            </div>
            <span className="text-[10px] font-mono text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20 font-bold">
              4-Layer Distributed Mesh Blueprint
            </span>
          </div>

          {/* Visual Architecture SVG Diagram */}
          <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 overflow-x-auto shadow-2xl">
            <svg viewBox="0 0 1000 750" className="w-full min-w-[900px] h-auto">
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#FFF205" />
                </marker>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#161f30" strokeWidth="0.75" />
                </pattern>
              </defs>

              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Layer 1: Visual Cockpit */}
              <rect x="50" y="40" width="900" height="120" rx="12" fill="rgba(255, 242, 5, 0.03)" stroke="#FFF205" strokeWidth="1.5" strokeDasharray="8,4" />
              <text x="62" y="60" fill="#FFF205" fontSize="10" fontWeight="700" letterSpacing="1" fontFamily="monospace">LAYER 1: VISUAL AGENTIC COCKPIT (BACKSTAGE)</text>

              <rect x="100" y="75" width="200" height="60" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#FFF205" strokeWidth="2" />
              <text x="200" y="100" fill="#FFF205" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Backstage UI</text>
              <text x="200" y="118" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">React + MCP Client</text>

              <rect x="400" y="75" width="200" height="60" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#FFF205" strokeWidth="2" />
              <text x="500" y="100" fill="#FFF205" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Agent Dashboard</text>
              <text x="500" y="118" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">Session History &amp; Telemetry</text>

              {/* Layer 2: Execution Control Plane */}
              <rect x="50" y="180" width="900" height="180" rx="12" fill="rgba(255, 225, 53, 0.02)" stroke="#FFE135" strokeWidth="1.5" strokeDasharray="8,4" />
              <text x="62" y="200" fill="#FFE135" fontSize="10" fontWeight="700" letterSpacing="1" fontFamily="monospace">LAYER 2: DISTRIBUTED CONTROL PLANE (GOOGLE AX)</text>

              <rect x="100" y="220" width="220" height="80" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#FFE135" strokeWidth="2" />
              <text x="210" y="245" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">AX Single-Writer Controller</text>
              <text x="210" y="268" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">&bull; Lease Manager (etcd)</text>
              <text x="210" y="282" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">&bull; State Recovery Engine</text>

              <rect x="400" y="220" width="200" height="80" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#FFE135" strokeWidth="2" />
              <text x="500" y="245" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Durable Event Log</text>
              <text x="500" y="268" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">Append-only Transaction Log</text>
              <text x="500" y="282" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">KRM State Sync</text>

              <rect x="680" y="220" width="200" height="80" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#FFE135" strokeWidth="2" />
              <text x="780" y="245" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">AX MCP Server</text>
              <text x="780" y="268" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">SSE / WebSockets Stream</text>
              <text x="780" y="282" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">Tool Exposure API</text>

              {/* Layer 3: Sandbox Substrate */}
              <rect x="50" y="380" width="900" height="220" rx="12" fill="rgba(255, 253, 208, 0.01)" stroke="#FFFDD0" strokeWidth="1.5" strokeDasharray="8,4" />
              <text x="62" y="400" fill="#FFFDD0" fontSize="10" fontWeight="700" letterSpacing="1" fontFamily="monospace">LAYER 3: HIGH-DENSITY SANDBOX SUBSTRATE (AGENT SUBSTRATE)</text>

              <rect x="100" y="430" width="220" height="100" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#FFFDD0" strokeWidth="2" />
              <text x="210" y="455" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Substrate Scheduler</text>
              <text x="210" y="478" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">&bull; Warm Worker Pod Pool</text>
              <text x="210" y="492" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">&bull; Local FS Snapshotting</text>
              <text x="210" y="510" fill="#FFF205" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily="monospace">Instant Session Teleport</text>

              <rect x="380" y="420" width="520" height="140" rx="8" fill="rgba(15, 23, 42, 0.4)" stroke="#FFFDD0" strokeWidth="1" strokeDasharray="4,4" />
              <text x="388" y="435" fill="#FFFDD0" fontSize="8" fontWeight="700" fontFamily="monospace">gVisor (runsc) Runtime Boundary</text>

              <rect x="420" y="445" width="150" height="80" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="495" y="470" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Polecat Actor 1</text>
              <text x="495" y="490" fill="#cbd5e1" fontSize="9" textAnchor="middle" fontFamily="monospace">Execution Sandbox</text>
              <text x="495" y="505" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">Ephemeral Layer</text>

              <rect x="620" y="445" width="150" height="80" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="695" y="470" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Polecat Actor 2</text>
              <text x="695" y="490" fill="#cbd5e1" fontSize="9" textAnchor="middle" fontFamily="monospace">Execution Sandbox</text>
              <text x="695" y="505" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">Ephemeral Layer</text>

              {/* Layer 4: Infrastructure Control Plane */}
              <rect x="50" y="620" width="900" height="110" rx="12" fill="rgba(255, 255, 255, 0.01)" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="8,4" />
              <text x="62" y="640" fill="#cbd5e1" fontSize="10" fontWeight="700" letterSpacing="1" fontFamily="monospace">LAYER 4: INFRASTRUCTURE CONTROL PLANE (CROSSPLANE &amp; K8S)</text>

              <rect x="350" y="650" width="300" height="60" rx="8" fill="rgba(15, 23, 42, 0.95)" stroke="#cbd5e1" strokeWidth="2" />
              <text x="500" y="672" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Unified Declarative API (KRM)</text>
              <text x="500" y="690" fill="#cbd5e1" fontSize="9" textAnchor="middle" fontFamily="monospace">XAgentWorkspace Compositions -&gt; GCP / AWS / Azure</text>
            </svg>
          </div>

          {/* Cards block */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-bg-tertiary/40 border border-border-color rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                <h4 className="font-bold text-text-primary text-xs font-mono">L1: Visual Cockpit</h4>
              </div>
              <ul className="text-xs text-text-secondary leading-relaxed font-sans space-y-1">
                <li>&bull; Backstage React plugins with real-time SSE streaming</li>
                <li>&bull; Visual feedback of actor trajectories &amp; cluster states</li>
                <li>&bull; Fully decoupled from K3s API server load</li>
              </ul>
            </div>

            <div className="p-4 bg-bg-tertiary/40 border border-border-color rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                <h4 className="font-bold text-text-primary text-xs font-mono">L2: Google AX Durability</h4>
              </div>
              <ul className="text-xs text-text-secondary leading-relaxed font-sans space-y-1">
                <li>&bull; Single-Writer controller with active etcd lease locks</li>
                <li>&bull; Append-only transaction logging for zero-loss state</li>
                <li>&bull; Automated task recovery if an edge node drops</li>
              </ul>
            </div>

            <div className="p-4 bg-bg-tertiary/40 border border-border-color rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <h4 className="font-bold text-text-primary text-xs font-mono">L3: Isolated Substrate</h4>
              </div>
              <ul className="text-xs text-text-secondary leading-relaxed font-sans space-y-1">
                <li>&bull; gVisor (runsc) user-space kernel system-call filtering</li>
                <li>&bull; Instant Session Teleport (&lt;150ms) with CRIU memory snapshots</li>
                <li>&bull; Ephemeral Polecat actor multiplexing inside warm pools</li>
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
