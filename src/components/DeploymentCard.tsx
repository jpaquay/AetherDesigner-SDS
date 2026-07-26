import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Deployment } from '@/src/types';
import { ProviderIcon } from './ProviderIcon';
import { cn } from '@/src/lib/utils';

interface DeploymentCardProps {
  deployment: Deployment;
  index: number;
}

export const DeploymentCard: React.FC<DeploymentCardProps> = ({ deployment: dep, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-card-bg border border-card-border rounded-xl p-6 shadow-sm relative overflow-hidden interactive-lift glass-effect"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-accent" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
            dep.status === 'success' ? "bg-emerald-500/10 text-emerald-500" :
            dep.status === 'running' ? "bg-blue-500/10 text-blue-500 animate-pulse" : "bg-rose-500/10 text-rose-500"
          )}>
            {dep.status === 'success' ? <CheckCircle2 size={20} /> :
             dep.status === 'running' ? <Clock size={20} /> : <XCircle size={20} />}
          </div>
          <div>
            <h3 className="font-bold text-lg text-text-primary">{dep.component}</h3>
            <p className="text-xs text-text-secondary font-mono opacity-80">{dep.id} • {new Date(dep.timestamp).toLocaleString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-bg-tertiary px-4 py-2 rounded-lg border border-border-color w-max">
          <span className="text-xs font-bold uppercase tracking-wider text-text-secondary opacity-60">Target</span>
          <ProviderIcon provider={dep.provider} />
          <span className="text-sm font-semibold capitalize text-text-primary">{dep.provider}</span>
          <div className="w-px h-4 bg-border-color" />
          <span className="text-sm font-semibold uppercase text-text-primary">{dep.environment}</span>
          {dep.namespace && (
            <>
              <div className="w-px h-4 bg-border-color" />
              <span className="text-[10px] font-mono bg-bg-primary px-1.5 py-0.5 rounded text-text-primary border border-border-color font-bold">{dep.namespace}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 h-2 bg-bg-tertiary rounded-full overflow-hidden flex border border-border-color">
          <div className="w-1/4 bg-emerald-500 h-full border-r border-card-bg" />
          <div className="w-1/4 bg-emerald-500 h-full border-r border-card-bg" />
          <div className={cn(
            "w-1/4 h-full border-r border-card-bg transition-all duration-300",
            dep.status === 'success' ? "bg-emerald-500" : "bg-blue-500 animate-pulse"
          )} />
          <div className={cn(
            "w-1/4 h-full transition-all duration-300",
            dep.status === 'success' ? "bg-emerald-500" : "bg-bg-tertiary"
          )} />
        </div>
      </div>

      <div className="grid grid-cols-4 mt-4 text-[9px] sm:text-[10px] uppercase font-bold tracking-widest text-text-secondary">
        <div className="text-emerald-500">Build</div>
        <div className="text-emerald-500">Security Scan</div>
        <div className={dep.status === 'success' ? "text-emerald-500" : "text-blue-500"}>Crossplane Provision</div>
        <div className={dep.status === 'success' ? "text-emerald-500" : "opacity-40"}>Traffic Shift</div>
      </div>
    </motion.div>
  );
};
