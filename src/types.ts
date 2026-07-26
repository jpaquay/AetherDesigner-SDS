export interface Component {
  id: string;
  name: string;
  type: string;
  owner: string;
  lifecycle: string;
  status: 'healthy' | 'degraded' | 'failed';
  namespace?: string;
  vulnerabilities: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    list: { id: string; severity: 'critical' | 'high' | 'medium' | 'low'; description: string }[];
  };
  buildReport: {
    provenance: string;
    slsaLevel: number;
    reproducible: boolean;
    builtBy: string;
    timestamp: string;
  };
  crypto: {
    signatureStatus: 'verified' | 'unverified';
    signedBy: string;
    hash: string;
    keyId: string;
  };
}

export interface Deployment {
  id: string;
  component: string;
  environment: string;
  provider: 'gcp' | 'aws' | 'azure' | 'k3s' | 'local';
  status: 'success' | 'running' | 'failed';
  timestamp: string;
  namespace?: string;
}

export interface InfraResource {
  id: string;
  name: string;
  provider: 'gcp' | 'aws' | 'azure' | 'k3s' | 'local';
  type: string;
  status: string;
}

export interface AgentMessage {
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

// Substrate & AX Integration Types
export interface SubstrateActor {
  id: string;
  name: string;
  status: 'active' | 'suspended' | 'hibernated' | 'terminated';
  runtime: 'gvisor' | 'runc' | 'default';
  nodeAffinity: string;
  memoryMb: number;
  cpuMillicores: number;
  snapshotId?: string;
  lastTeleportMs?: number;
  beadId?: string;
}

export interface AXEvent {
  id: string;
  type: 'WorkspaceProvision_Started' | 'WorkspaceProvision_Completed' | 'AgentExecution_Started' | 'AgentExecution_Completed' | 'AgentExecution_Failed' | 'Snapshot_Created' | 'Snapshot_Restored' | 'Pipeline_Resumed';
  actorId: string;
  timestamp: string;
  payload: Record<string, unknown>;
  controllerId: string;
}

export interface AXControllerStatus {
  id: string;
  isLeader: boolean;
  leaseExpiresAt: string;
  nodeId: string;
  eventLogSize: number;
  activeActors: number;
}

export interface HermesSession {
  session_id: string;
  title: string;
  message_count: number;
  user_message_count: number;
  model: string;
  model_provider: string;
  updated_at: number;
  is_streaming: boolean;
  source_label: string;
  profile: string;
  pinned: boolean;
  archived: boolean;
  estimated_cost: number;
  cache_hit_percent: number;
}

export interface HermesMessage {
  role: 'user' | 'assistant' | 'tool';
  content: string;
  timestamp?: number;
}

export interface TowerNode {
  id: string;
  name: string;
  uptime: number;
  load: string;
  mem_total: number;
  mem_used: number;
  disk_total: number;
  disk_used: number;
  io_wait: string;
  temp: string;
  throttled: string;
  k3s_status: string;
  cpu_cores: number;
  status: 'online' | 'offline';
  connected_ip: string;
}
