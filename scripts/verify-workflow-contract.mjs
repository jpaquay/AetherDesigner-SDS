import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SCHEMA_VERSION = '1.0.0';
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
const EDGE_KINDS = new Set(['default', 'success', 'warning', 'neutral', 'error']);
const EDGE_STYLES = new Set(['SOLID', 'DOTTED', 'DASHED']);
const UPSTREAM_COMMIT_RE = /^[0-9a-f]{7,40}$/;
const ISO_DATE_TIME_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidIsoDateTime(value) {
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

function rejectUnknownKeys(obj, allowed, basePath, issues) {
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      issues.push({
        path: basePath ? `${basePath}.${key}` : key,
        message: `Unknown property "${key}" is not allowed`,
      });
    }
  }
}

function checkString(value, fieldPath, issues, opts = {}) {
  if (typeof value !== 'string') {
    issues.push({ path: fieldPath, message: 'Expected string' });
    return false;
  }
  if (opts.minLength !== undefined && value.length < opts.minLength) {
    issues.push({
      path: fieldPath,
      message: `String length must be >= ${opts.minLength}`,
    });
  }
  if (opts.maxLength !== undefined && value.length > opts.maxLength) {
    issues.push({
      path: fieldPath,
      message: `String length must be <= ${opts.maxLength}`,
    });
  }
  if (opts.pattern !== undefined && !opts.pattern.test(value)) {
    issues.push({
      path: fieldPath,
      message: `String does not match pattern ${opts.pattern}`,
    });
  }
  if (opts.dateTime && !isValidIsoDateTime(value)) {
    issues.push({
      path: fieldPath,
      message: 'Expected valid ISO 8601 date-time string',
    });
  }
  return true;
}

function checkStringArray(value, fieldPath, issues) {
  if (!Array.isArray(value)) {
    issues.push({ path: fieldPath, message: 'Expected array of strings' });
    return;
  }
  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== 'string') {
      issues.push({ path: `${fieldPath}[${i}]`, message: 'Expected string' });
    }
  }
}

function validatePoint(value, fieldPath, issues) {
  if (!isPlainObject(value)) {
    issues.push({ path: fieldPath, message: 'Expected object' });
    return;
  }
  rejectUnknownKeys(value, POINT_KEYS, fieldPath, issues);
  if (!('x' in value) || !isFiniteNumber(value.x)) {
    issues.push({ path: `${fieldPath}.x`, message: 'Expected finite number' });
  }
  if (!('y' in value) || !isFiniteNumber(value.y)) {
    issues.push({ path: `${fieldPath}.y`, message: 'Expected finite number' });
  }
}

function validateNode(value, fieldPath, issues) {
  if (!isPlainObject(value)) {
    issues.push({ path: fieldPath, message: 'Expected object' });
    return null;
  }
  rejectUnknownKeys(value, NODE_KEYS, fieldPath, issues);

  let nodeId = null;
  if (!('id' in value)) {
    issues.push({ path: `${fieldPath}.id`, message: 'Required property is missing' });
  } else if (checkString(value.id, `${fieldPath}.id`, issues, { minLength: 1, maxLength: 128 })) {
    nodeId = value.id;
  }

  if (!('type' in value)) {
    issues.push({ path: `${fieldPath}.type`, message: 'Required property is missing' });
  } else {
    checkString(value.type, `${fieldPath}.type`, issues, { minLength: 1, maxLength: 64 });
  }

  if (!('label' in value)) {
    issues.push({ path: `${fieldPath}.label`, message: 'Required property is missing' });
  } else {
    checkString(value.label, `${fieldPath}.label`, issues, { minLength: 1, maxLength: 200 });
  }

  if (!('position' in value)) {
    issues.push({ path: `${fieldPath}.position`, message: 'Required property is missing' });
  } else {
    validatePoint(value.position, `${fieldPath}.position`, issues);
  }

  if ('layer' in value && value.layer !== undefined) {
    if (typeof value.layer !== 'number' || !Number.isInteger(value.layer)) {
      issues.push({ path: `${fieldPath}.layer`, message: 'Expected integer' });
    } else if (value.layer < 1 || value.layer > 10) {
      issues.push({
        path: `${fieldPath}.layer`,
        message: 'Integer must be between 1 and 10',
      });
    }
  }

  if ('categories' in value && value.categories !== undefined) {
    checkStringArray(value.categories, `${fieldPath}.categories`, issues);
  }
  if ('description' in value && value.description !== undefined) {
    checkString(value.description, `${fieldPath}.description`, issues, { maxLength: 2000 });
  }
  if ('icon' in value && value.icon !== undefined) {
    checkString(value.icon, `${fieldPath}.icon`, issues, { maxLength: 128 });
  }
  if ('statusBadges' in value && value.statusBadges !== undefined) {
    checkStringArray(value.statusBadges, `${fieldPath}.statusBadges`, issues);
  }
  if ('docsUrl' in value && value.docsUrl !== undefined) {
    checkString(value.docsUrl, `${fieldPath}.docsUrl`, issues, { maxLength: 1024 });
  }
  if ('data' in value && value.data !== undefined && !isPlainObject(value.data)) {
    issues.push({ path: `${fieldPath}.data`, message: 'Expected object' });
  }

  return nodeId;
}

function validateEdge(value, fieldPath, issues) {
  if (!isPlainObject(value)) {
    issues.push({ path: fieldPath, message: 'Expected object' });
    return { id: null, source: null, target: null };
  }
  rejectUnknownKeys(value, EDGE_KEYS, fieldPath, issues);

  let id = null;
  let source = null;
  let target = null;

  if (!('id' in value)) {
    issues.push({ path: `${fieldPath}.id`, message: 'Required property is missing' });
  } else if (checkString(value.id, `${fieldPath}.id`, issues, { minLength: 1, maxLength: 128 })) {
    id = value.id;
  }

  if (!('source' in value)) {
    issues.push({ path: `${fieldPath}.source`, message: 'Required property is missing' });
  } else if (checkString(value.source, `${fieldPath}.source`, issues, { minLength: 1, maxLength: 128 })) {
    source = value.source;
  }

  if (!('target' in value)) {
    issues.push({ path: `${fieldPath}.target`, message: 'Required property is missing' });
  } else if (checkString(value.target, `${fieldPath}.target`, issues, { minLength: 1, maxLength: 128 })) {
    target = value.target;
  }

  if ('label' in value && value.label !== undefined) {
    checkString(value.label, `${fieldPath}.label`, issues, { maxLength: 1000 });
  }
  if ('kind' in value && value.kind !== undefined) {
    if (typeof value.kind !== 'string' || !EDGE_KINDS.has(value.kind)) {
      issues.push({
        path: `${fieldPath}.kind`,
        message: 'Expected one of: default, success, warning, neutral, error',
      });
    }
  }
  if ('style' in value && value.style !== undefined) {
    if (typeof value.style !== 'string' || !EDGE_STYLES.has(value.style)) {
      issues.push({
        path: `${fieldPath}.style`,
        message: 'Expected one of: SOLID, DOTTED, DASHED',
      });
    }
  }
  if ('animated' in value && value.animated !== undefined && typeof value.animated !== 'boolean') {
    issues.push({ path: `${fieldPath}.animated`, message: 'Expected boolean' });
  }
  if ('showArrow' in value && value.showArrow !== undefined && typeof value.showArrow !== 'boolean') {
    issues.push({ path: `${fieldPath}.showArrow`, message: 'Expected boolean' });
  }
  if ('routeHint' in value && value.routeHint !== undefined) {
    checkString(value.routeHint, `${fieldPath}.routeHint`, issues, { maxLength: 64 });
  }
  if ('data' in value && value.data !== undefined && !isPlainObject(value.data)) {
    issues.push({ path: `${fieldPath}.data`, message: 'Expected object' });
  }

  return { id, source, target };
}

function validateViewport(value, fieldPath, issues) {
  if (!isPlainObject(value)) {
    issues.push({ path: fieldPath, message: 'Expected object' });
    return;
  }
  rejectUnknownKeys(value, VIEWPORT_KEYS, fieldPath, issues);
  if (!('x' in value) || !isFiniteNumber(value.x)) {
    issues.push({ path: `${fieldPath}.x`, message: 'Expected finite number' });
  }
  if (!('y' in value) || !isFiniteNumber(value.y)) {
    issues.push({ path: `${fieldPath}.y`, message: 'Expected finite number' });
  }
  if (!('zoom' in value) || !isFiniteNumber(value.zoom)) {
    issues.push({ path: `${fieldPath}.zoom`, message: 'Expected finite number' });
  } else if (value.zoom <= 0 || value.zoom > 100) {
    issues.push({
      path: `${fieldPath}.zoom`,
      message: 'Zoom must be > 0 and <= 100',
    });
  }
}

function validateMetadata(value, fieldPath, issues) {
  if (!isPlainObject(value)) {
    issues.push({ path: fieldPath, message: 'Expected object' });
    return;
  }
  rejectUnknownKeys(value, METADATA_KEYS, fieldPath, issues);
  if (!('sourceApp' in value)) {
    issues.push({ path: `${fieldPath}.sourceApp`, message: 'Required property is missing' });
  } else {
    checkString(value.sourceApp, `${fieldPath}.sourceApp`, issues, {
      minLength: 1,
      maxLength: 64,
    });
  }
  if (!('createdAt' in value)) {
    issues.push({ path: `${fieldPath}.createdAt`, message: 'Required property is missing' });
  } else {
    checkString(value.createdAt, `${fieldPath}.createdAt`, issues, {
      minLength: 10,
      maxLength: 64,
      dateTime: true,
    });
  }
  if ('updatedAt' in value && value.updatedAt !== undefined) {
    checkString(value.updatedAt, `${fieldPath}.updatedAt`, issues, {
      minLength: 10,
      maxLength: 64,
      dateTime: true,
    });
  }
  if ('author' in value && value.author !== undefined) {
    checkString(value.author, `${fieldPath}.author`, issues, { maxLength: 128 });
  }
  if ('tags' in value && value.tags !== undefined) {
    checkStringArray(value.tags, `${fieldPath}.tags`, issues);
  }
  if ('upstreamCommit' in value && value.upstreamCommit !== undefined) {
    checkString(value.upstreamCommit, `${fieldPath}.upstreamCommit`, issues, {
      pattern: UPSTREAM_COMMIT_RE,
    });
  }
}

export function validateWorkflowGraph(input) {
  const issues = [];

  if (!isPlainObject(input)) {
    return {
      valid: false,
      issues: [{ path: '', message: 'Expected root workflow graph object' }],
    };
  }

  rejectUnknownKeys(input, ROOT_KEYS, '', issues);

  if (!('schemaVersion' in input)) {
    issues.push({ path: 'schemaVersion', message: 'Required property is missing' });
  } else if (input.schemaVersion !== SCHEMA_VERSION) {
    issues.push({
      path: 'schemaVersion',
      message: `Expected schemaVersion "${SCHEMA_VERSION}"`,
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

  const nodeIds = new Set();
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

  const edgeIds = new Set();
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

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function extractTsStringConstant(source, constantName) {
  const re = new RegExp(`export\\s+const\\s+${constantName}\\s*=\\s*['"]([^'"]+)['"]`);
  const match = source.match(re);
  return match ? match[1] : null;
}

function runChecks() {
  const checks = [];
  const errors = [];

  const schemaPath = path.join(REPO_ROOT, 'contracts', 'workflow-graph.v1.0.0.schema.json');
  const sourcePath = path.join(REPO_ROOT, 'contracts', 'CONTRACT_SOURCE.json');
  const tsPath = path.join(REPO_ROOT, 'src', 'contracts', 'workflowGraph.ts');
  const fixturesDir = path.join(REPO_ROOT, 'contracts', 'fixtures');

  const actualSha256 = sha256File(schemaPath);
  const schemaJson = readJson(schemaPath);
  const contractSource = readJson(sourcePath);
  const tsSource = fs.readFileSync(tsPath, 'utf8');

  const sourceMatches = contractSource.schemaSha256 === actualSha256;
  checks.push({ name: 'contract_source_sha256', ok: sourceMatches, actual: actualSha256, expected: contractSource.schemaSha256 });
  if (!sourceMatches) {
    errors.push(`CONTRACT_SOURCE.json schemaSha256 mismatch: expected ${contractSource.schemaSha256}, got ${actualSha256}`);
  }

  const tsSha256 = extractTsStringConstant(tsSource, 'WORKFLOW_GRAPH_SCHEMA_SHA256');
  const tsVersion = extractTsStringConstant(tsSource, 'WORKFLOW_GRAPH_SCHEMA_VERSION');
  const tsId = extractTsStringConstant(tsSource, 'WORKFLOW_GRAPH_SCHEMA_ID');

  const tsShaOk = tsSha256 === actualSha256;
  const tsVersionOk = tsVersion === contractSource.schemaVersion && tsVersion === schemaJson.properties?.schemaVersion?.const;
  const tsIdOk = tsId === contractSource.schemaId && tsId === schemaJson.$id;

  checks.push({ name: 'ts_schema_sha256', ok: tsShaOk, actual: tsSha256, expected: actualSha256 });
  checks.push({ name: 'ts_schema_version', ok: tsVersionOk, actual: tsVersion, expected: contractSource.schemaVersion });
  checks.push({ name: 'ts_schema_id', ok: tsIdOk, actual: tsId, expected: contractSource.schemaId });

  if (!tsShaOk) {
    errors.push(`workflowGraph.ts WORKFLOW_GRAPH_SCHEMA_SHA256 mismatch: expected ${actualSha256}, got ${tsSha256}`);
  }
  if (!tsVersionOk) {
    errors.push(`workflowGraph.ts WORKFLOW_GRAPH_SCHEMA_VERSION mismatch: expected ${contractSource.schemaVersion}, got ${tsVersion}`);
  }
  if (!tsIdOk) {
    errors.push(`workflowGraph.ts WORKFLOW_GRAPH_SCHEMA_ID mismatch: expected ${contractSource.schemaId}, got ${tsId}`);
  }

  const fixtureExpectations = [
    {
      file: 'valid-graph.json',
      expectValid: true,
    },
    {
      file: 'invalid-malformed-node.json',
      expectValid: false,
      expectedSubstrings: ['nodes[0].label', 'nodes[0].position', 'nodes[1].position.x'],
    },
    {
      file: 'invalid-unknown-field.json',
      expectValid: false,
      expectedSubstrings: ['unexpectedRootField', 'nodes[0].unknownNodeProp'],
    },
    {
      file: 'invalid-version-skew.json',
      expectValid: false,
      expectedSubstrings: ['schemaVersion'],
    },
  ];

  for (const spec of fixtureExpectations) {
    const fixturePath = path.join(fixturesDir, spec.file);
    const data = readJson(fixturePath);
    const result = validateWorkflowGraph(data);
    let ok = result.valid === spec.expectValid;
    if (!spec.expectValid && spec.expectedSubstrings) {
      const rendered = result.issues.map((i) => `${i.path}: ${i.message}`).join('\n');
      for (const substr of spec.expectedSubstrings) {
        if (!rendered.includes(substr)) {
          ok = false;
          errors.push(`Fixture ${spec.file} failed validation but missed expected issue "${substr}"`);
        }
      }
    }
    if (result.valid !== spec.expectValid) {
      errors.push(
        `Fixture ${spec.file} expected valid=${spec.expectValid}, got valid=${result.valid}`,
      );
    }
    checks.push({
      name: `fixture:${spec.file}`,
      ok,
      valid: result.valid,
      issueCount: result.issues.length,
    });
  }

  return {
    ok: errors.length === 0,
    schemaSha256: actualSha256,
    schemaVersion: tsVersion,
    schemaId: tsId,
    upstreamCommit: contractSource.upstreamCommit,
    checks,
    errors,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const jsonMode = process.argv.includes('--json');
  const report = runChecks();

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else if (report.ok) {
    console.log(
      `PASS: workflow-graph contract v${report.schemaVersion} verified (${report.schemaSha256})`,
    );
    for (const check of report.checks) {
      console.log(`  [ok] ${check.name}`);
    }
  } else {
    console.error('FAIL: workflow-graph contract verification failed:');
    for (const err of report.errors) {
      console.error(`  - ${err}`);
    }
  }

  process.exitCode = report.ok ? 0 : 1;
}
