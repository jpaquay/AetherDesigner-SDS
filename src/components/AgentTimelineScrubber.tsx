import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Activity, GitCommit, ShieldCheck, Cpu, Terminal } from 'lucide-react';
import { motion } from 'motion/react';

export interface TimelineFrame {
  id: string;
  agentId: string;
  stage: 'COMMIT' | 'REVIEW' | 'BUILD' | 'DEPLOY' | 'OPTIMIZE';
  title: string;
  detail: string;
  timestamp: string;
  cpuPct: number;
  memoryMb: number;
}

const DEFAULT_FRAMES: TimelineFrame[] = [
  { id: 'f-01', agentId: 'polecat-code-01', stage: 'COMMIT', title: 'Agent Commits Virtual Git Revision', detail: 'Zero-copy in-memory commit pushed (hash: a1b2c3d4)', timestamp: '00:01.200', cpuPct: 15, memoryMb: 128 },
  { id: 'f-02', agentId: 'polecat-review-02', stage: 'REVIEW', title: 'Automated SLSA & Security Audit', detail: 'Cosign attestation verified against key-prod-01', timestamp: '00:02.450', cpuPct: 35, memoryMb: 256 },
  { id: 'f-03', agentId: 'tekton-builder-01', stage: 'BUILD', title: 'Layer-Cached Kaniko Image Generation', detail: 'Pushed image to local-registry:32500/ax-backend:latest', timestamp: '00:04.100', cpuPct: 85, memoryMb: 512 },
  { id: 'f-04', agentId: 'polecat-sre-03', stage: 'DEPLOY', title: 'CRIU Container Teleportation', detail: 'Warm-start container restored from snapshot in 120ms', timestamp: '00:04.220', cpuPct: 40, memoryMb: 384 },
  { id: 'f-05', agentId: 'opt-edge-swarm', stage: 'OPTIMIZE', title: 'Pure-Edge eBPF Pod Resource Tuning', detail: 'Applied SwarmOptimization CRD (CPU: +18%, RAM: -64MB)', timestamp: '00:05.000', cpuPct: 20, memoryMb: 192 },
];

export const AgentTimelineScrubber: React.FC = () => {
  const [frames] = useState<TimelineFrame[]>(DEFAULT_FRAMES);
  const [currentFrameIdx, setCurrentFrameIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentFrameIdx((prev) => {
          if (prev >= frames.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500);
    }
    return () => clearInterval(timer);
  }, [isPlaying, frames.length]);

  const activeFrame = frames[currentFrameIdx];

  const getStageBadgeColor = (stage: TimelineFrame['stage']) => {
    switch (stage) {
      case 'COMMIT': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'REVIEW': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'BUILD': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'DEPLOY': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'OPTIMIZE': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    }
  };

  return (
    <div className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl glass-effect space-y-5">
      {/* Header Controls */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl border border-accent/30 bg-accent/10 text-accent">
            <Activity size={20} />
          </div>
          <div>
            <h3 className="text-md font-bold tracking-tight text-text-primary">
              Multi-Agent Interactive Replay Timeline
            </h3>
            <p className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">
              Frame-Level Replay &amp; State Interpolation
            </p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-3.5 py-1.5 bg-accent hover:bg-accent/90 text-bg-primary font-bold rounded-lg text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            {isPlaying ? 'PAUSE' : 'REPLAY'}
          </button>
          <button
            onClick={() => { setIsPlaying(false); setCurrentFrameIdx(0); }}
            className="p-1.5 bg-bg-tertiary border border-border-color hover:border-accent text-text-secondary hover:text-text-primary rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Frame Details Panel */}
      <motion.div
        key={activeFrame.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3 font-mono text-xs"
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${getStageBadgeColor(activeFrame.stage)}`}>
              {activeFrame.stage}
            </span>
            <span className="font-bold text-text-primary">{activeFrame.title}</span>
          </div>
          <span className="text-[10px] text-accent font-bold">FRAME {currentFrameIdx + 1} / {frames.length}</span>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{activeFrame.detail}</p>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800/80 text-[10px]">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Terminal size={12} className="text-accent" /> Agent: <span className="text-text-primary font-bold">{activeFrame.agentId}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Cpu size={12} className="text-emerald-400" /> CPU: <span className="text-emerald-400 font-bold">{activeFrame.cpuPct}%</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <GitCommit size={12} className="text-sky-400" /> RAM: <span className="text-sky-400 font-bold">{activeFrame.memoryMb} MB</span>
          </div>
        </div>
      </motion.div>

      {/* Interactive Timeline Scrubber Bar */}
      <div className="space-y-2">
        <div className="relative w-full h-3 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/60 cursor-pointer">
          {/* Progress fill */}
          <div
            className="h-full bg-accent transition-all duration-300 rounded-full"
            style={{ width: `${((currentFrameIdx + 1) / frames.length) * 100}%` }}
          />
        </div>

        {/* Frame Markers */}
        <div className="grid grid-cols-5 text-center text-[10px] font-mono text-text-secondary pt-1">
          {frames.map((frame, idx) => (
            <button
              key={frame.id}
              onClick={() => { setIsPlaying(false); setCurrentFrameIdx(idx); }}
              className={`hover:text-accent cursor-pointer transition-colors ${idx === currentFrameIdx ? 'text-accent font-bold underline' : ''}`}
            >
              Step {idx + 1} ({frame.stage})
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
