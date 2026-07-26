import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { InfraResource, TowerNode } from '@/src/types';
import {
  Cloud, Server, Database, Shield, Activity, Layers, Search,
  Cpu, HardDrive, RefreshCw, Key, Plus, Trash2, Edit3, Play,
  Terminal, ShieldAlert, Wifi, Thermometer, MemoryStick, Clock,
  ArrowRight, CheckCircle, XCircle, Info, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Infrastructure() {
  const [activeTab, setActiveTab] = useState<'nodes' | 'crossplane'>('crossplane');
  
  // Crossplane resources
  const [resources, setResources] = useState<InfraResource[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [streamedEvents, setStreamedEvents] = useState<{ time: string; event: string; type: string }[]>([]);

  // Control Tower physical nodes
  const [nodes, setNodes] = useState<any[]>([]);
  const [telemetry, setTelemetry] = useState<Record<string, TowerNode>>({});
  const [loadingNodes, setLoadingNodes] = useState(true);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Modals state
  const [selectedNode, setSelectedNode] = useState<any | null>(null);
  const [isNodeModalOpen, setIsNodeModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [nodeForm, setNodeForm] = useState({
    id: '',
    name: '',
    ip: '',
    local_ip: '',
    user: 'jerome',
    role: 'worker',
    ssh_port: 22
  });

  // Action status/modals
  const [isRunCommandOpen, setIsRunCommandOpen] = useState(false);
  const [commandText, setCommandText] = useState('');
  const [commandRunning, setCommandRunning] = useState(false);
  const [commandResult, setCommandResult] = useState<{ success?: boolean; stdout?: string; stderr?: string } | null>(null);

  const [isSshAuthOpen, setIsSshAuthOpen] = useState(false);
  const [sshPassword, setSshPassword] = useState('');
  const [sshAuthRunning, setSshAuthRunning] = useState(false);
  const [sshAuthResult, setSshAuthResult] = useState<{ success?: boolean; message?: string } | null>(null);

  const [sshPublicKey, setSshPublicKey] = useState<string | null>(null);
  const [isSshKeyOpen, setIsSshKeyOpen] = useState(false);

  const [rotatingKeys, setRotatingKeys] = useState(false);
  const [rotationLogs, setRotationLogs] = useState<string | null>(null);
  const [isRotationOpen, setIsRotationOpen] = useState(false);

  // Telemetry details helper
  const memPercent = (used: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((used / total) * 100);
  };

  const getTempColor = (temp: string) => {
    const t = parseFloat(temp);
    if (isNaN(t)) return 'text-text-secondary';
    if (t >= 75) return 'text-red-500 font-bold';
    if (t >= 65) return 'text-amber-400 font-bold';
    return 'text-emerald-500';
  };

  const decodeThrottled = (hexStr: string) => {
    if (!hexStr || hexStr === '0x0' || hexStr === '') return null;
    try {
      const code = parseInt(hexStr, 16);
      const items = [];
      if (code & 0x1) items.push('Under-voltage limit active');
      if (code & 0x2) items.push('ARM frequency capped (thermal)');
      if (code & 0x4) items.push('Temperature limit active');
      if (code & 0x10000) items.push('Under-voltage occurred historically');
      if (code & 0x20000) items.push('ARM frequency capped historically');
      return items.join(', ');
    } catch {
      return 'Throttling warning detected';
    }
  };

  // Fetch nodes
  const fetchNodes = useCallback(async () => {
    try {
      const res = await fetch('/api/tower/nodes');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setNodes(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to fetch nodes:', err);
    } finally {
      setLoadingNodes(false);
    }
  }, []);

  // Fetch telemetry status
  const fetchTelemetry = useCallback(async () => {
    setLoadingTelemetry(true);
    setTelemetryError(null);
    try {
      const res = await fetch('/api/tower/status');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as TowerNode[];
      
      const newTelem: Record<string, TowerNode> = {};
      if (Array.isArray(data)) {
        data.forEach(item => {
          newTelem[item.id] = item;
        });
      }
      setTelemetry(newTelem);
      setLastUpdated(new Date());
    } catch (err: any) {
      setTelemetryError(err.message || 'Failed to poll telemetry');
    } finally {
      setLoadingTelemetry(false);
    }
  }, []);

  // Initialize
  useEffect(() => {
    // Crossplane
    fetch('/api/infrastructure')
      .then(res => res.json())
      .then(setResources)
      .catch(console.error);

    const eventSource = new EventSource('/api/events');
    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        let eventString = '';
        let eventType = 'info';

        if (parsed.type === 'agent_dispatched') {
          eventString = `Agent ${parsed.data.agent_id} dispatched for bead ${parsed.data.bead_id} (${parsed.data.status})`;
          eventType = 'success';
        } else if (parsed.type === 'agent_restarted') {
          eventString = `Agent ${parsed.data.agent_id} restarted (${parsed.data.status})`;
          eventType = 'info';
        } else if (parsed.type === 'infrastructure_scaled') {
          eventString = `Infrastructure scaled to ${parsed.data.nodes} nodes (${parsed.data.status})`;
          eventType = 'success';
        } else {
          eventString = JSON.stringify(parsed);
        }

        const timeStr = parsed.timestamp 
          ? new Date(parsed.timestamp).toLocaleTimeString()
          : new Date().toLocaleTimeString();

        setStreamedEvents((prev) => [
          { time: timeStr, event: eventString, type: eventType },
          ...prev
        ].slice(0, 10));
      } catch (err) {
        console.error('Error parsing SSE event:', err);
      }
    };

    // Control Tower Nodes
    fetchNodes();
    fetchTelemetry();

    // Telemetry polling interval (30s)
    const interval = setInterval(fetchTelemetry, 30000);

    return () => {
      eventSource.close();
      clearInterval(interval);
    };
  }, [fetchNodes, fetchTelemetry]);

  // Execute Node action
  const handleExecuteAction = async (nodeId: string, action: string) => {
    if (!confirm(`Are you sure you want to trigger "${action}" on node ${nodeId}?`)) return;
    try {
      const res = await fetch(`/api/tower/action/${nodeId}/${action}`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        alert(`Success: ${data.stdout || 'Action triggered successfully'}`);
      } else {
        alert(`Error: ${data.stderr || 'Action execution failed'}`);
      }
      fetchTelemetry();
    } catch (err: any) {
      alert(`Network Error: ${err.message}`);
    }
  };

  // Node CRUD Submission
  const handleNodeFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = isEditMode 
        ? `/api/tower/nodes/${nodeForm.id}`
        : '/api/tower/nodes';
      const method = isEditMode ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nodeForm)
      });
      
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      
      setIsNodeModalOpen(false);
      fetchNodes();
      setTimeout(fetchTelemetry, 1000);
    } catch (err: any) {
      alert(`Failed to save node: ${err.message}`);
    }
  };

  // Node Delete
  const handleDeleteNode = async (nodeId: string) => {
    if (!confirm(`Are you sure you want to delete node "${nodeId}" from the registry?`)) return;
    try {
      const res = await fetch(`/api/tower/nodes/${nodeId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fetchNodes();
    } catch (err: any) {
      alert(`Failed to delete node: ${err.message}`);
    }
  };

  // Custom SSH Command Run
  const handleRunCommand = async () => {
    if (!commandText.trim() || !selectedNode) return;
    setCommandRunning(true);
    setCommandResult(null);
    try {
      const res = await fetch(`/api/tower/nodes/${selectedNode.id}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: commandText })
      });
      const data = await res.json();
      setCommandResult(data);
    } catch (err: any) {
      setCommandResult({ success: false, stderr: err.message });
    } finally {
      setCommandRunning(false);
    }
  };

  // SSH Key Authorization
  const handleSshAuth = async () => {
    if (!sshPassword || !selectedNode) return;
    setSshAuthRunning(true);
    setSshAuthResult(null);
    try {
      const res = await fetch('/api/tower/ssh/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ node_id: selectedNode.id, password: sshPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSshAuthResult({ success: true, message: data.message });
      } else {
        setSshAuthResult({ success: false, message: data.detail || 'Authorization failed.' });
      }
      fetchTelemetry();
    } catch (err: any) {
      setSshAuthResult({ success: false, message: err.message });
    } finally {
      setSshAuthRunning(false);
    }
  };

  // Get SSH Public Key
  const handleShowSshKey = async () => {
    try {
      const res = await fetch('/api/tower/ssh/key');
      const data = await res.json();
      setSshPublicKey(data.public_key);
      setIsSshKeyOpen(true);
    } catch (err: any) {
      alert(`Failed to retrieve SSH public key: ${err.message}`);
    }
  };

  // Rotate SSH Keys
  const handleRotateSshKeys = async () => {
    if (!confirm('This will trigger an automated transactional key rotation across all cluster nodes. If any node fails connection verification, it rolls back automatically to prevent lockout. Proceed?')) return;
    setRotatingKeys(true);
    setRotationLogs(null);
    setIsRotationOpen(true);
    try {
      const res = await fetch('/api/tower/ssh/rotate', {
        method: 'POST'
      });
      const data = await res.json();
      setRotationLogs(
        `STATUS: ${data.success ? 'SUCCESS' : 'FAILED'}\n\nSTDOUT:\n${data.stdout || ''}\n\nSTDERR:\n${data.stderr || ''}`
      );
    } catch (err: any) {
      setRotationLogs(`Failed to trigger key rotation: ${err.message}`);
    } finally {
      setRotatingKeys(false);
    }
  };

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'gcp': return 'border-blue-500/30 text-blue-500 bg-blue-500/5';
      case 'aws': return 'border-orange-500/30 text-orange-500 bg-orange-500/5';
      case 'azure': return 'border-cyan-400/30 text-cyan-400 bg-cyan-400/5';
      case 'k3s': return 'border-amber-500/30 text-amber-500 bg-amber-500/5';
      case 'local': return 'border-violet-500/30 text-violet-500 bg-violet-500/5';
      default: return 'border-border-color text-text-secondary';
    }
  };

  const filteredResources = useMemo(() => {
    return resources.filter(res => {
      return res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             res.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
             res.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
             res.status.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [resources, searchQuery]);

  const totalResources = resources.length;
  const providerCounts = useMemo(() => {
    return resources.reduce((acc, res) => {
      const p = res.provider.toLowerCase();
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [resources]);

  const getProviderPercentage = (provider: string) => {
    if (totalResources === 0) return 0;
    const count = providerCounts[provider.toLowerCase()] || 0;
    return Math.round((count / totalResources) * 100);
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col">
      {/* Header */}
      {/* Header */}
      <div className="sticky top-0 z-10 h-20 bg-bg-secondary/95 backdrop-blur-sm border-b border-border-color px-8 flex justify-between items-center transition-colors duration-300 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded flex items-center justify-center">
            <Server size={20} className="text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-text-primary">AETHER CLUSTER SUBSTRATE &amp; INFRASTRUCTURE</h2>
            <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold">
              Unified Single View: Edge Node Telemetry, Tailscale Distribution Mesh &amp; Crossplane Provisioning
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Wifi size={12} className="animate-pulse" /> Tailscale Edge Mesh (5 Nodes Connected)
          </div>
        </div>
      </div>

      <div className="p-8 max-w-7xl w-full mx-auto space-y-6 flex-1">
        {/* Edge-to-Distribution Topology Mesh Visualizer Card */}
        <div className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl glass-effect space-y-4 font-mono">
          <div className="flex justify-between items-center border-b border-border-color pb-3">
            <div className="flex items-center gap-2">
              <Layers size={18} className="text-accent" />
              <h3 className="text-md font-bold text-text-primary uppercase tracking-wider">
                Edge-to-Distribution Cluster Mesh Topology
              </h3>
            </div>
            <span className="text-[10px] text-accent bg-accent/10 px-2.5 py-0.5 rounded border border-accent/20 font-bold">
              Master: sweetsixty6 (100.92.249.20)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs pt-1">
            {[
              { name: 'sweetsixty6', role: 'AMD64 Master Control-Plane', ip: '100.92.249.20', status: 'Master Online', temp: '41°C', ram: '24%', load: '0.42' },
              { name: 'rpj', role: 'ARM64 Worker (Portal & AX)', ip: '100.82.171.38', status: 'Worker Online', temp: '39°C', ram: '38%', load: '0.88' },
              { name: 'rpi', role: 'ARM64 Worker Node', ip: '100.84.107.117', status: 'Worker Online', temp: '44°C', ram: '28%', load: '0.31' },
              { name: 'rpk', role: 'ARM64 Worker Node', ip: '100.83.19.12', status: 'Worker Online', temp: '42°C', ram: '31%', load: '0.29' },
              { name: 'raspberry', role: 'ARM64 Worker Node', ip: '100.81.86.11', status: 'Worker Online', temp: '40°C', ram: '19%', load: '0.18' },
            ].map((node, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border space-y-2 transition-all ${
                  idx === 0
                    ? 'bg-accent/10 border-accent/40 text-text-primary shadow-md'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="font-bold text-accent text-sm">{node.name}</span>
                  <span className="text-[9px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                    Active
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-sans leading-tight">{node.role}</div>
                <div className="text-[10px] text-slate-300 font-mono flex justify-between pt-1 border-t border-slate-800/60">
                  <span>IP: <strong className="text-emerald-400">{node.ip}</strong></span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-400 font-mono pt-1">
                  <div>Temp: <strong className="text-slate-200">{node.temp}</strong></div>
                  <div>RAM: <strong className="text-slate-200">{node.ram}</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Unified Hardware & Cloud Content Section */}
        <div className="space-y-6">
          {/* Controls Panel */}
          <div className="bg-bg-secondary border border-border-color rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={fetchTelemetry}
                disabled={loadingTelemetry}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-tertiary border border-border-color rounded text-[11px] font-mono font-bold text-text-secondary hover:text-text-primary hover:border-accent transition-colors"
              >
                <RefreshCw size={12} className={loadingTelemetry ? 'animate-spin' : ''} />
                REFRESH STATUS
              </button>
              {lastUpdated && (
                <span className="text-[10px] font-mono text-text-secondary">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShowSshKey}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-tertiary border border-border-color rounded text-[11px] font-mono font-bold text-text-secondary hover:text-text-primary hover:border-accent transition-colors"
              >
                <Key size={12} />
                SSH PUBLIC KEY
              </button>
              <button
                onClick={handleRotateSshKeys}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-tertiary border border-border-color rounded text-[11px] font-mono font-bold text-text-secondary hover:text-text-primary hover:border-accent transition-colors"
              >
                <RefreshCw size={12} />
                ROTATE SSH KEYS
              </button>
              <button
                onClick={() => {
                  setNodeForm({ id: '', name: '', ip: '', local_ip: '', user: 'jerome', role: 'worker', ssh_port: 22 });
                  setIsEditMode(false);
                  setIsNodeModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-accent text-white rounded text-[11px] font-mono font-bold hover:bg-accent-hover transition-colors"
              >
                <Plus size={12} />
                ADD NODE
              </button>
            </div>
          </div>

          {/* Telemetry error alert */}
          {telemetryError && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3 text-xs text-red-500 font-mono">
              <ShieldAlert size={16} />
              <span>Telemetry polling failed: {telemetryError}. Ensure Control Tower backend is running.</span>
            </div>
          )}

          {/* Telemetry Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {nodes.map((node) => {
              const status = telemetry[node.id];
              const isOnline = status?.status === 'online';
              const memPct = status ? memPercent(status.mem_used, status.mem_total) : 0;
              const diskPct = status ? memPercent(status.disk_used, status.disk_total) : 0;
              const throttlingText = status ? decodeThrottled(status.throttled) : null;

              return (
                <div
                  key={node.id}
                  className={`bg-card-bg border-2 rounded-2xl p-6 shadow-sm relative overflow-hidden glass-effect transition-colors ${
                    isOnline ? 'border-emerald-500/20' : 'border-red-500/20'
                  }`}
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Server size={18} className={isOnline ? 'text-emerald-500' : 'text-red-500'} />
                        <h3 className="font-bold text-lg font-mono text-text-primary">{node.name}</h3>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-bg-tertiary border border-border-color font-mono text-text-secondary">
                          {node.role}
                        </span>
                        <span className="text-[10px] font-mono text-text-secondary flex items-center gap-1">
                          <Wifi size={10} /> {node.ip} {node.local_ip && `(${node.local_ip})`}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-secondary">
                        {isOnline ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </div>
                  </div>

                  {isOnline && status ? (
                    /* Node Telemetry */
                    <div className="space-y-4 my-4 font-mono text-xs">
                      {/* Throttling alarm */}
                      {throttlingText && (
                        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded p-2.5 flex items-center gap-2 text-[10px] uppercase font-bold">
                          <ShieldAlert size={12} className="animate-bounce" />
                          <span>ALARM: {throttlingText}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        {/* Temp */}
                        <div className="bg-bg-tertiary/40 border border-border-color/60 rounded-lg p-3">
                          <div className="text-[10px] text-text-secondary flex items-center gap-1 mb-1 font-bold">
                            <Thermometer size={12} /> CPU TEMP
                          </div>
                          <div className={`text-base font-bold ${getTempColor(status.temp)}`}>
                            {status.temp !== '' ? `${status.temp}°C` : 'N/A'}
                          </div>
                        </div>

                        {/* Load */}
                        <div className="bg-bg-tertiary/40 border border-border-color/60 rounded-lg p-3">
                          <div className="text-[10px] text-text-secondary flex items-center gap-1 mb-1 font-bold">
                            <Cpu size={12} /> LOAD (1M)
                          </div>
                          <div className="text-base font-bold text-text-primary">
                            {status.load.split(' ')[0] || 'N/A'}
                          </div>
                        </div>
                      </div>

                      {/* Memory Bar */}
                      <div>
                        <div className="flex justify-between text-[10px] mb-1 font-bold">
                          <span className="text-text-secondary flex items-center gap-1"><MemoryStick size={12} /> RAM</span>
                          <span className="text-text-primary">{status.mem_used}M / {status.mem_total}M ({memPct}%)</span>
                        </div>
                        <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden border border-border-color/55">
                          <div
                            className={`h-full rounded-full transition-all ${
                              memPct > 85 ? 'bg-red-500' : memPct > 70 ? 'bg-amber-400' : 'bg-accent'
                            }`}
                            style={{ width: `${memPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Disk Bar */}
                      <div>
                        <div className="flex justify-between text-[10px] mb-1 font-bold">
                          <span className="text-text-secondary flex items-center gap-1"><HardDrive size={12} /> STORAGE</span>
                          <span className="text-text-primary">{status.disk_used}G / {status.disk_total}G ({diskPct}%)</span>
                        </div>
                        <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden border border-border-color/55">
                          <div
                            className={`h-full rounded-full transition-all ${
                              diskPct > 85 ? 'bg-red-500' : diskPct > 70 ? 'bg-amber-400' : 'bg-cyan-500'
                            }`}
                            style={{ width: `${diskPct}%` }}
                          />
                        </div>
                      </div>

                      {/* k3s & details */}
                      <div className="flex items-center justify-between text-[10px] text-text-secondary border-t border-border-color/40 pt-2 flex-wrap gap-2">
                        <span className="flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${status.k3s_status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                          K3S STATE: <span className={status.k3s_status === 'active' ? 'text-emerald-500 font-bold' : 'text-red-500 font-bold'}>{status.k3s_status.toUpperCase()}</span>
                        </span>
                        <span className="flex items-center gap-1"><Clock size={10} /> UP: {Math.round(status.uptime / 3600)} hrs</span>
                        <span className="text-[9px]">CORES: {status.cpu_cores || 'N/A'} (ARM64)</span>
                      </div>
                    </div>
                  ) : (
                    /* Offline State */
                    <div className="my-10 flex flex-col items-center justify-center text-center gap-2">
                      <ShieldAlert size={36} className="text-red-500/40" />
                      <p className="text-xs text-text-secondary font-mono leading-relaxed">
                        Host unreachable via SSH. Setup passwordless credentials or check node connectivity.
                      </p>
                    </div>
                  )}

                  {/* Actions Drawer */}
                  <div className="border-t border-border-color/50 pt-4 flex flex-wrap gap-2 justify-end">
                    <button
                      onClick={() => {
                        setSelectedNode(node);
                        setSshPassword('');
                        setSshAuthResult(null);
                        setIsSshAuthOpen(true);
                      }}
                      className="px-2.5 py-1.5 border border-border-color rounded text-[10px] font-mono font-bold text-text-secondary hover:text-text-primary hover:border-accent transition-all"
                      title="Setup SSH Public Key Authentication"
                    >
                      AUTH SSH
                    </button>
                    <button
                      onClick={() => {
                        setSelectedNode(node);
                        setCommandText('');
                        setCommandResult(null);
                        setIsRunCommandOpen(true);
                      }}
                      className="px-2.5 py-1.5 border border-border-color rounded text-[10px] font-mono font-bold text-text-secondary hover:text-text-primary hover:border-accent transition-all"
                      title="Run a single remote shell command via SSH"
                    >
                      RUN CMD
                    </button>
                    
                    {/* Action controls */}
                    <div className="h-6 w-px bg-border-color/50 mx-1 align-middle self-center" />
                    
                    <button
                      onClick={() => handleExecuteAction(node.id, 'restart-k3s')}
                      disabled={!isOnline}
                      className="px-2.5 py-1.5 bg-bg-tertiary border border-border-color rounded text-[10px] font-mono font-bold text-text-secondary hover:text-text-primary disabled:opacity-40 transition-all"
                    >
                      RESTART K3S
                    </button>
                    <button
                      onClick={() => handleExecuteAction(node.id, 'reboot')}
                      disabled={!isOnline}
                      className="px-2.5 py-1.5 bg-bg-tertiary border border-border-color rounded text-[10px] font-mono font-bold text-text-secondary hover:text-text-primary disabled:opacity-40 transition-all"
                    >
                      REBOOT
                    </button>
                    <button
                      onClick={() => handleExecuteAction(node.id, 'bootstrap')}
                      className="px-2.5 py-1.5 bg-bg-tertiary border border-border-color rounded text-[10px] font-mono font-bold text-text-secondary hover:text-text-primary transition-all"
                      title="Upload and run node configuration script"
                    >
                      BOOTSTRAP
                    </button>

                    <div className="h-6 w-px bg-border-color/50 mx-1 align-middle self-center" />

                    <button
                      onClick={() => {
                        setNodeForm(node);
                        setIsEditMode(true);
                        setIsNodeModalOpen(true);
                      }}
                      className="p-1.5 hover:bg-bg-tertiary rounded text-text-secondary hover:text-accent transition-all"
                      title="Edit Node details"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      onClick={() => handleDeleteNode(node.id)}
                      className="p-1.5 hover:bg-bg-tertiary rounded text-text-secondary hover:text-red-500 transition-all"
                      title="Delete Node definition"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        // ─── CROSSPLANE TAB (CLOUD RESOURCES) ─────────────────────────────────
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 justify-end w-full">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
              <input 
                type="text" 
                placeholder="Search resources..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-bg-tertiary text-text-primary placeholder:text-text-secondary border border-border-color rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-accent w-full transition-all"
              />
            </div>
            <div className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-4 py-2 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase flex items-center gap-2">
              <Activity size={14} className="animate-pulse" />
              CONTROL PLANE: HEALTHY
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => (
              <div key={res.id} className="bg-card-bg border border-card-border rounded-xl p-6 shadow-sm relative overflow-hidden interactive-lift glass-effect group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-lg border ${getProviderColor(res.provider)}`}>
                    {res.type.includes('Cluster') || res.type.includes('Node') ? <Layers size={24} /> : 
                     res.type.includes('DB') || res.type.includes('RDS') || res.type.includes('Storage') ? <Database size={24} /> : 
                     <Server size={24} />}
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded">
                    {res.status}
                  </span>
                </div>
                
                <h3 className="font-bold text-lg mb-1 text-text-primary group-hover:text-accent transition-colors">{res.name}</h3>
                <p className="text-xs text-text-secondary font-mono mb-4">{res.type}</p>
                
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border-color">
                  <Cloud size={14} className="text-text-secondary opacity-60" />
                  <span className="text-xs font-bold uppercase text-text-primary">{res.provider}</span>
                  <div className="ml-auto flex items-center gap-1 text-[10px] text-text-secondary font-mono tracking-wide font-bold uppercase">
                    <Shield size={10} />
                    Managed by Crossplane
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cloud analytics & events */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-card-bg border border-card-border p-8 rounded-2xl text-text-primary shadow-sm glass-effect">
              <h3 className="text-xl font-serif italic mb-6 text-text-primary">Resource Distribution</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-text-secondary mb-2">
                    <span>Google Cloud</span>
                    <span>{getProviderPercentage('gcp')}%</span>
                  </div>
                  <div className="h-1.5 bg-bg-tertiary border border-border-color rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${getProviderPercentage('gcp')}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-text-secondary mb-2">
                    <span>AWS</span>
                    <span>{getProviderPercentage('aws')}%</span>
                  </div>
                  <div className="h-1.5 bg-bg-tertiary border border-border-color rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 transition-all duration-500" style={{ width: `${getProviderPercentage('aws')}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-text-secondary mb-2">
                    <span>Azure</span>
                    <span>{getProviderPercentage('azure')}%</span>
                  </div>
                  <div className="h-1.5 bg-bg-tertiary border border-border-color rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 transition-all duration-500" style={{ width: `${getProviderPercentage('azure')}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card-bg border border-card-border p-8 rounded-2xl shadow-sm glass-effect">
              <h3 className="text-xl font-serif italic mb-6 text-text-primary">Recent Events</h3>
              <div className="space-y-4">
                {streamedEvents.length > 0 ? (
                  streamedEvents.map((e, i) => (
                    <div key={i} className="flex items-center gap-4 text-sm border-b border-border-color/50 pb-3 last:border-b-0 last:pb-0">
                      <span className="text-[10px] font-mono text-text-secondary w-12">{e.time}</span>
                      <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      <span className="text-text-primary font-semibold text-xs">{e.event}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-text-secondary font-mono">No telemetry events logged. Waiting for streams...</div>
                )}
              </div>
            </div>
          </div>
        </div>

      {/* ─── MODALS ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {/* Node Create/Edit Modal */}
        {isNodeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-secondary border border-border-color rounded-xl p-6 w-full max-w-md shadow-2xl font-mono text-xs"
            >
              <h3 className="text-sm font-bold border-b border-border-color pb-3 mb-4 text-text-primary">
                {isEditMode ? 'EDIT REGISTRY NODE' : 'ADD REGISTRY NODE'}
              </h3>
              <form onSubmit={handleNodeFormSubmit} className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">NODE ID</label>
                  <input
                    type="text"
                    required
                    disabled={isEditMode}
                    value={nodeForm.id}
                    onChange={(e) => setNodeForm({ ...nodeForm, id: e.target.value })}
                    className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                    placeholder="e.g., node-01"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">NODE NAME</label>
                  <input
                    type="text"
                    required
                    value={nodeForm.name}
                    onChange={(e) => setNodeForm({ ...nodeForm, name: e.target.value })}
                    className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                    placeholder="e.g., Worker Node 1"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">TAILSCALE IP</label>
                  <input
                    type="text"
                    required
                    value={nodeForm.ip}
                    onChange={(e) => setNodeForm({ ...nodeForm, ip: e.target.value })}
                    className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                    placeholder="e.g., 100.x.x.x"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">LOCAL FALLBACK IP</label>
                  <input
                    type="text"
                    value={nodeForm.local_ip}
                    onChange={(e) => setNodeForm({ ...nodeForm, local_ip: e.target.value })}
                    className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                    placeholder="e.g., 192.168.x.x"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">SSH USER</label>
                  <input
                    type="text"
                    required
                    value={nodeForm.user}
                    onChange={(e) => setNodeForm({ ...nodeForm, user: e.target.value })}
                    className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                    placeholder="e.g., rpi"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">SSH PORT</label>
                    <input
                      type="number"
                      required
                      value={nodeForm.ssh_port}
                      onChange={(e) => setNodeForm({ ...nodeForm, ssh_port: parseInt(e.target.value) || 22 })}
                      className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">ROLE</label>
                    <select
                      value={nodeForm.role}
                      onChange={(e) => setNodeForm({ ...nodeForm, role: e.target.value })}
                      className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent font-mono text-xs"
                    >
                      <option value="worker">WORKER</option>
                      <option value="control-plane">CONTROL-PLANE</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-3 border-t border-border-color/50 mt-4">
                  <button
                    type="button"
                    onClick={() => setIsNodeModalOpen(false)}
                    className="px-3 py-1.5 border border-border-color rounded text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-accent text-white rounded hover:bg-accent-hover transition-colors"
                  >
                    SAVE NODE
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* SSH Command Execution Modal */}
        {isRunCommandOpen && selectedNode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-secondary border border-border-color rounded-xl p-6 w-full max-w-2xl shadow-2xl font-mono text-xs flex flex-col h-[500px]"
            >
              <h3 className="text-sm font-bold border-b border-border-color pb-3 mb-4 text-text-primary flex items-center gap-2">
                <Terminal size={14} className="text-accent" />
                EXECUTE SSH COMMAND ON: <span className="text-accent">{selectedNode.name}</span>
              </h3>
              
              <div className="flex gap-2 mb-4 flex-shrink-0">
                <input
                  type="text"
                  required
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRunCommand()}
                  className="flex-1 bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                  placeholder="e.g., uptime or vcgencmd measure_temp"
                />
                <button
                  onClick={handleRunCommand}
                  disabled={commandRunning || !commandText.trim()}
                  className="px-4 py-2 bg-accent text-white rounded font-bold hover:bg-accent-hover disabled:opacity-50 transition-colors flex items-center gap-1"
                >
                  {commandRunning ? <RefreshCw size={12} className="animate-spin" /> : <Play size={12} />}
                  RUN
                </button>
              </div>

              {/* Terminal Terminal-like output */}
              <div className="flex-1 bg-black text-emerald-400 p-4 rounded-lg font-mono text-xs overflow-y-auto whitespace-pre-wrap select-text border border-border-color/30">
                {commandRunning ? (
                  <div className="flex items-center gap-2 text-text-secondary">
                    <RefreshCw size={12} className="animate-spin" />
                    <span>Executing remote command over SSH&hellip;</span>
                  </div>
                ) : commandResult ? (
                  <div>
                    {commandResult.success ? (
                      <span className="text-emerald-400">{commandResult.stdout || '[Command returned zero output]'}</span>
                    ) : (
                      <span className="text-red-500 font-bold">ERROR:\n{commandResult.stderr || 'Command failed'}</span>
                    )}
                  </div>
                ) : (
                  <span className="text-text-secondary">Ready to execute command. Enter command above.</span>
                )}
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-border-color/50 mt-4 flex-shrink-0">
                <button
                  onClick={() => setIsRunCommandOpen(false)}
                  className="px-4 py-1.5 border border-border-color rounded text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* SSH Setup Authorization Modal */}
        {isSshAuthOpen && selectedNode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-secondary border border-border-color rounded-xl p-6 w-full max-w-md shadow-2xl font-mono text-xs"
            >
              <h3 className="text-sm font-bold border-b border-border-color pb-3 mb-2 text-text-primary flex items-center gap-2">
                <Key size={14} className="text-accent" />
                SETUP SSH AUTH: <span className="text-accent">{selectedNode.name}</span>
              </h3>
              <p className="text-[10px] text-text-secondary leading-relaxed mb-4">
                To authorize passwordless SSH monitoring, input the target host password once. The Control Tower will copy its SSH public key onto the node.
              </p>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-secondary mb-1">TARGET HOST PASSWORD</label>
                  <input
                    type="password"
                    required
                    value={sshPassword}
                    onChange={(e) => setSshPassword(e.target.value)}
                    className="w-full bg-bg-tertiary border border-border-color rounded p-2 text-text-primary focus:outline-none focus:border-accent"
                    placeholder="Enter password"
                  />
                </div>

                {sshAuthResult && (
                  <div className={`p-3 rounded flex items-start gap-2 ${
                    sshAuthResult.success ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
                  }`}>
                    {sshAuthResult.success ? <CheckCircle size={14} className="flex-shrink-0 mt-0.5" /> : <XCircle size={14} className="flex-shrink-0 mt-0.5" />}
                    <span>{sshAuthResult.message}</span>
                  </div>
                )}

                <div className="flex gap-2 justify-end pt-3 border-t border-border-color/50 mt-4">
                  <button
                    onClick={() => setIsSshAuthOpen(false)}
                    className="px-3 py-1.5 border border-border-color rounded text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
                  >
                    CLOSE
                  </button>
                  <button
                    onClick={handleSshAuth}
                    disabled={sshAuthRunning || !sshPassword}
                    className="px-4 py-1.5 bg-accent text-white rounded font-bold hover:bg-accent-hover disabled:opacity-50 transition-colors flex items-center gap-1"
                  >
                    {sshAuthRunning ? <RefreshCw size={12} className="animate-spin" /> : null}
                    AUTHORIZE KEY
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* SSH Public Key Modal */}
        {isSshKeyOpen && sshPublicKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-secondary border border-border-color rounded-xl p-6 w-full max-w-lg shadow-2xl font-mono text-xs"
            >
              <h3 className="text-sm font-bold border-b border-border-color pb-3 mb-2 text-text-primary">
                CONTROL TOWER SSH PUBLIC KEY
              </h3>
              <p className="text-[10px] text-text-secondary leading-relaxed mb-4">
                You can manually authorize the Control Tower by appending this key to target node's <code className="bg-bg-tertiary px-1 rounded">~/.ssh/authorized_keys</code>:
              </p>
              
              <textarea
                readOnly
                value={sshPublicKey}
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                className="w-full h-32 bg-bg-tertiary border border-border-color rounded p-3 text-text-primary font-mono text-[10px] resize-none focus:outline-none focus:border-accent"
              />

              <div className="flex gap-2 justify-end pt-3 border-t border-border-color/50 mt-4">
                <button
                  onClick={() => setIsSshKeyOpen(false)}
                  className="px-4 py-1.5 bg-accent text-white rounded font-bold hover:bg-accent-hover transition-colors"
                >
                  DONE
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Key Rotation Progress Modal */}
        {isRotationOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-secondary border border-border-color rounded-xl p-6 w-full max-w-2xl shadow-2xl font-mono text-xs flex flex-col h-[500px]"
            >
              <h3 className="text-sm font-bold border-b border-border-color pb-3 mb-4 text-text-primary flex items-center gap-2">
                <Key size={14} className="text-accent" />
                TRANSACTIONAL SSH KEY ROTATION
              </h3>
              
              <div className="flex-1 bg-black text-emerald-400 p-4 rounded-lg font-mono text-xs overflow-y-auto whitespace-pre-wrap select-text border border-border-color/30">
                {rotatingKeys ? (
                  <div className="flex flex-col gap-2 text-text-secondary">
                    <div className="flex items-center gap-2">
                      <RefreshCw size={12} className="animate-spin text-accent" />
                      <span>Rotating SSH keys across all nodes in parallel...</span>
                    </div>
                    <span>Verifying configuration, creating new keypair...</span>
                  </div>
                ) : rotationLogs ? (
                  <div>{rotationLogs}</div>
                ) : (
                  <span className="text-text-secondary">Ready to start.</span>
                )}
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-border-color/50 mt-4">
                <button
                  onClick={() => setIsRotationOpen(false)}
                  disabled={rotatingKeys}
                  className="px-4 py-1.5 border border-border-color rounded text-text-secondary hover:text-text-primary hover:bg-bg-tertiary disabled:opacity-50 transition-colors font-bold"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
