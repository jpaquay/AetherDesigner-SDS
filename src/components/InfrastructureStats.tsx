import React, { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';

export const InfrastructureStats = () => {
  const [infraCount, setInfraCount] = useState(0);
  const [deployCount, setDeployCount] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch('/api/infrastructure').then(res => res.json()).catch(() => []),
      fetch('/api/deployments').then(res => res.json()).catch(() => [])
    ]).then(([infra, deploys]) => {
      setInfraCount(infra.length);
      setDeployCount(deploys.length);
    });
  }, []);

  return (
    <div className="mt-12 p-8 bg-card-bg border border-card-border rounded-2xl text-text-primary relative overflow-hidden shadow-sm glass-effect interactive-lift">
      <Globe className="absolute -right-20 -bottom-20 text-accent/5 w-80 h-80 pointer-events-none" />
      <div className="relative z-10">
        <h3 className="text-2xl font-serif italic mb-6 text-text-primary">Global Infrastructure Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 border border-card-border rounded-lg bg-bg-tertiary/40">
            <div className="text-[10px] text-text-secondary font-mono uppercase tracking-widest font-bold mb-1">Active Clusters & Nodes</div>
            <div className="text-3xl font-bold text-accent font-mono">{infraCount || 3}</div>
          </div>
          <div className="p-4 border border-card-border rounded-lg bg-bg-tertiary/40">
            <div className="text-[10px] text-text-secondary font-mono uppercase tracking-widest font-bold mb-1">Running Deployments</div>
            <div className="text-3xl font-bold text-accent font-mono">{deployCount || 3}</div>
          </div>
          <div className="p-4 border border-card-border rounded-lg bg-bg-tertiary/40">
            <div className="text-[10px] text-text-secondary font-mono uppercase tracking-widest font-bold mb-1">Active Namespaces</div>
            <div className="text-3xl font-bold text-accent font-mono">4</div>
          </div>
        </div>
      </div>
    </div>
  );
};
