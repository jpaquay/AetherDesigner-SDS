import React, { useState } from 'react';
import { ShieldAlert, Zap, RefreshCw, CheckCircle2, AlertTriangle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface AnomalyAlert {
  id: string;
  target: string;
  type: 'EBPF_REGRESSION' | 'THERMAL_THROTTLE' | 'OOM_WARNING';
  description: string;
  timestamp: string;
  suggestedAction: string;
  status: 'active' | 'remediating' | 'resolved';
}

const SAMPLE_ANOMALIES: AnomalyAlert[] = [
  {
    id: 'anom-01',
    target: 'raspberrypi-20b640d0',
    type: 'THERMAL_THROTTLE',
    description: 'Hardware throttling 0x2 (Thermal cap reached at 78.4°C)',
    timestamp: '10s ago',
    suggestedAction: 'CRIU Teleport 3 warm agents to sweetsixty6 master',
    status: 'active',
  },
  {
    id: 'anom-02',
    target: 'recommendation-engine-pod-42',
    type: 'EBPF_REGRESSION',
    description: 'eBPF probe detected +420% memory reallocation loop in python-pickle deserializer',
    timestamp: '45s ago',
    suggestedAction: 'Apply eBPF cgroup memory trim & Seccomp intercept filter',
    status: 'active',
  },
];

export const AutonomousAnomalyHUD: React.FC = () => {
  const [anomalies, setAnomalies] = useState<AnomalyAlert[]>(SAMPLE_ANOMALIES);
  const [remediatingId, setRemediatingId] = useState<string | null>(null);

  const handleRemediate = (id: string) => {
    setRemediatingId(id);
    setTimeout(() => {
      setAnomalies((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: 'resolved' } : item
        )
      );
      setRemediatingId(null);
    }, 1200);
  };

  return (
    <div className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl glass-effect space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h3 className="text-md font-bold tracking-tight text-text-primary">
              Autonomous Self-Healing eBPF Anomaly HUD
            </h3>
            <p className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">
              Real-Time eBPF Probe Heatmap &amp; Single-Tap Remediation
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
          eBPF Guardian Active
        </span>
      </div>

      {/* Anomalies List */}
      <div className="space-y-3 font-mono text-xs">
        <AnimatePresence>
          {anomalies.map((anom) => (
            <motion.div
              key={anom.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-4 rounded-xl border transition-all ${
                anom.status === 'resolved'
                  ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-text-primary'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  {anom.status === 'resolved' ? (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  ) : (
                    <AlertTriangle size={16} className="text-amber-400 animate-bounce" />
                  )}
                  <span className="font-bold text-text-primary">{anom.target}</span>
                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 font-bold">
                    {anom.type}
                  </span>
                </div>
                <span className="text-[10px] text-text-secondary">{anom.timestamp}</span>
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed font-sans mb-3">
                {anom.description}
              </p>

              {/* Action Trigger */}
              {anom.status !== 'resolved' && (
                <div className="pt-2 border-t border-red-500/20 flex justify-between items-center">
                  <span className="text-[10px] text-amber-400 flex items-center gap-1">
                    <Zap size={12} /> {anom.suggestedAction}
                  </span>
                  <button
                    onClick={() => handleRemediate(anom.id)}
                    disabled={remediatingId === anom.id}
                    className="px-3 py-1.5 bg-accent hover:bg-accent/90 text-bg-primary font-bold rounded-lg text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    {remediatingId === anom.id ? (
                      <>
                        <RefreshCw size={12} className="animate-spin" /> Executing eBPF Fix...
                      </>
                    ) : (
                      'Execute Autonomous Healing'
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
