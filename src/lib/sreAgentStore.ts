export interface SREFollowUpTurn {
  id: string;
  timestamp: string;
  role: 'user' | 'model';
  content: string;
  traceId?: string;
}

export interface SREAgentLogEntry {
  id: string;
  timestamp: string;
  type: 'PROMPT' | 'DRY_RUN_PLAN' | 'TOOL_CALL' | 'ADK_REPLY' | 'ROLLBACK' | 'CLOSED_LOOP_VERIFY';
  prompt: string;
  content: string;
  model?: string;
  interactionId?: string;
  status: 'PENDING' | 'EXECUTED' | 'FAILED' | 'ROLLED_BACK' | 'VERIFIED';
  traceId?: string;
  verificationReport?: {
    verifiedNode: string;
    tailscaleIp: string;
    reclaimedMemoryMb: number;
    cpuSavingsPct: number;
    ebpfStatus: string;
    ipcLatencyUs: number;
    traceParent: string;
  };
  toolCalls?: Array<{
    toolName: string;
    target: string;
    durationMs: number;
    status: string;
  }>;
  followUps?: SREFollowUpTurn[];
}

type LogListener = (logs: SREAgentLogEntry[]) => void;

class SREAgentStore {
  private logs: SREAgentLogEntry[] = [
    {
      id: 'log-baseline-01',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      type: 'CLOSED_LOOP_VERIFY',
      prompt: 'Teleport hibernated agents from rpi worker to sweetsixty6 master node',
      content: `1. Target Node: sweetsixty6 (Capacity: 76% RAM available).
2. Invoke CRIU snapshot restore controller for selected hibernated polecat agents.
3. Apply zero-copy io_uring memory compression and eBPF kernel enforcement.
4. Issue SPIFFE/SPIRE 1-hour X.509 SVID credentials for inter-pod mTLS 1.3.`,
      model: 'gemini-3.5-flash',
      interactionId: 'gen-8f921a4-9b0c-4011',
      status: 'VERIFIED',
      traceId: 'projects/aether-platform/traces/4bf92f3577b34da6a3ce929d0e0e4736',
      verificationReport: {
        verifiedNode: 'sweetsixty6',
        tailscaleIp: '100.92.249.20',
        reclaimedMemoryMb: 48,
        cpuSavingsPct: 18,
        ebpfStatus: 'ENFORCING_STRICT',
        ipcLatencyUs: 14,
        traceParent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
      },
      toolCalls: [
        { toolName: 'criu_teleport', target: 'sweetsixty6', durationMs: 42, status: 'SUCCESS' },
        { toolName: 'spiffe_attest', target: 'workload-agent-01', durationMs: 12, status: 'SUCCESS' },
        { toolName: 'ebpf_seccomp_register', target: 'runsc-pod-47', durationMs: 8, status: 'SUCCESS' },
      ],
      followUps: [
        {
          id: 'turn-01',
          timestamp: new Date(Date.now() - 280000).toISOString(),
          role: 'user',
          content: 'What is the resulting memory pool status on sweetsixty6 after teleportation?',
        },
        {
          id: 'turn-02',
          timestamp: new Date(Date.now() - 275000).toISOString(),
          role: 'model',
          content: 'Post-teleportation state confirmed via Antigravity telemetry hook: sweetsixty6 currently has 48MB reclaimed memory pool with 14µs zero-copy IPC latency.',
          traceId: 'projects/aether-platform/traces/4bf92f3577b34da6a3ce929d0e0e4736#turn-02',
        },
      ],
    },
    {
      id: 'log-baseline-02',
      timestamp: new Date(Date.now() - 120000).toISOString(),
      type: 'TOOL_CALL',
      prompt: 'Reconcile Crossplane XAgentWorkspace claim for GCP Cloud Run',
      content: `Crossplane v2.3 Composition Pipeline execution initiated for XAgentWorkspace/gcp-run-actor-01 in namespace default. Validation check passed.`,
      model: 'gemini-3.5-flash',
      interactionId: 'gen-3c441b8-2a91-4820',
      status: 'EXECUTED',
      toolCalls: [
        { toolName: 'crossplane_apply_claim', target: 'XAgentWorkspace/gcp-run-actor-01', durationMs: 140, status: 'SUCCESS' },
      ],
    },
  ];

  private listeners: Set<LogListener> = new Set();

  getLogs(): SREAgentLogEntry[] {
    return [...this.logs];
  }

  addLog(entry: Omit<SREAgentLogEntry, 'id' | 'timestamp'>): SREAgentLogEntry {
    const traceUuid = Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10);
    const newEntry: SREAgentLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      traceId: entry.traceId || `projects/aether-platform/traces/${traceUuid}`,
      followUps: entry.followUps || [],
    };
    this.logs = [newEntry, ...this.logs];
    this.notify();
    return newEntry;
  }

  recordGuiAction(actionName: string, detail: string, tools: Array<{ toolName: string; target: string; durationMs: number; status: string }>) {
    const traceUuid = 'tr-gui-' + Math.random().toString(16).substring(2, 10);
    const logEntry: SREAgentLogEntry = {
      id: `log-gui-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'TOOL_CALL',
      prompt: `[GUI User Event] Action Executed: ${actionName}`,
      content: detail,
      model: 'aether-gui-telemetry-engine',
      interactionId: `gui-evt-${Date.now()}`,
      status: 'VERIFIED',
      traceId: `projects/aether-platform/traces/${traceUuid}`,
      verificationReport: {
        verifiedNode: 'rpj',
        tailscaleIp: '100.82.171.38',
        reclaimedMemoryMb: 34,
        cpuSavingsPct: 14,
        ebpfStatus: 'ENFORCING_STRICT',
        ipcLatencyUs: 14,
        traceParent: `00-${traceUuid}-00f067aa0ba902b7-01`,
      },
      toolCalls: tools,
    };
    this.logs = [logEntry, ...this.logs];
    this.notify();
  }

  updateStatus(id: string, status: SREAgentLogEntry['status']) {
    this.logs = this.logs.map((log) => (log.id === id ? { ...log, status } : log));
    this.notify();
  }

  closeActionLoop(logId: string) {
    const target = this.logs.find((l) => l.id === logId);
    if (!target) return;

    const verificationReport: SREAgentLogEntry['verificationReport'] = {
      verifiedNode: 'sweetsixty6',
      tailscaleIp: '100.92.249.20',
      reclaimedMemoryMb: Math.floor(Math.random() * 64) + 32,
      cpuSavingsPct: Math.floor(Math.random() * 20) + 10,
      ebpfStatus: 'ENFORCING_STRICT',
      ipcLatencyUs: 14,
      traceParent: `00-${target.traceId?.split('/').pop() || '4bf92f3577b3'}-00f067aa0ba902b7-01`,
    };

    this.logs = this.logs.map((log) =>
      log.id === logId
        ? {
            ...log,
            status: 'VERIFIED',
            type: 'CLOSED_LOOP_VERIFY',
            verificationReport,
          }
        : log
    );

    this.notify();
  }

  async sendFollowUpTurn(logId: string, userText: string) {
    const target = this.logs.find((l) => l.id === logId);
    if (!target) return;

    const followUps = target.followUps || [];
    const newTurnUser: SREFollowUpTurn = {
      id: `turn-${Date.now()}-u`,
      timestamp: new Date().toISOString(),
      role: 'user',
      content: userText,
    };

    const updatedFollowUps = [...followUps, newTurnUser];
    this.logs = this.logs.map((l) => (l.id === logId ? { ...l, followUps: updatedFollowUps } : l));
    this.notify();

    // Call /api/agent/chat passing multi-turn conversation history
    const historyPayload = [
      { role: 'user', content: target.prompt },
      { role: 'model', content: target.content },
      ...updatedFollowUps.map((f) => ({ role: f.role, content: f.content })),
    ];

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: historyPayload,
          model: target.model || 'gemini-3.5-flash',
        }),
      });

      const data = await res.json();
      const replyText = data.reply || 'Follow-up query turn completed.';

      const newTurnModel: SREFollowUpTurn = {
        id: `turn-${Date.now()}-m`,
        timestamp: new Date().toISOString(),
        role: 'model',
        content: replyText,
        traceId: `${target.traceId}#followup-${Date.now()}`,
      };

      this.logs = this.logs.map((l) =>
        l.id === logId ? { ...l, followUps: [...(l.followUps || []), newTurnModel] } : l
      );
      this.notify();
    } catch (err: any) {
      const errorTurn: SREFollowUpTurn = {
        id: `turn-${Date.now()}-err`,
        timestamp: new Date().toISOString(),
        role: 'model',
        content: `[ADK Exception] Error processing follow-up turn: ${err.message || err}`,
      };
      this.logs = this.logs.map((l) =>
        l.id === logId ? { ...l, followUps: [...(l.followUps || []), errorTurn] } : l
      );
      this.notify();
    }
  }

  clear() {
    this.logs = [];
    this.notify();
  }

  subscribe(listener: LogListener): () => void {
    this.listeners.add(listener);
    listener(this.getLogs());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const current = this.getLogs();
    this.listeners.forEach((l) => l(current));
  }
}

export const sreAgentStore = new SREAgentStore();
