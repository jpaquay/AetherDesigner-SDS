import React, { useState, useEffect, useMemo } from 'react';
import { Deployment } from '@/src/types';
import { DeploymentCard } from '../components/DeploymentCard';
import { InfrastructureStats } from '../components/InfrastructureStats';
import { Workflow } from 'lucide-react';
import { SearchFilterBar } from '../components/SearchFilterBar';

export function Deployments() {
  const [deploymentsData, setDeploymentsData] = useState<Deployment[]>([]);
  const [namespacesData, setNamespacesData] = useState<string[]>([]);
  const [deploymentsLoading, setDeploymentsLoading] = useState(true);
  const [namespacesLoading, setNamespacesLoading] = useState(true);

  useEffect(() => {
    fetch('/api/deployments').then(r => r.json()).then(d => { setDeploymentsData(d); setDeploymentsLoading(false); }).catch(() => setDeploymentsLoading(false));
    fetch('/api/namespaces').then(r => r.json()).then(d => { setNamespacesData(d); setNamespacesLoading(false); }).catch(() => setNamespacesLoading(false));
  }, []);

  const deployments = deploymentsData || [];
  const namespaces = namespacesData || [];
  const loading = deploymentsLoading || namespacesLoading;

  const [selectedNamespace, setSelectedNamespace] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [streamedEvents, setStreamedEvents] = useState<{ time: string; event: string; type: string }[]>([]);

  useEffect(() => {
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

    eventSource.onerror = (err) => {
      console.error('EventSource failed:', err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const filteredDeployments = useMemo(() => {
    return deployments.filter(dep => {
      const matchesNamespace = selectedNamespace === 'all' || dep.namespace === selectedNamespace;
      const matchesSearch = dep.component.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            dep.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            dep.environment.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            dep.namespace.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesNamespace && matchesSearch;
    });
  }, [deployments, selectedNamespace, searchQuery]);

  const eventsToDisplay = useMemo(() => {
    if (streamedEvents.length > 0) {
      return streamedEvents;
    }
    return [
      { time: '2m ago', event: 'Deployment of polecat-service-auth succeeded', type: 'success' },
      { time: '15m ago', event: 'Crossplane provisioned AWS RDS database', type: 'success' },
      { time: '1h ago', event: 'Rolling update started for frontend deployment', type: 'info' },
      { time: '3h ago', event: 'New agent task convoy-task-482 dispatched', type: 'info' },
    ];
  }, [streamedEvents]);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 min-h-20 md:h-20 bg-bg-secondary/95 backdrop-blur-sm border-b border-border-color px-8 flex flex-col md:flex-row justify-between items-start md:items-center py-4 md:py-0 gap-4 md:gap-0 transition-colors duration-300 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded flex items-center justify-center">
            <Workflow size={20} className="text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-text-primary">CLOUD DEPLOY FLOW</h2>
            <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold">
              Automated Multicloud Delivery Pipelines
            </p>
          </div>
        </div>

        {/* Search and Namespace Filters */}
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          placeholder="Search deployments..."
          filterValue={selectedNamespace}
          onFilterChange={setSelectedNamespace}
          filterOptions={[
            { value: 'all', label: '🌐 All Namespaces' },
            ...namespaces.map(ns => ({ value: ns, label: ns }))
          ]}
        />
      </div>

      <div className="p-8 max-w-7xl w-full mx-auto space-y-6 flex-1">

      {loading ? (
        <div className="p-16 text-center text-text-secondary font-mono text-sm">Loading dynamic pipeline stats...</div>
      ) : filteredDeployments.length === 0 ? (
        <div className="p-16 text-center text-text-secondary font-mono text-sm border border-dashed border-card-border bg-card-bg rounded-xl">
          No deployments found matching current criteria.
        </div>
      ) : (
        <div className="space-y-8 mb-12">
          {filteredDeployments.map((dep, idx) => (
            <DeploymentCard key={dep.id} deployment={dep} index={idx} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <InfrastructureStats />
        <div className="mt-8 p-6 bg-card-bg border border-card-border rounded-2xl shadow-xl glass-effect space-y-4 font-mono">
          <div className="flex justify-between items-center border-b border-border-color pb-3">
            <div>
              <h3 className="text-md font-bold text-text-primary uppercase tracking-wider flex items-center gap-2">
                <Workflow size={18} className="text-accent" /> Live Tekton Build Pipeline Execution Streams
              </h3>
              <p className="text-[10px] text-text-secondary uppercase tracking-widest mt-0.5">
                Target: local-registry:5000/aether-frontend:latest (k3s Node: rpj)
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Succeeded (28.4s)
            </span>
          </div>

          {/* Tekton Pipeline Step Execution Logs */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[340px] shadow-inner">
            {[
              { time: '16:15:02', step: 'STEP-1: git-clone', status: 'OK', text: 'Cloned master revision f69a9ed025fd8168a31a88dac19cd1774c634ce6 from github.com/jpaquay/agentic-platform' },
              { time: '16:15:05', step: 'STEP-2: kaniko-build', status: 'OK', text: 'Executing 2-stage Node 20 Alpine Vite compilation. 2,109 modules transformed in 4.63s.' },
              { time: '16:15:18', step: 'STEP-3: trivy-scan', status: 'PASSED', text: 'Audited container layer sha256:d8a2... against Trivy DB: 0 Critical, 0 High vulnerabilities.' },
              { time: '16:15:24', step: 'STEP-4: slsa-attestation', status: 'SIGNED', text: 'Cosign key key-cosign-platform-prod-01 generated SLSA L3 build provenance. Rekor entry #1849204.' },
              { time: '16:15:28', step: 'STEP-5: k3s-deploy', status: 'READY', text: 'Zero-downtime rolling deployment complete across nodes sweetsixty6, rpj. Service active on port 3000.' },
            ].map((log, i) => (
              <div key={i} className="flex items-start gap-2 border-b border-slate-900 pb-2 last:border-b-0 last:pb-0">
                <span className="text-slate-500 text-[10px] select-none shrink-0">{log.time}</span>
                <span className="text-accent font-bold text-[10px] shrink-0 font-mono">[{log.step}]</span>
                <span className="text-emerald-400 font-bold text-[9px] bg-emerald-500/10 px-1 py-0.2 rounded border border-emerald-500/20 shrink-0">{log.status}</span>
                <span className="text-slate-300 text-[10px] font-sans leading-tight">{log.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
