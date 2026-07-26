import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { HermesSession, HermesMessage, TowerNode } from '@/src/types';
import {
  BrainCircuit, MessageSquare, RefreshCw, ExternalLink, Bot, User,
  Wrench, Thermometer, MemoryStick, Server, Wifi, AlertTriangle,
  Activity, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatRelativeTime(unixTs: number): string {
  const diff = Math.floor(Date.now() / 1000) - unixTs;
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  if (d > 0) return `${d}d ${h}h`;
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function parseLoadFirst(load: string): string {
  return load.split(' ')[0] ?? load;
}

function getTempColor(temp: string): string {
  const t = parseFloat(temp);
  if (isNaN(t)) return 'text-text-secondary';
  if (t >= 75) return 'text-red-500';
  if (t >= 70) return 'text-amber-400';
  return 'text-emerald-500';
}

function memPercent(used: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((used / total) * 100);
}

function isControlPlane(name: string): boolean {
  return name.toLowerCase().includes('sixty') || name.toLowerCase().includes('sweet');
}

// ─── Session Card ─────────────────────────────────────────────────────────────

const SessionCard = memo(({
  session,
  isActive,
  onClick,
}: {
  session: HermesSession;
  isActive: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={[
      'w-full text-left p-3 rounded-lg border transition-all duration-150',
      isActive
        ? 'bg-accent/10 border-accent/40 text-text-primary'
        : 'bg-bg-primary border-border-color hover:bg-bg-tertiary hover:border-border-color/80 text-text-secondary hover:text-text-primary',
    ].join(' ')}
  >
    <div className="flex items-start justify-between gap-2 mb-1.5">
      <span className="text-sm font-semibold leading-snug text-text-primary line-clamp-1 flex-1">
        {session.title || 'Untitled Session'}
      </span>
      {session.is_streaming && (
        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-emerald-500 animate-pulse mt-1" title="Streaming" />
      )}
    </div>
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20">
        {session.model.split('/').pop()}
      </span>
      <span className={[
        'text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border',
        session.source_label === 'CLI'
          ? 'bg-violet-500/10 text-violet-400 border-violet-500/20'
          : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      ].join(' ')}>
        {session.source_label}
      </span>
      <span className="text-[9px] font-mono text-text-secondary flex items-center gap-0.5">
        <MessageSquare size={9} />
        {session.message_count}
      </span>
      <span className="text-[9px] font-mono text-text-secondary ml-auto flex items-center gap-0.5">
        <Clock size={9} />
        {formatRelativeTime(session.updated_at)}
      </span>
    </div>
  </button>
));
SessionCard.displayName = 'SessionCard';

// ─── Message Item ─────────────────────────────────────────────────────────────

const HermesMessageItem = memo(({ msg }: { msg: HermesMessage }) => {
  const [toolExpanded, setToolExpanded] = useState(false);

  if (msg.role === 'tool') {
    return (
      <div className="my-2">
        <button
          onClick={() => setToolExpanded(v => !v)}
          className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-text-secondary hover:text-accent transition-colors px-2 py-1 rounded border border-border-color bg-bg-tertiary cursor-pointer"
        >
          <Wrench size={10} />
          Tool Call {toolExpanded ? '▲' : '▼'}
        </button>
        {toolExpanded && (
          <pre className="mt-1 p-3 rounded-lg bg-bg-tertiary border border-border-color text-[11px] font-mono text-text-secondary overflow-x-auto whitespace-pre-wrap break-all">
            {msg.content}
          </pre>
        )}
      </div>
    );
  }

  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-7 h-7 rounded flex items-center justify-center flex-shrink-0 ${
        isUser
          ? 'bg-accent text-white shadow-sm'
          : 'bg-bg-tertiary border border-border-color text-text-primary'
      }`}>
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>
      <div className={`max-w-[82%] p-3 rounded-lg text-sm leading-relaxed shadow-sm glass-effect ${
        isUser
          ? 'bg-accent text-white'
          : 'bg-bg-secondary text-text-primary border border-border-color'
      }`}>
        <div className="whitespace-pre-wrap font-sans">{msg.content}</div>
        {msg.timestamp && (
          <div className={`mt-1.5 text-[10px] font-mono ${isUser ? 'text-white/60' : 'text-text-secondary opacity-60'}`}>
            {new Date(msg.timestamp * 1000).toLocaleTimeString()}
          </div>
        )}
      </div>
    </motion.div>
  );
});
HermesMessageItem.displayName = 'HermesMessageItem';

// ─── Tower Node Card ──────────────────────────────────────────────────────────

const TowerNodeCard = memo(({ node, index }: { node: TowerNode; index: number }) => {
  const memPct = memPercent(node.mem_used, node.mem_total);
  const diskPct = memPercent(node.disk_used, node.disk_total);
  const isOnline = node.status === 'online';
  const isThrottled = node.throttled !== '0x0' && node.throttled !== '';
  const tempColor = getTempColor(node.temp);
  const isCP = isControlPlane(node.name);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className={[
        'bg-bg-secondary rounded-xl p-4 border-2 transition-colors relative overflow-hidden',
        isOnline ? 'border-emerald-500/40' : 'border-red-500/50',
      ].join(' ')}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Server size={14} className={isOnline ? 'text-emerald-500' : 'text-red-500'} />
            <span className="text-sm font-bold text-text-primary font-mono">{node.name}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={[
              'text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border font-mono',
              isCP
                ? 'bg-accent/10 text-accent border-accent/30'
                : 'bg-bg-tertiary text-text-secondary border-border-color',
            ].join(' ')}>
              {isCP ? 'control-plane' : 'worker'}
            </span>
            {isThrottled && (
              <span className="flex items-center gap-0.5 text-[9px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1 py-0.5 rounded">
                <AlertTriangle size={9} />
                THROTTLED
              </span>
            )}
          </div>
        </div>
        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5 ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
      </div>

      {/* Metrics */}
      <div className="space-y-2">
        {/* Temperature */}
        <div className="flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1 text-text-secondary font-mono">
            <Thermometer size={11} /> Temp
          </span>
          <span className={`font-mono font-bold ${tempColor}`}>
            {node.temp !== '' ? `${node.temp}°C` : 'N/A'}
          </span>
        </div>

        {/* Memory bar */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="flex items-center gap-1 text-text-secondary font-mono">
              <MemoryStick size={11} /> RAM
            </span>
            <span className="font-mono text-text-primary">{node.mem_used}M / {node.mem_total}M</span>
          </div>
          <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                memPct > 85 ? 'bg-red-500' : memPct > 70 ? 'bg-amber-400' : 'bg-emerald-500'
              }`}
              style={{ width: `${memPct}%` }}
            />
          </div>
        </div>

        {/* Disk bar */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="flex items-center gap-1 text-text-secondary font-mono">
              <Activity size={11} /> Disk
            </span>
            <span className="font-mono text-text-primary">{node.disk_used}G / {node.disk_total}G</span>
          </div>
          <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                diskPct > 85 ? 'bg-red-500' : diskPct > 70 ? 'bg-amber-400' : 'bg-accent/70'
              }`}
              style={{ width: `${diskPct}%` }}
            />
          </div>
        </div>

        {/* Load + k3s */}
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono text-text-secondary">
            Load: <span className="text-text-primary font-bold">{parseLoadFirst(node.load)}</span>
          </span>
          <span className="flex items-center gap-1 font-mono">
            <span className={`w-1.5 h-1.5 rounded-full ${node.k3s_status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <span className={node.k3s_status === 'active' ? 'text-emerald-500' : 'text-red-500'}>k3s</span>
          </span>
        </div>

        {/* IP + uptime */}
        <div className="flex items-center justify-between text-[10px] text-text-secondary font-mono pt-1 border-t border-border-color/40">
          <span className="flex items-center gap-1"><Wifi size={10} />{node.connected_ip || '—'}</span>
          <span>up {formatUptime(node.uptime)}</span>
        </div>
      </div>
    </motion.div>
  );
});
TowerNodeCard.displayName = 'TowerNodeCard';

// ─── Main Agents View ─────────────────────────────────────────────────────────

export function Agents() {
  const [sessions, setSessions] = useState<HermesSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  const [selectedSession, setSelectedSession] = useState<HermesSession | null>(null);
  const [messages, setMessages] = useState<HermesMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [nodes, setNodes] = useState<TowerNode[]>([]);
  const [towerLoading, setTowerLoading] = useState(true);
  const [towerError, setTowerError] = useState<string | null>(null);
  const [towerLastUpdated, setTowerLastUpdated] = useState<Date | null>(null);
  const towerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch sessions
  const fetchSessions = useCallback(async () => {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const resp = await fetch('/api/agent/sessions');
      if (resp.status === 401 || resp.status === 403) {
        setSessionsError('auth_required');
        return;
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json() as { sessions: HermesSession[] };
      setSessions(data.sessions ?? []);
    } catch (err: any) {
      setSessionsError(err.message ?? 'Failed to load sessions');
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  // Fetch messages for selected session
  const fetchMessages = useCallback(async (sessionId: string) => {
    setMessagesLoading(true);
    setMessagesError(null);
    try {
      const resp = await fetch(`/api/agent/session/${sessionId}/messages?limit=50`);
      if (resp.status === 401 || resp.status === 403) {
        setMessagesError('auth_required');
        return;
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json() as { messages: HermesMessage[] };
      setMessages(data.messages ?? []);
    } catch (err: any) {
      setMessagesError(err.message ?? 'Failed to load messages');
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSelectSession = useCallback((session: HermesSession) => {
    setSelectedSession(session);
    setMessages([]);
    fetchMessages(session.session_id);
  }, [fetchMessages]);

  // Fetch tower status
  const fetchTower = useCallback(async () => {
    setTowerError(null);
    try {
      const resp = await fetch('/api/tower/status');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json() as TowerNode[];
      setNodes(Array.isArray(data) ? data : []);
      setTowerLastUpdated(new Date());
    } catch (err: any) {
      setTowerError(err.message ?? 'Control Tower unreachable');
    } finally {
      setTowerLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTower();
    towerIntervalRef.current = setInterval(fetchTower, 30000);
    return () => {
      if (towerIntervalRef.current) clearInterval(towerIntervalRef.current);
    };
  }, [fetchTower]);

  const AuthLink = () => (
    <a
      href="https://sweetsixty6.gannet-justitia.ts.net/hermes"
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider rounded-lg border border-accent/40 bg-accent/5 text-accent hover:bg-accent/15 transition-all"
    >
      <ExternalLink size={11} />
      Open Hermes
    </a>
  );

  return (
    <div className="h-screen flex flex-col bg-bg-primary text-text-primary overflow-hidden">

      {/* Header */}
      <div className="h-20 border-b border-border-color flex justify-between items-center bg-bg-secondary transition-colors duration-300 flex-shrink-0 px-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded flex items-center justify-center">
            <BrainCircuit size={22} className="text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-text-primary">HERMES &amp; CONTROL TOWER</h2>
            <p className="text-[10px] text-text-secondary uppercase tracking-widest font-mono font-bold">
              AI Session Monitor &middot; Cluster Telemetry
            </p>
          </div>
        </div>
        <a
          href="https://sweetsixty6.gannet-justitia.ts.net/hermes"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider rounded-lg border border-accent/40 bg-accent/5 text-accent hover:bg-accent/15 transition-all"
        >
          <ExternalLink size={13} />
          Open in Hermes
        </a>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">

        {/* LEFT: Session list (1/3) */}
        <div className="w-1/3 border-r border-border-color flex flex-col bg-bg-secondary">
          <div className="px-4 py-3 border-b border-border-color flex items-center justify-between flex-shrink-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-text-secondary flex items-center gap-1.5">
              <MessageSquare size={12} />
              Sessions
              {sessions.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-accent/10 text-accent rounded font-bold">
                  {sessions.length}
                </span>
              )}
            </span>
            <button
              onClick={fetchSessions}
              title="Refresh sessions"
              className="p-1 rounded hover:bg-bg-tertiary text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              <RefreshCw size={13} className={sessionsLoading ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {sessionsLoading ? (
              <div className="flex items-center justify-center h-32 text-text-secondary">
                <RefreshCw size={18} className="animate-spin mr-2" />
                <span className="text-sm font-mono">Loading sessions&hellip;</span>
              </div>
            ) : sessionsError === 'auth_required' ? (
              <div className="flex flex-col items-center justify-center h-48 gap-4 text-center px-4">
                <BrainCircuit size={36} className="text-text-secondary/40" />
                <p className="text-xs text-text-secondary leading-relaxed">
                  Hermes session required &mdash; open Hermes directly to authenticate.
                </p>
                <AuthLink />
              </div>
            ) : sessionsError ? (
              <div className="flex flex-col items-center justify-center h-32 gap-2 text-center px-4">
                <AlertTriangle size={24} className="text-amber-400" />
                <p className="text-xs text-text-secondary">{sessionsError}</p>
                <button onClick={fetchSessions} className="text-[11px] text-accent hover:underline font-mono cursor-pointer">
                  Retry
                </button>
              </div>
            ) : sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 gap-2 text-center px-4">
                <MessageSquare size={24} className="text-text-secondary/40" />
                <p className="text-xs text-text-secondary font-mono">No sessions found</p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {sessions.map((s) => (
                  <motion.div
                    key={s.session_id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SessionCard
                      session={s}
                      isActive={selectedSession?.session_id === s.session_id}
                      onClick={() => handleSelectSession(s)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* RIGHT: Messages + Control Tower (2/3) */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* TOP: Message Viewer */}
          <div className="flex-1 flex flex-col overflow-hidden border-b border-border-color">
            <div className="px-5 py-3 border-b border-border-color bg-bg-secondary flex items-center justify-between flex-shrink-0">
              {selectedSession ? (
                <div className="flex items-center gap-2 min-w-0">
                  <Bot size={16} className="text-accent flex-shrink-0" />
                  <span className="text-sm font-bold text-text-primary truncate">{selectedSession.title || 'Untitled'}</span>
                  <span className="text-[9px] font-mono text-text-secondary flex-shrink-0">
                    &middot; {selectedSession.message_count} messages
                  </span>
                </div>
              ) : (
                <span className="text-sm text-text-secondary font-mono">No session selected</span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {!selectedSession ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-bg-tertiary border border-border-color flex items-center justify-center">
                    <BrainCircuit size={32} className="text-text-secondary/40" />
                  </div>
                  <p className="text-sm text-text-secondary font-mono">Select a session to view messages</p>
                </div>
              ) : messagesLoading ? (
                <div className="flex items-center justify-center h-32">
                  <RefreshCw size={18} className="animate-spin text-accent mr-2" />
                  <span className="text-sm font-mono text-text-secondary">Loading messages&hellip;</span>
                </div>
              ) : messagesError === 'auth_required' ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
                  <BrainCircuit size={32} className="text-text-secondary/40" />
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Hermes session required. Open Hermes directly to authenticate, then return here.
                  </p>
                  <AuthLink />
                </div>
              ) : messagesError ? (
                <div className="flex flex-col items-center justify-center h-32 gap-2">
                  <AlertTriangle size={24} className="text-amber-400" />
                  <p className="text-xs text-text-secondary">{messagesError}</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-32">
                  <p className="text-sm text-text-secondary font-mono">No messages in this session</p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => (
                    <HermesMessageItem key={i} msg={msg} />
                  ))}
                </AnimatePresence>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
