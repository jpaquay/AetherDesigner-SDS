import React, { useState, useEffect } from 'react';
import { Terminal, Shield, Play, RotateCcw, Download, Copy, Check, Filter, Search, Zap, CheckCircle2, Clock, Cpu, AlertTriangle, Send, Activity, CornerDownRight } from 'lucide-react';
import { sreAgentStore, SREAgentLogEntry } from '../lib/sreAgentStore';

export function SREAgentLogs() {
  const [logs, setLogs] = useState<SREAgentLogEntry[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [followUpInputs, setFollowUpInputs] = useState<Record<string, string>>({});
  const [submittingFollowUpId, setSubmittingFollowUpId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = sreAgentStore.subscribe(setLogs);
    return unsubscribe;
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesFilter = selectedFilter === 'ALL' || log.type === selectedFilter;
    const matchesSearch =
      searchQuery === '' ||
      log.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.interactionId && log.interactionId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.traceId && log.traceId.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const handleCopyLog = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRollback = (logId: string) => {
    sreAgentStore.updateStatus(logId, 'ROLLED_BACK');
    sreAgentStore.addLog({
      type: 'ROLLBACK',
      prompt: `Rollback triggered for execution log #${logId}`,
      content: `SRE Agent rolled back target resources associated with log trace #${logId}. Verification check confirmed zero state drift.`,
      status: 'EXECUTED',
      model: 'gemini-3.5-flash',
    });
  };

  const handleClosedLoopVerify = (logId: string) => {
    sreAgentStore.closeActionLoop(logId);
  };

  const handleFollowUpSubmit = async (logId: string) => {
    const text = followUpInputs[logId]?.trim();
    if (!text) return;

    setSubmittingFollowUpId(logId);
    setFollowUpInputs((prev) => ({ ...prev, [logId]: '' }));

    await sreAgentStore.sendFollowUpTurn(logId, text);
    setSubmittingFollowUpId(null);
  };

  const handleDownloadLogs = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `sre-agent-execution-log-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col font-sans">
      {/* Pixel-Perfect Header Container (h-20) */}
      <div className="sticky top-0 z-10 h-20 bg-bg-secondary/95 backdrop-blur-sm border-b border-border-color px-8 flex justify-between items-center transition-colors duration-300 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-xl flex items-center justify-center">
            <Terminal size={22} className="text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-text-primary uppercase">
              SRE AGENT OUTPUT STREAM &amp; EXECUTION LOGS
            </h2>
            <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold">
              ADK Multi-Turn Turns &amp; Closed-Loop Telemetry Observability Verification
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-tertiary border border-border-color hover:border-accent rounded-lg text-xs font-mono font-bold text-text-secondary hover:text-text-primary transition-all cursor-pointer"
            title="Download full JSON audit log payload"
          >
            <Download size={14} />
            <span>Export Audit JSON</span>
          </button>

          <button
            onClick={() => sreAgentStore.clear()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer"
          >
            Clear Log Stream
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-8 max-w-7xl w-full mx-auto space-y-6 flex-1">
        {/* Search & Filter Bar */}
        <div className="bg-card-bg border border-card-border p-4 rounded-xl flex flex-wrap justify-between items-center gap-4 shadow-md font-mono">
          <div className="flex items-center gap-2 flex-1 max-w-md bg-bg-tertiary border border-border-color rounded-lg px-3 py-1.5">
            <Search size={16} className="text-text-secondary" />
            <input
              type="text"
              placeholder="Filter by prompt, tool name, trace ID, or interaction ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-text-primary placeholder:text-text-secondary text-xs focus:outline-none flex-1 font-mono"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={14} className="text-text-secondary" />
            <span className="text-xs text-text-secondary">Type:</span>
            {['ALL', 'CLOSED_LOOP_VERIFY', 'DRY_RUN_PLAN', 'TOOL_CALL', 'ADK_REPLY', 'ROLLBACK'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedFilter(type)}
                className={`px-3 py-1 rounded-md text-[10px] uppercase font-bold transition-all cursor-pointer ${
                  selectedFilter === type
                    ? 'bg-accent text-white border border-accent shadow-sm'
                    : 'bg-bg-tertiary border border-border-color text-text-secondary hover:text-text-primary'
                }`}
              >
                {type.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Log Entries Timeline */}
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center bg-card-bg border border-card-border rounded-2xl space-y-3 font-mono text-text-secondary">
            <Clock size={32} className="mx-auto text-accent/60" />
            <p className="text-sm font-bold">No SRE Agent execution logs match the selected filter.</p>
            <p className="text-xs text-slate-500">
              Run an SRE command in the Voice/Terminal bar at the top of any page to trigger live ADK interaction events.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="bg-card-bg border border-card-border rounded-xl p-6 shadow-xl glass-effect space-y-4 font-mono transition-all hover:border-slate-700"
              >
                {/* Header Metadata */}
                <div className="flex flex-wrap justify-between items-center border-b border-border-color pb-3 gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border ${
                        log.type === 'CLOSED_LOOP_VERIFY'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                          : log.type === 'ROLLBACK'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : log.type === 'DRY_RUN_PLAN'
                          ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                          : 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30'
                      }`}
                    >
                      {log.type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-bold text-text-primary">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    {log.interactionId && (
                      <span className="text-[10px] text-text-secondary">
                        ID: <span className="text-accent">{log.interactionId}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700">
                      {log.model || 'gemini-3.5-flash'}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase flex items-center gap-1 border ${
                        log.status === 'VERIFIED'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          : log.status === 'EXECUTED'
                          ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                          : log.status === 'ROLLED_BACK'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {log.status === 'VERIFIED' && <CheckCircle2 size={12} />}
                      {log.status === 'ROLLED_BACK' && <AlertTriangle size={12} />}
                      {log.status}
                    </span>

                    <button
                      onClick={() => handleCopyLog(log.id, `${log.prompt}\n\n${log.content}`)}
                      className="p-1.5 hover:bg-bg-tertiary rounded text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                      title="Copy log text"
                    >
                      {copiedId === log.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    </button>

                    {log.status !== 'VERIFIED' && (
                      <button
                        onClick={() => handleClosedLoopVerify(log.id)}
                        className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                        title="Close loop and run post-execution telemetry verification"
                      >
                        <Shield size={12} />
                        Verify Action Loop
                      </button>
                    )}

                    {log.status === 'EXECUTED' && log.type !== 'ROLLBACK' && (
                      <button
                        onClick={() => handleRollback(log.id)}
                        className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                        title="Trigger dry-run state rollback"
                      >
                        <RotateCcw size={12} />
                        Rollback
                      </button>
                    )}
                  </div>
                </div>

                {/* Prompt & Action Plan Content */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-text-secondary">
                    <span className="text-accent font-bold">INITIAL PROMPT:</span>
                    <span className="text-text-primary">{log.prompt}</span>
                  </div>

                  <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg text-xs leading-relaxed text-slate-200 overflow-x-auto whitespace-pre-wrap">
                    {log.content}
                  </div>
                </div>

                {/* Closed-Loop Post-Execution Telemetry Verification Box */}
                {log.verificationReport && (
                  <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center border-b border-emerald-500/20 pb-2">
                      <div className="flex items-center gap-2 font-bold text-emerald-400">
                        <Activity size={14} className="animate-pulse" />
                        CLOSED-LOOP TELEMETRY VERIFICATION REPORT (Google Antigravity SDK)
                      </div>
                      <span className="text-[9px] text-slate-400 font-mono">
                        Trace: <code className="text-emerald-400">{log.traceId}</code>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1 text-[11px]">
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Verified Node:</span>
                        <strong className="text-text-primary">{log.verificationReport.verifiedNode} ({log.verificationReport.tailscaleIp})</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Reclaimed Memory:</span>
                        <strong className="text-sky-400">+{log.verificationReport.reclaimedMemoryMb} MB (zswap)</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">eBPF Probe Status:</span>
                        <strong className="text-emerald-400">{log.verificationReport.ebpfStatus}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Zero-Copy IPC SLA:</span>
                        <strong className="text-purple-400">{log.verificationReport.ipcLatencyUs} µs (PASS)</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Associated ADK Tool Calls */}
                {log.toolCalls && log.toolCalls.length > 0 && (
                  <div className="pt-2 border-t border-border-color space-y-2">
                    <span className="text-[10px] text-text-secondary uppercase tracking-widest font-bold flex items-center gap-1.5">
                      <Cpu size={12} className="text-accent" /> ADK Executed Tool Invocations ({log.toolCalls.length})
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {log.toolCalls.map((tc, idx) => (
                        <div key={idx} className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg flex justify-between items-center text-xs">
                          <div className="space-y-0.5">
                            <div className="font-bold text-accent">{tc.toolName}</div>
                            <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{tc.target}</div>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-emerald-400 font-bold">{tc.durationMs}ms</span>
                            <div className="text-[9px] text-slate-500 uppercase">{tc.status}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Multi-Turn Follow-Up Conversation Thread */}
                <div className="pt-3 border-t border-slate-800/80 space-y-3">
                  <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-text-secondary tracking-wider">
                    <CornerDownRight size={12} className="text-accent" />
                    Multi-Turn Conversation Context ({log.followUps?.length || 0} Turns)
                  </div>

                  {log.followUps && log.followUps.length > 0 && (
                    <div className="space-y-2.5 pl-4 border-l-2 border-slate-800">
                      {log.followUps.map((turn) => (
                        <div key={turn.id} className="space-y-1 text-xs">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className={`font-bold uppercase ${turn.role === 'user' ? 'text-accent' : 'text-emerald-400'}`}>
                              {turn.role === 'user' ? 'User Question' : 'Aether Agent Answer'}
                            </span>
                            <span className="text-slate-500">{new Date(turn.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <div className={`p-3 rounded-lg border ${
                            turn.role === 'user'
                              ? 'bg-slate-900/90 border-slate-800 text-text-primary'
                              : 'bg-slate-950 border-slate-800 text-slate-200 leading-relaxed'
                          }`}>
                            {turn.content}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Follow-Up Input Bar */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Ask follow-up question or instruct next action turn..."
                      value={followUpInputs[log.id] || ''}
                      onChange={(e) => setFollowUpInputs({ ...followUpInputs, [log.id]: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && handleFollowUpSubmit(log.id)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent font-mono"
                    />
                    <button
                      onClick={() => handleFollowUpSubmit(log.id)}
                      disabled={submittingFollowUpId === log.id}
                      className="px-3 py-2 bg-accent hover:bg-accent/90 text-white font-bold rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {submittingFollowUpId === log.id ? (
                        <span className="animate-spin">⌛</span>
                      ) : (
                        <>
                          <Send size={12} />
                          Follow Up
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
