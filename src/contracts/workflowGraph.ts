import type { EdgeData, FilterType, LayerId, NodeData } from '../types.ts';

export const WORKFLOW_GRAPH_SCHEMA_VERSION = '1.0.0' as const;
export const WORKFLOW_GRAPH_SCHEMA_ID =
  'https://flow.netdev.be/schemas/workflow-graph/v1.0.0.schema.json' as const;
export const WORKFLOW_GRAPH_SCHEMA_SHA256 =
  'e05a2aba4009fb66803d389be2a443e7b676bc82d7f17166b3793e9a7fb445b9' as const;

export type WorkflowEdgeKindV1 =
  | 'default'
  | 'success'
  | 'warning'
  | 'neutral'
  | 'error';

export type WorkflowEdgeStyleV1 = 'SOLID' | 'DOTTED' | 'DASHED';

export interface WorkflowPointV1 {
  x: number;
  y: number;
}

export interface WorkflowNodeV1 {
  id: string;
  type: string;
  label: string;
  position: WorkflowPointV1;
  layer?: number;
  categories?: string[];
  description?: string;
  icon?: string;
  statusBadges?: string[];
  docsUrl?: string;
  data?: Record<string, unknown>;
}

export interface WorkflowEdgeV1 {
  id: string;
  source: string;
  target: string;
  label?: string;
  kind?: WorkflowEdgeKindV1;
  style?: WorkflowEdgeStyleV1;
  animated?: boolean;
  showArrow?: boolean;
  routeHint?: string;
  data?: Record<string, unknown>;
}

export interface WorkflowViewportV1 {
  x: number;
  y: number;
  zoom: number;
}

export interface WorkflowMetadataV1 {
  sourceApp: string;
  createdAt: string;
  updatedAt?: string;
  author?: string;
  tags?: string[];
  upstreamCommit?: string;
}

export interface WorkflowGraphV1 {
  schemaVersion: typeof WORKFLOW_GRAPH_SCHEMA_VERSION;
  id: string;
  title?: string;
  description?: string;
  nodes: WorkflowNodeV1[];
  edges: WorkflowEdgeV1[];
  viewport: WorkflowViewportV1;
  metadata: WorkflowMetadataV1;
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface DesignerToWorkflowOptions {
  id?: string;
  title?: string;
  description?: string;
  sourceApp?: string;
  createdAt?: string;
  viewport?: WorkflowViewportV1;
}

const ROOT_KEYS = new Set([
  'schemaVersion',
  'id',
  'title',
  'description',
  'nodes',
  'edges',
  'viewport',
  'metadata',
]);

const POINT_KEYS = new Set(['x', 'y']);

const NODE_KEYS = new Set([
  'id',
  'type',
  'label',
  'position',
  'layer',
  'categories',
  'description',
  'icon',
  'statusBadges',
  'docsUrl',
  'data',
]);

const EDGE_KEYS = new Set([
  'id',
  'source',
  'target',
  'label',
  'kind',
  'style',
  'animated',
  'showArrow',
  'routeHint',
  'data',
]);

const VIEWPORT_KEYS = new Set(['x', 'y', 'zoom']);

const METADATA_KEYS = new Set([
  'sourceApp',
  'createdAt',
  'updatedAt',
  'author',
  'tags',
  'upstreamCommit',
]);

const EDGE_KINDS: ReadonlySet<string> = new Set<WorkflowEdgeKindV1>([
  'default',
  'success',
  'warning',
  'neutral',
  'error',
]);

const EDGE_STYLES: ReadonlySet<string> = new Set<WorkflowEdgeStyleV1>([
  'SOLID',
  'DOTTED',
  'DASHED',
]);

const VALID_FILTERS: ReadonlySet<string> = new Set<FilterType>([
  'All Views',
  'Zero-Trust Perimeter',
  'Smart SDLC AI Workflows',
  'Shift-Left Security',
  'SLSA Supply Chain',
  'Binary Auth Policy',
]);

const UPSTREAM_COMMIT_RE = /^[0-9a-f]{7,40}$/;
const ISO_DATE_TIME_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidIsoDateTime(value: string): boolean {
  if (!ISO_DATE_TIME_RE.test(value)) {
    return false;
  }
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) {
    return false;
  }
  const [datePart] = value.split('T');
  const [yearStr, monthStr, dayStr] = datePart.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function rejectUnknownKeys(
  obj: Record<string, unknown>,
  allowed: ReadonlySet<string>,
  basePath: string,
  issues: ValidationIssue[],
): void {
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      issues.push({
        path: basePath ? `${basePath}.${key}` : key,
        message: `Unknown property "${key}" is not allowed`,
      });
    }
  }
}

function checkString(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  opts: { minLength?: number; maxLength?: number; pattern?: RegExp; dateTime?: boolean } = {},
): value is string {
  if (typeof value !== 'string') {
    issues.push({ path, message: 'Expected string' });
    return false;
  }
  if (opts.minLength !== undefined && value.length < opts.minLength) {
    issues.push({ path, message: `String length must be >= ${opts.minLength}` });
  }
  if (opts.maxLength !== undefined && value.length > opts.maxLength) {
    issues.push({ path, message: `String length must be <= ${opts.maxLength}` });
  }
  if (opts.pattern !== undefined && !opts.pattern.test(value)) {
    issues.push({ path, message: `String does not match pattern ${opts.pattern}` });
  }
  if (opts.dateTime && !isValidIsoDateTime(value)) {
    issues.push({ path, message: 'Expected valid ISO 8601 date-time string' });
  }
  return true;
}

function checkStringArray(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!Array.isArray(value)) {
    issues.push({ path, message: 'Expected array of strings' });
    return;
  }
  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== 'string') {
      issues.push({ path: `${path}[${i}]`, message: 'Expected string' });
    }
  }
}

function validatePoint(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!isPlainObject(value)) {
    issues.push({ path, message: 'Expected object' });
    return;
  }
  rejectUnknownKeys(value, POINT_KEYS, path, issues);
  if (!('x' in value) || !isFiniteNumber(value.x)) {
    issues.push({ path: `${path}.x`, message: 'Expected finite number' });
  }
  if (!('y' in value) || !isFiniteNumber(value.y)) {
    issues.push({ path: `${path}.y`, message: 'Expected finite number' });
  }
}

function validateNode(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): string | null {
  if (!isPlainObject(value)) {
    issues.push({ path, message: 'Expected object' });
    return null;
  }
  rejectUnknownKeys(value, NODE_KEYS, path, issues);

  let nodeId: string | null = null;
  if (!('id' in value)) {
    issues.push({ path: `${path}.id`, message: 'Required property is missing' });
  } else if (checkString(value.id, `${path}.id`, issues, { minLength: 1, maxLength: 128 })) {
    nodeId = value.id;
  }

  if (!('type' in value)) {
    issues.push({ path: `${path}.type`, message: 'Required property is missing' });
  } else {
    checkString(value.type, `${path}.type`, issues, { minLength: 1, maxLength: 64 });
  }

  if (!('label' in value)) {
    issues.push({ path: `${path}.label`, message: 'Required property is missing' });
  } else {
    checkString(value.label, `${path}.label`, issues, { minLength: 1, maxLength: 200 });
  }

  if (!('position' in value)) {
    issues.push({ path: `${path}.position`, message: 'Required property is missing' });
  } else {
    validatePoint(value.position, `${path}.position`, issues);
  }

  if ('layer' in value && value.layer !== undefined) {
    if (typeof value.layer !== 'number' || !Number.isInteger(value.layer)) {
      issues.push({ path: `${path}.layer`, message: 'Expected integer' });
    } else if (value.layer < 1 || value.layer > 10) {
      issues.push({ path: `${path}.layer`, message: 'Integer must be between 1 and 10' });
    }
  }

  if ('categories' in value && value.categories !== undefined) {
    checkStringArray(value.categories, `${path}.categories`, issues);
  }

  if ('description' in value && value.description !== undefined) {
    checkString(value.description, `${path}.description`, issues, { maxLength: 2000 });
  }

  if ('icon' in value && value.icon !== undefined) {
    checkString(value.icon, `${path}.icon`, issues, { maxLength: 128 });
  }

  if ('statusBadges' in value && value.statusBadges !== undefined) {
    checkStringArray(value.statusBadges, `${path}.statusBadges`, issues);
  }

  if ('docsUrl' in value && value.docsUrl !== undefined) {
    checkString(value.docsUrl, `${path}.docsUrl`, issues, { maxLength: 1024 });
  }

  if ('data' in value && value.data !== undefined && !isPlainObject(value.data)) {
    issues.push({ path: `${path}.data`, message: 'Expected object' });
  }

  return nodeId;
}

function validateEdge(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): { id: string | null; source: string | null; target: string | null } {
  if (!isPlainObject(value)) {
    issues.push({ path, message: 'Expected object' });
    return { id: null, source: null, target: null };
  }
  rejectUnknownKeys(value, EDGE_KEYS, path, issues);

  let id: string | null = null;
  let source: string | null = null;
  let target: string | null = null;

  if (!('id' in value)) {
    issues.push({ path: `${path}.id`, message: 'Required property is missing' });
  } else if (checkString(value.id, `${path}.id`, issues, { minLength: 1, maxLength: 128 })) {
    id = value.id;
  }

  if (!('source' in value)) {
    issues.push({ path: `${path}.source`, message: 'Required property is missing' });
  } else if (checkString(value.source, `${path}.source`, issues, { minLength: 1, maxLength: 128 })) {
    source = value.source;
  }

  if (!('target' in value)) {
    issues.push({ path: `${path}.target`, message: 'Required property is missing' });
  } else if (checkString(value.target, `${path}.target`, issues, { minLength: 1, maxLength: 128 })) {
    target = value.target;
  }

  if ('label' in value && value.label !== undefined) {
    checkString(value.label, `${path}.label`, issues, { maxLength: 1000 });
  }

  if ('kind' in value && value.kind !== undefined) {
    if (typeof value.kind !== 'string' || !EDGE_KINDS.has(value.kind)) {
      issues.push({
        path: `${path}.kind`,
        message: 'Expected one of: default, success, warning, neutral, error',
      });
    }
  }

  if ('style' in value && value.style !== undefined) {
    if (typeof value.style !== 'string' || !EDGE_STYLES.has(value.style)) {
      issues.push({
        path: `${path}.style`,
        message: 'Expected one of: SOLID, DOTTED, DASHED',
      });
    }
  }

  if ('animated' in value && value.animated !== undefined && typeof value.animated !== 'boolean') {
    issues.push({ path: `${path}.animated`, message: 'Expected boolean' });
  }

  if ('showArrow' in value && value.showArrow !== undefined && typeof value.showArrow !== 'boolean') {
    issues.push({ path: `${path}.showArrow`, message: 'Expected boolean' });
  }

  if ('routeHint' in value && value.routeHint !== undefined) {
    checkString(value.routeHint, `${path}.routeHint`, issues, { maxLength: 64 });
  }

  if ('data' in value && value.data !== undefined && !isPlainObject(value.data)) {
    issues.push({ path: `${path}.data`, message: 'Expected object' });
  }

  return { id, source, target };
}

function validateViewport(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!isPlainObject(value)) {
    issues.push({ path, message: 'Expected object' });
    return;
  }
  rejectUnknownKeys(value, VIEWPORT_KEYS, path, issues);

  if (!('x' in value) || !isFiniteNumber(value.x)) {
    issues.push({ path: `${path}.x`, message: 'Expected finite number' });
  }
  if (!('y' in value) || !isFiniteNumber(value.y)) {
    issues.push({ path: `${path}.y`, message: 'Expected finite number' });
  }
  if (!('zoom' in value) || !isFiniteNumber(value.zoom)) {
    issues.push({ path: `${path}.zoom`, message: 'Expected finite number' });
  } else if (value.zoom <= 0 || value.zoom > 100) {
    issues.push({
      path: `${path}.zoom`,
      message: 'Zoom must be > 0 and <= 100',
    });
  }
}

function validateMetadata(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!isPlainObject(value)) {
    issues.push({ path, message: 'Expected object' });
    return;
  }
  rejectUnknownKeys(value, METADATA_KEYS, path, issues);

  if (!('sourceApp' in value)) {
    issues.push({ path: `${path}.sourceApp`, message: 'Required property is missing' });
  } else {
    checkString(value.sourceApp, `${path}.sourceApp`, issues, { minLength: 1, maxLength: 64 });
  }

  if (!('createdAt' in value)) {
    issues.push({ path: `${path}.createdAt`, message: 'Required property is missing' });
  } else {
    checkString(value.createdAt, `${path}.createdAt`, issues, {
      minLength: 10,
      maxLength: 64,
      dateTime: true,
    });
  }

  if ('updatedAt' in value && value.updatedAt !== undefined) {
    checkString(value.updatedAt, `${path}.updatedAt`, issues, {
      minLength: 10,
      maxLength: 64,
      dateTime: true,
    });
  }

  if ('author' in value && value.author !== undefined) {
    checkString(value.author, `${path}.author`, issues, { maxLength: 128 });
  }

  if ('tags' in value && value.tags !== undefined) {
    checkStringArray(value.tags, `${path}.tags`, issues);
  }

  if ('upstreamCommit' in value && value.upstreamCommit !== undefined) {
    checkString(value.upstreamCommit, `${path}.upstreamCommit`, issues, {
      pattern: UPSTREAM_COMMIT_RE,
    });
  }
}

export function validateWorkflowGraph(input: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return {
      valid: false,
      issues: [{ path: '', message: 'Expected root workflow graph object' }],
    };
  }

  rejectUnknownKeys(input, ROOT_KEYS, '', issues);

  if (!('schemaVersion' in input)) {
    issues.push({ path: 'schemaVersion', message: 'Required property is missing' });
  } else if (input.schemaVersion !== WORKFLOW_GRAPH_SCHEMA_VERSION) {
    issues.push({
      path: 'schemaVersion',
      message: `Expected schemaVersion "${WORKFLOW_GRAPH_SCHEMA_VERSION}"`,
    });
  }

  if (!('id' in input)) {
    issues.push({ path: 'id', message: 'Required property is missing' });
  } else {
    checkString(input.id, 'id', issues, { minLength: 1, maxLength: 128 });
  }

  if ('title' in input && input.title !== undefined) {
    checkString(input.title, 'title', issues, { maxLength: 200 });
  }

  if ('description' in input && input.description !== undefined) {
    checkString(input.description, 'description', issues, { maxLength: 2000 });
  }

  const nodeIds = new Set<string>();
  if (!('nodes' in input) || !Array.isArray(input.nodes)) {
    issues.push({ path: 'nodes', message: 'Required array "nodes" is missing or invalid' });
  } else {
    for (let i = 0; i < input.nodes.length; i++) {
      const nodeId = validateNode(input.nodes[i], `nodes[${i}]`, issues);
      if (nodeId !== null) {
        if (nodeIds.has(nodeId)) {
          issues.push({
            path: `nodes[${i}].id`,
            message: `Duplicate node id "${nodeId}"`,
          });
        } else {
          nodeIds.add(nodeId);
        }
      }
    }
  }

  const edgeIds = new Set<string>();
  if (!('edges' in input) || !Array.isArray(input.edges)) {
    issues.push({ path: 'edges', message: 'Required array "edges" is missing or invalid' });
  } else {
    for (let i = 0; i < input.edges.length; i++) {
      const edge = validateEdge(input.edges[i], `edges[${i}]`, issues);
      if (edge.id !== null) {
        if (edgeIds.has(edge.id)) {
          issues.push({
            path: `edges[${i}].id`,
            message: `Duplicate edge id "${edge.id}"`,
          });
        } else {
          edgeIds.add(edge.id);
        }
      }
      if (edge.source !== null && !nodeIds.has(edge.source)) {
        issues.push({
          path: `edges[${i}].source`,
          message: `Dangling edge source "${edge.source}" does not match any node id`,
        });
      }
      if (edge.target !== null && !nodeIds.has(edge.target)) {
        issues.push({
          path: `edges[${i}].target`,
          message: `Dangling edge target "${edge.target}" does not match any node id`,
        });
      }
    }
  }

  if (!('viewport' in input)) {
    issues.push({ path: 'viewport', message: 'Required property is missing' });
  } else {
    validateViewport(input.viewport, 'viewport', issues);
  }

  if (!('metadata' in input)) {
    issues.push({ path: 'metadata', message: 'Required property is missing' });
  } else {
    validateMetadata(input.metadata, 'metadata', issues);
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function isWorkflowGraphV1(input: unknown): input is WorkflowGraphV1 {
  return validateWorkflowGraph(input).valid;
}

export function designerTopologyToWorkflowGraph(
  nodes: NodeData[],
  edges: EdgeData[],
  options: DesignerToWorkflowOptions = {},
): WorkflowGraphV1 {
  const workflowNodes: WorkflowNodeV1[] = nodes.map((n) => ({
    id: n.id,
    type: 'architecture-node',
    label: n.title,
    position: { x: n.x, y: n.y },
    layer: n.layer,
    categories: [...n.categories],
    description: n.description,
    icon: n.icon,
    statusBadges: [...n.statusBadges],
    docsUrl: n.docsUrl,
    data: {
      gcpProduct: n.gcpProduct,
      payloadLabel: n.payloadLabel,
      payload: n.payload,
      ossAlternatives: n.ossAlternatives,
    },
  }));

  const workflowEdges: WorkflowEdgeV1[] = edges.map((e) => {
    const mapped: WorkflowEdgeV1 = {
      id: e.id,
      source: e.source,
      target: e.target,
      kind: e.type,
      animated: e.animated,
      showArrow: true,
    };
    if (e.label !== undefined) {
      mapped.label = e.label;
    }
    if (e.routeHint !== undefined) {
      mapped.routeHint = e.routeHint;
    }
    return mapped;
  });

  const graph: WorkflowGraphV1 = {
    schemaVersion: WORKFLOW_GRAPH_SCHEMA_VERSION,
    id: options.id ?? 'aetherdesigner-sds-topology',
    nodes: workflowNodes,
    edges: workflowEdges,
    viewport: options.viewport
      ? { x: options.viewport.x, y: options.viewport.y, zoom: options.viewport.zoom }
      : { x: 0, y: 0, zoom: 1 },
    metadata: {
      sourceApp: options.sourceApp ?? 'aetherdesigner-sds',
      createdAt: options.createdAt ?? new Date().toISOString(),
    },
  };

  if (options.title !== undefined) {
    graph.title = options.title;
  }
  if (options.description !== undefined) {
    graph.description = options.description;
  }

  return graph;
}

function toLayerId(layer: number | undefined): LayerId {
  if (layer === undefined || !Number.isFinite(layer)) {
    return 1;
  }
  const clamped = Math.min(5, Math.max(1, Math.round(layer)));
  return clamped as LayerId;
}

function toEdgeType(kind: WorkflowEdgeKindV1 | undefined): EdgeData['type'] {
  if (
    kind === 'success' ||
    kind === 'warning' ||
    kind === 'neutral' ||
    kind === 'error'
  ) {
    return kind;
  }
  return 'neutral';
}

function toRouteHint(hint: string | undefined): EdgeData['routeHint'] {
  if (hint === 'gutter-right' || hint === 'local-right') {
    return hint;
  }
  return undefined;
}

function readStringField(
  data: Record<string, unknown> | undefined,
  key: string,
): string {
  const value = data?.[key];
  return typeof value === 'string' ? value : '';
}

export function workflowGraphToDesignerTopology(
  graph: WorkflowGraphV1,
): { nodes: NodeData[]; edges: EdgeData[] } {
  const validation = validateWorkflowGraph(graph);
  if (!validation.valid) {
    const details = validation.issues
      .map((issue) => `${issue.path || '<root>'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid WorkflowGraphV1: ${details}`);
  }

  const nodes: NodeData[] = graph.nodes.map((node) => {
    const validCategories = (node.categories ?? []).filter((cat): cat is FilterType =>
      VALID_FILTERS.has(cat),
    );

    return {
      id: node.id,
      title: node.label,
      layer: toLayerId(node.layer),
      categories: validCategories.length > 0 ? validCategories : ['All Views'],
      gcpProduct: readStringField(node.data, 'gcpProduct'),
      description: node.description ?? '',
      statusBadges: node.statusBadges ? [...node.statusBadges] : [],
      payloadLabel: readStringField(node.data, 'payloadLabel'),
      payload: readStringField(node.data, 'payload'),
      x: node.position.x,
      y: node.position.y,
      icon: node.icon ?? '',
      docsUrl: node.docsUrl ?? '',
      ossAlternatives: readStringField(node.data, 'ossAlternatives'),
    };
  });

  const edges: EdgeData[] = graph.edges.map((edge) => {
    const mapped: EdgeData = {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: toEdgeType(edge.kind),
      animated: edge.animated ?? false,
    };
    if (edge.label !== undefined) {
      mapped.label = edge.label;
    }
    const routeHint = toRouteHint(edge.routeHint);
    if (routeHint !== undefined) {
      mapped.routeHint = routeHint;
    }
    return mapped;
  });

  return { nodes, edges };
}
