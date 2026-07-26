import React, { useState } from 'react';
import { Layers, Cpu, Radio, ShieldCheck, Server, HardDrive, Activity, Globe } from 'lucide-react';
import { motion } from 'motion/react';

interface ClusterNode3D {
  id: string;
  name: string;
  role: string;
  region: string;
  provider: 'k3s-edge' | 'gcp' | 'aws';
  cpuUsagePct: number;
  memoryUsagePct: number;
  status: 'healthy' | 'warning' | 'critical';
  x: number;
  y: number;
  z: number;
  ip: string;
}

const NODES_DATA: ClusterNode3D[] = [
  { id: 'node-master', name: 'sweetsixty6', role: 'Control-Plane Master', region: 'edge-local', provider: 'k3s-edge', cpuUsagePct: 24, memoryUsagePct: 42, status: 'healthy', x: 50, y: 35, z: 0, ip: '100.92.249.20' },
  { id: 'node-rpi', name: 'raspberrypi-5723f461', role: 'ARM64 Worker (rpi)', region: 'edge-onprem', provider: 'k3s-edge', cpuUsagePct: 35, memoryUsagePct: 48, status: 'healthy', x: 22, y: 65, z: -20, ip: '100.84.107.117' },
  { id: 'node-rpj', name: 'raspberrypi-20b640d0', role: 'ARM64 Worker (rpj)', region: 'edge-onprem', provider: 'k3s-edge', cpuUsagePct: 78, memoryUsagePct: 84, status: 'warning', x: 78, y: 22, z: 40, ip: '100.82.171.38' },
  { id: 'node-rpk', name: 'raspberrypi-7319e279', role: 'ARM64 Worker (rpk)', region: 'edge-onprem', provider: 'k3s-edge', cpuUsagePct: 18, memoryUsagePct: 32, status: 'healthy', x: 28, y: 28, z: 10, ip: '100.83.19.12' },
  { id: 'node-gcp', name: 'gcp-us-central1-pool', role: 'Cloud Run / Spanner Pool', region: 'us-central1', provider: 'gcp', cpuUsagePct: 15, memoryUsagePct: 30, status: 'healthy', x: 82, y: 72, z: 60, ip: '34.122.90.11' },
  { id: 'node-aws', name: 'aws-eu-west-1-vault', role: 'Multi-Cloud Backup Vault', region: 'eu-west-1', provider: 'aws', cpuUsagePct: 22, memoryUsagePct: 38, status: 'healthy', x: 52, y: 82, z: -10, ip: '52.210.14.88' },
];

export const Spatial3DTopology: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<ClusterNode3D>(NODES_DATA[0]);
  const [cameraAngle, setCameraAngle] = useState<'orbit' | 'top' | 'front'>('orbit');

  const getPerspectiveStyle = () => {
    switch (cameraAngle) {
      case 'top':
        return 'rotateX(20deg) rotateY(0deg) scale(0.95)';
      case 'front':
        return 'rotateX(55deg) rotateY(0deg) scale(1.05)';
      case 'orbit':
      default:
        return 'rotateX(45deg) rotateY(-15deg) scale(1)';
    }
  };

  return (
    <div className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl glass-effect space-y-4 relative overflow-hidden">
      {/* Header Bar */}
      <div className="flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Layers size={20} />
          </div>
          <div>
            <h3 className="text-md font-bold tracking-tight text-text-primary">
              Spatial 3D Multi-Cluster Edge Topology Visualizer
            </h3>
            <p className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">
              Isometric Mesh &amp; Volumetric Particle Telemetry Connections
            </p>
          </div>
        </div>

        {/* Camera Perspective Controls */}
        <div className="flex items-center gap-2 font-mono text-xs">
          {(['orbit', 'top', 'front'] as const).map((angle) => (
            <button
              key={angle}
              onClick={() => setCameraAngle(angle)}
              className={`px-3 py-1.5 rounded-lg border uppercase tracking-wider transition-all cursor-pointer ${
                cameraAngle === angle
                  ? 'bg-accent text-bg-primary border-accent font-bold shadow-md'
                  : 'bg-bg-tertiary border-border-color text-text-secondary hover:text-text-primary'
              }`}
            >
              {angle} View
            </button>
          ))}
        </div>
      </div>

      {/* Isometric 3D Mesh Visual Box */}
      <div className="w-full h-96 bg-slate-950/90 border border-slate-800 rounded-xl relative overflow-hidden flex items-center justify-center perspective-[1200px]">
        {/* Background Grid Mesh */}
        <div 
          style={{ transform: getPerspectiveStyle() }}
          className="absolute inset-0 transition-transform duration-500 ease-out flex items-center justify-center pointer-events-none"
        >
          <div className="w-[140%] h-[140%] bg-[linear-gradient(to_right,#1e293b25_1px,transparent_1px),linear-gradient(to_bottom,#1e293b25_1px,transparent_1px)] bg-[size:36px_36px] rounded-full border border-slate-800/40 opacity-70" />
        </div>

        {/* SVG Inter-Node Connection Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <linearGradient id="gradient-link" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Master to Workers connections */}
          <line x1="50%" y1="35%" x2="22%" y2="65%" stroke="url(#gradient-link)" strokeWidth="2" strokeDasharray="5 5" className="animate-pulse" />
          <line x1="50%" y1="35%" x2="78%" y2="22%" stroke="url(#gradient-link)" strokeWidth="2" strokeDasharray="5 5" />
          <line x1="50%" y1="35%" x2="28%" y2="28%" stroke="#10b981" strokeWidth="2" opacity="0.7" />
          <line x1="50%" y1="35%" x2="82%" y2="72%" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="82%" y1="72%" x2="52%" y2="82%" stroke="#a855f7" strokeWidth="1.5" opacity="0.5" />
        </svg>

        {/* Interactive Cluster Nodes */}
        {NODES_DATA.map((node) => {
          const isSelected = selectedNode.id === node.id;
          return (
            <motion.div
              key={node.id}
              onClick={() => setSelectedNode(node)}
              whileHover={{ scale: 1.12 }}
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center group transition-all duration-300 ${
                isSelected ? 'z-30' : 'z-10'
              }`}
            >
              {/* Outer Pulse Ring */}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 backdrop-blur-md transition-all ${
                node.status === 'warning'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.5)] animate-pulse'
                  : isSelected
                  ? 'bg-accent/30 border-accent text-accent shadow-[0_0_20px_rgba(99,102,241,0.6)]'
                  : 'bg-emerald-500/20 border-emerald-500/60 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:border-emerald-400'
              }`}>
                {node.provider === 'gcp' ? (
                  <Globe size={20} />
                ) : node.provider === 'aws' ? (
                  <Server size={20} />
                ) : (
                  <Cpu size={20} />
                )}
              </div>

              {/* Node Label Badge */}
              <div className={`mt-2 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-tight border shadow-xl flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                isSelected
                  ? 'bg-accent text-white border-accent'
                  : 'bg-slate-900/90 text-slate-200 border-slate-700 group-hover:border-slate-500'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${node.status === 'warning' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                {node.name}
              </div>
            </motion.div>
          );
        })}

        {/* Selected Node Spatial Telemetry HUD Box */}
        {selectedNode && (
          <div className="absolute bottom-4 right-4 bg-slate-900/95 border border-slate-700/80 p-4 rounded-xl font-mono text-xs space-y-2 shadow-2xl backdrop-blur-xl max-w-sm z-40">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Radio size={14} className="text-accent animate-pulse" />
                <span className="font-bold text-text-primary text-sm">{selectedNode.name}</span>
              </div>
              <span className="text-[9px] uppercase px-2 py-0.5 rounded font-bold bg-accent/20 text-accent border border-accent/30">
                {selectedNode.provider}
              </span>
            </div>

            <div className="text-[11px] text-slate-300 space-y-1.5 pt-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Role:</span>
                <span className="font-bold text-text-primary">{selectedNode.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tailscale IP:</span>
                <span className="font-mono text-sky-400 font-bold">{selectedNode.ip}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">CPU Compute:</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${selectedNode.cpuUsagePct}%` }} />
                  </div>
                  <span className="font-bold text-emerald-400">{selectedNode.cpuUsagePct}%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Memory Pool:</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${selectedNode.memoryUsagePct > 75 ? 'bg-amber-400' : 'bg-sky-400'}`} style={{ width: `${selectedNode.memoryUsagePct}%` }} />
                  </div>
                  <span className={`font-bold ${selectedNode.memoryUsagePct > 75 ? 'text-amber-400' : 'text-sky-400'}`}>{selectedNode.memoryUsagePct}%</span>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Zero-Copy IPC SLA:</span>
                <span className="text-purple-400 font-bold">14 µs (io_uring UDS)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Sandbox Isolation:</span>
                <span className="text-emerald-400 font-bold">gVisor runsc + eBPF</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
