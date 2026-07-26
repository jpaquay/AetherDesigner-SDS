import React, { useState, useEffect, useMemo } from 'react';
import { SubstrateActor, AXEvent, AXControllerStatus } from '@/src/types';
import { Cpu, HardDrive, Shield, Zap, Clock, Pause, RefreshCw, Activity, Server, Box, Search, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { AgentTimelineScrubber } from '@/src/components/AgentTimelineScrubber';
import { Spatial3DTopology } from '@/src/components/Spatial3DTopology';
import { AutonomousAnomalyHUD } from '@/src/components/AutonomousAnomalyHUD';

interface SwarmTelemetryEvent {
  agentId: string;
  targetPod: string;
  cpuSavingsPct: number;
  memoryDiffMb: number;
  ebpfStatus: string;
  timestamp: string;
}

export function Substrate() {
  const [actors, setActors] = useState<SubstrateActor[]>([]);
  const [controllerStatus, setControllerStatus] = useState<AXControllerStatus | null>(null);
  const [events, setEvents] = useState<AXEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<SwarmTelemetryEvent[]>([]);

  useEffect(() => {
    fetch('/api/substrate/actors')
      .then(res => res.json())
      .then(setActors);
    fetch('/api/ax/status')
      .then(res => res.json())
      .then(setControllerStatus);
    fetch('/api/ax/events')
      .then(res => res.json())
      .then(setEvents);

    // Simulated reactive telemetry feed fallback for development/demo
    const interval = setInterval(() => {
      const mockEvent: SwarmTelemetryEvent = {
        agentId: `opt-edge-${Math.floor(Math.random() * 100)}`,
        targetPod: `k3s-pod-${Math.floor(Math.random() * 50)}`,
        cpuSavingsPct: Math.floor(Math.random() * 25) + 5,
        memoryDiffMb: Math.floor(Math.random() * 128) + 16,
        ebpfStatus: 'TRACE_ACTIVE',
        timestamp: new Date().toLocaleTimeString(),
      };
      setTelemetry((prev) => [mockEvent, ...prev.slice(0, 9)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const filteredActors = useMemo(() => {
    return actors.filter(actor => {
      const q = searchQuery.toLowerCase();
      return actor.name.toLowerCase().includes(q) ||
             actor.status.toLowerCase().includes(q) ||
             actor.runtime.toLowerCase().includes(q) ||
             actor.nodeAffinity.toLowerCase().includes(q) ||
             (actor.beadId && actor.beadId.toLowerCase().includes(q));
    });
  }, [actors, searchQuery]);

  const handleTeleport = async (actorId: string) => {
    setActionLoading(actorId);
    try {
      await fetch(`/api/substrate/actors/${actorId}/teleport`, { method: 'POST' });
      const res = await fetch('/api/substrate/actors');
      setActors(await res.json());
    } catch (err) {
      console.error('Teleport failed:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleHibernate = async (actorId: string) => {
    setActionLoading(actorId);
    try {
      await fetch(`/api/substrate/actors/${actorId}/hibernate`, { method: 'POST' });
      const res = await fetch('/api/substrate/actors');
      setActors(await res.json());
    } catch (err) {
      console.error('Hibernate failed:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusColor = (status: SubstrateActor['status']) => {
    switch (status) {
      case 'active': return 'bg-emerald-500';
      case 'suspended': return 'bg-amber-500';
      case 'hibernated': return 'bg-blue-400';
      case 'terminated': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusBadgeClasses = (status: SubstrateActor['status']) => {
    switch (status) {
      case 'active': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'suspended': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'hibernated': return 'bg-blue-400/10 text-blue-400 border-blue-400/20';
      case 'terminated': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getEventColor = (type: AXEvent['type']) => {
    if (type.includes('Completed') || type.includes('Restored') || type.includes('Resumed')) return 'text-emerald-500';
    if (type.includes('Started') || type.includes('Created')) return 'text-blue-400';
    if (type.includes('Failed')) return 'text-red-500';
    return 'text-text-secondary';
  };

  const getEventDotColor = (type: AXEvent['type']) => {
    if (type.includes('Completed') || type.includes('Restored') || type.includes('Resumed')) return 'bg-emerald-500';
    if (type.includes('Started') || type.includes('Created')) return 'bg-blue-400';
    if (type.includes('Failed')) return 'bg-red-500';
    return 'bg-accent';
  };

  const formatTimeAgo = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const formatEventType = (type: string) => {
    return type.replace(/_/g, ' ');
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 min-h-20 md:h-20 bg-bg-secondary/95 backdrop-blur-sm border-b border-border-color px-8 flex flex-col md:flex-row justify-between items-start md:items-center py-4 md:py-0 gap-4 md:gap-0 transition-colors duration-300 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded flex items-center justify-center">
            <Cpu size={20} className="text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-text-primary">AETHER AGENT SUBSTRATE</h2>
            <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold">
              Pure-Edge Swarm Orchestrator & A2UI Canvas
            </p>
          </div>
        </div>

        {/* Search Input and Status Badge */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
            <input
              type="text"
              placeholder="Search actors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-bg-tertiary text-text-primary placeholder:text-text-secondary border border-border-color rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-accent w-full md:w-64 transition-all"
            />
          </div>
          <div className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-4 py-2 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase flex items-center gap-2">
            <ShieldCheck size={14} />
            EDGE MESH: TAILSCALE ACTIVE
          </div>
        </div>
      </div>

      <div className="p-8 max-w-7xl w-full mx-auto space-y-6 flex-1">
        {/* Multi-Agent Interactive Replay Timeline Scrubber */}
        <AgentTimelineScrubber />

        {/* Spatial 3D Multi-Cluster Edge Topology Visualizer */}
        <Spatial3DTopology />

        {/* Autonomous Self-Healing eBPF Anomaly HUD */}
        <AutonomousAnomalyHUD />

        {/* Pure Edge Telemetry Live Feed */}
        {telemetry.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-text-secondary mb-3 flex items-center gap-2">
              <Zap size={14} className="text-amber-400" /> Pure Edge Autonomous Swarm Telemetry Stream
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {telemetry.slice(0, 4).map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-950/70 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-accent font-bold">{item.agentId}</span>
                    <span className="text-slate-500">→</span>
                    <span className="text-emerald-400">{item.targetPod}</span>
                  </div>
                  <div className="flex gap-3 font-mono text-[11px]">
                    <span className="text-emerald-400">CPU +{item.cpuSavingsPct}%</span>
                    <span className="text-cyan-400 font-bold">{item.memoryDiffMb} MB</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic A2UI Reactive Component Mesh in Substrate */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl glass-effect space-y-4 font-mono">
          <div className="flex justify-between items-center border-b border-border-color pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg border border-accent/30 bg-accent/10 text-accent">
                <Box size={18} />
              </div>
              <div>
                <h3 className="text-md font-bold text-text-primary uppercase">Substrate A2UI Dynamic VDOM Mesh</h3>
                <p className="text-[10px] text-text-secondary uppercase tracking-widest">
                  RFC 6902 Incremental Dynamic Patches &amp; FlatBuffer Byte Decodes
                </p>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold uppercase">
              Dynamic Stream Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
              <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                <span>Node: root-telemetry</span>
                <span className="text-accent">GAUGE</span>
              </div>
              <div className="text-sm font-bold text-text-primary">Substrate Actor Cluster Telemetry</div>
              <div className="text-[11px] text-emerald-400">Status: HEALTHY • Mode: gRPC-Web/SSE</div>
            </div>

            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
              <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                <span>Node: actor-inspector</span>
                <span className="text-accent">INSPECTOR</span>
              </div>
              <div className="text-sm font-bold text-text-primary">gVisor runsc Execution Sandbox</div>
              <div className="text-[11px] text-sky-400">Isolation: gVisor • Pool: 128MB zswap</div>
            </div>

            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
              <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                <span>Node: ebpf-seccomp-ring</span>
                <span className="text-accent">PROBE</span>
              </div>
              <div className="text-sm font-bold text-text-primary">eBPF Kernel Enforcer Sentinel</div>
              <div className="text-[11px] text-purple-400">SLA: 14µs Zero-Copy UDS</div>
            </div>
          </div>
        </div>

        {/* AX Controller Status Card */}
        {controllerStatus && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-sm glass-effect interactive-lift"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-lg border border-accent/30 bg-accent/5 text-accent">
                <Activity size={22} />
              </div>
              <div>
                <h3 className="text-lg font-serif italic text-text-primary">AX Controller</h3>
                <p className="text-[10px] font-mono uppercase tracking-widest text-text-secondary">Event-Driven Orchestrator</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold">Controller ID</span>
                <p className="text-sm font-mono text-text-primary truncate">{controllerStatus.id}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold">Leader</span>
                <p className="text-sm font-bold">
                  {controllerStatus.isLeader ? (
                    <span className="text-emerald-500 flex items-center gap-1.5"><Zap size={14} /> Yes</span>
                  ) : (
                    <span className="text-text-secondary">Follower</span>
                  )}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold">Node</span>
                <p className="text-sm font-mono text-text-primary flex items-center gap-1.5"><Server size={14} className="text-text-secondary" /> {controllerStatus.nodeId}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold">Lease Expires</span>
                <p className="text-sm font-mono text-text-primary flex items-center gap-1.5"><Clock size={14} className="text-text-secondary" /> {new Date(controllerStatus.leaseExpiresAt).toLocaleTimeString()}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold">Event Log</span>
                <p className="text-sm font-mono text-text-primary flex items-center gap-1.5"><HardDrive size={14} className="text-text-secondary" /> {controllerStatus.eventLogSize.toLocaleString()} entries</p>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold">Active Actors</span>
                <p className="text-sm font-mono text-accent font-bold flex items-center gap-1.5"><Box size={14} /> {controllerStatus.activeActors}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Actor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredActors.map((actor, index) => (
            <motion.div
              key={actor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="bg-card-bg border border-card-border rounded-xl p-6 shadow-sm relative overflow-hidden interactive-lift glass-effect group"
            >
              {/* Status & Runtime Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-lg border border-accent/30 bg-accent/5 text-accent">
                  <Box size={24} />
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 border rounded flex items-center gap-1.5 ${getStatusBadgeClasses(actor.status)}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${getStatusColor(actor.status)} ${actor.status === 'active' ? 'animate-pulse' : ''}`} />
                    {actor.status}
                  </span>
                </div>
              </div>

              {/* Actor Name & Runtime */}
              <h3 className="font-bold text-lg mb-1 text-text-primary group-hover:text-accent transition-colors">{actor.name}</h3>
              <p className="text-xs text-text-secondary font-mono mb-4 flex items-center gap-1.5">
                <Shield size={12} className="opacity-60" />
                {actor.runtime}
              </p>

              {/* Resource Usage */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-bg-tertiary rounded-lg p-2.5 border border-border-color/50">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold mb-1 flex items-center gap-1">
                    <Cpu size={10} /> CPU
                  </div>
                  <p className="text-sm font-mono font-bold text-text-primary">{actor.cpuMillicores}m</p>
                </div>
                <div className="bg-bg-tertiary rounded-lg p-2.5 border border-border-color/50">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-text-secondary font-bold mb-1 flex items-center gap-1">
                    <HardDrive size={10} /> Memory
                  </div>
                  <p className="text-sm font-mono font-bold text-text-primary">{actor.memoryMb}MB</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border-color">
                <button
                  onClick={() => handleTeleport(actor.id)}
                  disabled={actionLoading === actor.id || actor.status === 'terminated'}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-bold font-mono uppercase tracking-wider rounded-lg border border-accent/30 bg-accent/5 text-accent hover:bg-accent/15 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {actionLoading === actor.id ? <RefreshCw size={12} className="animate-spin" /> : <Zap size={12} />}
                  Teleport
                </button>
                <button
                  onClick={() => handleHibernate(actor.id)}
                  disabled={actionLoading === actor.id || actor.status === 'terminated' || actor.status === 'hibernated'}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-bold font-mono uppercase tracking-wider rounded-lg border border-blue-400/30 bg-blue-400/5 text-blue-400 hover:bg-blue-400/15 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Pause size={12} />
                  Hibernate
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
