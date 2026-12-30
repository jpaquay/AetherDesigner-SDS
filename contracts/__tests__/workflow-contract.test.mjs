import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateWorkflowGraph } from '../../scripts/verify-workflow-contract.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const CONTRACTS_DIR = path.join(REPO_ROOT, 'contracts');
const FIXTURES_DIR = path.join(CONTRACTS_DIR, 'fixtures');
const SCHEMA_PATH = path.join(CONTRACTS_DIR, 'workflow-graph.v1.0.0.schema.json');
const SOURCE_PATH = path.join(CONTRACTS_DIR, 'CONTRACT_SOURCE.json');
const TS_PATH = path.join(REPO_ROOT, 'src', 'contracts', 'workflowGraph.ts');

const EXPECTED_SHA256 =
  'e05a2aba4009fb66803d389be2a443e7b676bc82d7f17166b3793e9a7fb445b9';
const EXPECTED_UPSTREAM_COMMIT = '62e99e4136ae515a5efcd0fc88c62c78b6375c83';

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function cloneValidGraph() {
  return readJson(path.join(FIXTURES_DIR, 'valid-graph.json'));
}

test('valid-graph.json passes validation', () => {
  const result = validateWorkflowGraph(cloneValidGraph());
  assert.equal(result.valid, true);
  assert.deepEqual(result.issues, []);
});

test('invalid-malformed-node.json is rejected', () => {
  const result = validateWorkflowGraph(
    readJson(path.join(FIXTURES_DIR, 'invalid-malformed-node.json')),
  );
  assert.equal(result.valid, false);
  const paths = result.issues.map((i) => i.path);
  assert.ok(paths.includes('nodes[0].label'));
  assert.ok(paths.includes('nodes[0].position'));
  assert.ok(paths.includes('nodes[1].position.x'));
});

test('invalid-unknown-field.json is rejected', () => {
  const result = validateWorkflowGraph(
    readJson(path.join(FIXTURES_DIR, 'invalid-unknown-field.json')),
  );
  assert.equal(result.valid, false);
  const paths = result.issues.map((i) => i.path);
  assert.ok(paths.includes('unexpectedRootField'));
  assert.ok(paths.includes('nodes[0].unknownNodeProp'));
});

test('unknown fields rejected on edge, viewport, and metadata', () => {
  const edgeGraph = cloneValidGraph();
  edgeGraph.edges[0].extraEdgeProp = 'nope';
  assert.equal(validateWorkflowGraph(edgeGraph).valid, false);

  const viewportGraph = cloneValidGraph();
  viewportGraph.viewport.extraViewportProp = 123;
  assert.equal(validateWorkflowGraph(viewportGraph).valid, false);

  const metadataGraph = cloneValidGraph();
  metadataGraph.metadata.extraMetadataProp = 'nope';
  assert.equal(validateWorkflowGraph(metadataGraph).valid, false);
});

test('invalid-version-skew.json is rejected', () => {
  const result = validateWorkflowGraph(
    readJson(path.join(FIXTURES_DIR, 'invalid-version-skew.json')),
  );
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((i) => i.path === 'schemaVersion'));
});

test('dangling edge source and target are rejected', () => {
  const graph = cloneValidGraph();
  graph.edges.push({
    id: 'edge-dangling',
    source: 'missing-source',
    target: 'missing-target',
  });
  const result = validateWorkflowGraph(graph);
  assert.equal(result.valid, false);
  const paths = result.issues.map((i) => i.path);
  assert.ok(paths.includes('edges[1].source'));
  assert.ok(paths.includes('edges[1].target'));
});

test('duplicate node and edge IDs are rejected', () => {
  const dupNodeGraph = cloneValidGraph();
  dupNodeGraph.nodes.push({
    id: dupNodeGraph.nodes[0].id,
    type: 'service',
    label: 'Duplicate Node',
    position: { x: 10, y: 20 },
  });
  const nodeRes = validateWorkflowGraph(dupNodeGraph);
  assert.equal(nodeRes.valid, false);
  assert.ok(
    nodeRes.issues.some((i) => i.path === 'nodes[2].id' && i.message.includes('Duplicate')),
  );

  const dupEdgeGraph = cloneValidGraph();
  dupEdgeGraph.edges.push({ ...dupEdgeGraph.edges[0] });
  const edgeRes = validateWorkflowGraph(dupEdgeGraph);
  assert.equal(edgeRes.valid, false);
  assert.ok(
    edgeRes.issues.some((i) => i.path === 'edges[1].id' && i.message.includes('Duplicate')),
  );
});

test('invalid viewport zoom values are rejected', () => {
  for (const zoom of [0, -1, 100.01, Number.NaN, Number.POSITIVE_INFINITY]) {
    const graph = cloneValidGraph();
    graph.viewport.zoom = zoom;
    const result = validateWorkflowGraph(graph);
    assert.equal(result.valid, false, `Expected zoom=${zoom} to fail`);
    assert.ok(result.issues.some((i) => i.path === 'viewport.zoom'));
  }
});

test('CONTRACT_SOURCE.json matches upstream commit and schema SHA-256', () => {
  const actualSha = sha256File(SCHEMA_PATH);
  const source = readJson(SOURCE_PATH);
  assert.equal(actualSha, EXPECTED_SHA256);
  assert.equal(source.schemaSha256, EXPECTED_SHA256);
  assert.equal(source.upstreamCommit, EXPECTED_UPSTREAM_COMMIT);
  assert.equal(source.upstreamRepo, 'jpaquay/AetherFlow');
  assert.equal(source.schemaVersion, '1.0.0');
});

test('src/contracts/workflowGraph.ts constants match schema SHA-256', () => {
  const tsSource = fs.readFileSync(TS_PATH, 'utf8');
  const actualSha = sha256File(SCHEMA_PATH);
  assert.ok(tsSource.includes(`'${actualSha}'`));
  assert.ok(tsSource.includes(`WORKFLOW_GRAPH_SCHEMA_VERSION = '1.0.0'`));
  assert.ok(
    tsSource.includes(
      `'https://flow.netdev.be/schemas/workflow-graph/v1.0.0.schema.json'`,
    ),
  );
});

test('TypeScript adapter round-trip via native TS stripping', async (t) => {
  const [major] = process.versions.node.split('.').map(Number);
  if (major < 22) {
    t.skip('Native TypeScript stripping requires Node 22+');
    return;
  }

  let mod;
  try {
    mod = await import('../../src/contracts/workflowGraph.ts');
  } catch (err) {
    t.skip(`Native TypeScript import unavailable in this Node runtime: ${err.message}`);
    return;
  }

  const sampleNodes = [
    {
      id: 'n1',
      title: 'Edge Perimeter',
      layer: 1,
      categories: ['Zero-Trust Perimeter'],
      gcpProduct: 'Cloud Armor',
      description: 'Protects ingress traffic.',
      statusBadges: ['SLSA-3'],
      payloadLabel: 'HTTP',
      payload: '{"ok":true}',
      x: 100,
      y: 200,
      icon: 'shield',
      docsUrl: 'https://beyond.netdev.be/docs/edge',
      ossAlternatives: 'Envoy',
    },
    {
      id: 'n2',
      title: 'Build Attestor',
      layer: 4,
      categories: ['SLSA Supply Chain', 'Binary Auth Policy'],
      gcpProduct: 'Binary Authorization',
      description: 'Verifies attestations.',
      statusBadges: ['enforced'],
      payloadLabel: 'JSON',
      payload: '{"verified":true}',
      x: 400,
      y: 300,
      icon: 'lock',
      docsUrl: 'https://beyond.netdev.be/docs/binauth',
      ossAlternatives: 'Cosign',
    },
  ];
  const sampleEdges = [
    {
      id: 'e1',
      source: 'n1',
      target: 'n2',
      type: 'success',
      animated: true,
      label: 'Signed artifact',
      routeHint: 'gutter-right',
    },
  ];

  const graph = mod.designerTopologyToWorkflowGraph(sampleNodes, sampleEdges, {
    id: 'wf-roundtrip-test',
    title: 'Round-Trip Topology',
    createdAt: '2026-12-30T12:00:00Z',
  });
  const validation = mod.validateWorkflowGraph(graph);
  assert.equal(validation.valid, true);
  assert.equal(mod.isWorkflowGraphV1(graph), true);

  const roundTripped = mod.workflowGraphToDesignerTopology(graph);
  assert.deepEqual(roundTripped.nodes, sampleNodes);
  assert.deepEqual(roundTripped.edges, sampleEdges);

  assert.throws(() => {
    mod.workflowGraphToDesignerTopology({ ...graph, schemaVersion: '2.0.0' });
  }, /Invalid WorkflowGraphV1/);
});
