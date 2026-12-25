import { NodeData, EdgeData, FilterType, LayerMeta } from './types';

export const filters: FilterType[] = [
  'All Views',
  'Zero-Trust Perimeter',
  'Smart SDLC AI Workflows',
  'Shift-Left Security',
  'SLSA Supply Chain',
  'Binary Auth Policy',
];

export const layers: LayerMeta[] = [
  {
    id: 1,
    code: 'L1',
    title: 'Zero-Trust Access & Dev Intake',
    subtitle: 'Protect · Context-Aware Entry',
    y: 140,
  },
  {
    id: 2,
    code: 'L2',
    title: 'AI Engineering & Review Gates',
    subtitle: 'Control · Semantic & SCM Checks',
    y: 440,
  },
  {
    id: 3,
    code: 'L3',
    title: 'SLSA L3 Hermetic Supply Chain',
    subtitle: 'Build · Signed Artifacts',
    y: 740,
  },
  {
    id: 4,
    code: 'L4',
    title: 'Verification & PQC Workload Mesh',
    subtitle: 'Verify · Policy & Identity',
    y: 1040,
  },
  {
    id: 5,
    code: 'L5',
    title: 'Protected Runtime & Posture',
    subtitle: 'Comply/Audit · Continuous Defense',
    y: 1340,
  },
];

export const initialNodes: NodeData[] = [
  // Layer 1 (y: 140)
  {
    id: 'n_zt',
    title: 'Zero-Trust Access Gate',
    layer: 1,
    categories: ['Zero-Trust Perimeter', 'Shift-Left Security', 'All Views'],
    gcpProduct: 'Chrome Enterprise Premium, IAP, Cloud Armor',
    description: 'Device posture, mTLS, L7 WAF, and IAP replacing static VPNs before dev or runtime access.',
    statusBadges: ['Chrome Enterprise', 'IAP + mTLS'],
    payloadLabel: 'Illustrative IAP / Context-Aware Policy',
    payload: JSON.stringify(
      {
        policy: 'projects/netdev-sec-demo/locations/europe-west1/iapPolicy',
        timestamp: '2026-12-25T09:15:00Z',
        contextAwareAccess: {
          accessLevel: 'accessPolicies/987654/accessLevels/corp_managed_device_mtls',
          devicePosture: 'COMPLIANT_DISK_ENCRYPTED',
          region: 'europe-west1',
        },
        cloudArmorWaf: 'ENFORCED_EDGE_POLICY',
        decision: 'ALLOW',
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/chrome-enterprise-premium/docs',
    ossAlternatives: 'Pomerium, Teleport, Cloudflare Zero Trust (non-OSS)',
    x: 360,
    y: 140,
    icon: 'Shield',
  },
  {
    id: 'n_ide',
    title: 'Cloud Workstations',
    layer: 1,
    categories: ['Zero-Trust Perimeter', 'Shift-Left Security', 'All Views'],
    gcpProduct: 'Cloud Workstations, VPC-SC, Cloud Code (Preview)',
    description: 'Managed IDE inside a VPC Service Controls & PSC perimeter with real-time security feedback.',
    statusBadges: ['VPC-SC Perimeter', 'Private Transit'],
    payloadLabel: 'Illustrative Workstation & VPC-SC Event',
    payload: JSON.stringify(
      {
        event: 'workstations.session.policyCheck',
        timestamp: '2026-12-25T09:18:12Z',
        workstation:
          'projects/netdev-sec-demo/locations/europe-west1/workstationClusters/bnl-cluster/workstationConfigs/sec-ide/workstations/ws-01',
        vpcServiceControls: 'PERIMETER_ENFORCED',
        privateServiceConnect: true,
        cloudCodeSourceProtect: 'PREVIEW_ACTIVE',
        findings: [],
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/workstations/docs',
    ossAlternatives: 'VS Code, Eclipse Che, Coder',
    x: 800,
    y: 140,
    icon: 'Laptop',
  },
  {
    id: 'n_ba',
    title: 'Smart SDLC Business Analyst',
    layer: 1,
    categories: ['Smart SDLC AI Workflows', 'All Views'],
    gcpProduct: 'Gemini platform (Agent Platform)',
    description: 'Structured security requirements intake (DORA/NIS2 threat modeling) pushing specs to SCM.',
    statusBadges: ['Agent Platform', 'Structured Intake'],
    payloadLabel: 'Illustrative Gemini generateContent Spec',
    payload: JSON.stringify(
      {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: 'Analyze password reset user story for DORA/NIS2 security requirements.',
              },
            ],
          },
        ],
        candidates: [
          {
            content: {
              role: 'model',
              parts: [
                {
                  text: '1. Enforce rate limiting per IP and account. 2. Issue single-use token (15m TTL). 3. Emit immutable Cloud Audit log.',
                },
              ],
            },
            finishReason: 'STOP',
          },
        ],
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/gemini/platform/models/capabilities/design-multimodal-prompts',
    ossAlternatives: 'Local LLMs (Llama 3.3 / 4, Qwen 3, Mistral) via Ollama',
    x: 1240,
    y: 140,
    icon: 'FileText',
  },

  // Layer 2 (y: 440)
  {
    id: 'n_dev',
    title: 'Software Developer Persona',
    layer: 2,
    categories: ['Smart SDLC AI Workflows', 'All Views'],
    gcpProduct: 'Gemini Enterprise / Antigravity (Code Assist)',
    description: 'Context-aware code generation and refactoring grounded in repository security controls.',
    statusBadges: ['Gemini Powered', 'Context-Aware'],
    payloadLabel: 'Illustrative Code Assist Request',
    payload: JSON.stringify(
      {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: 'Generate a Go HTTP middleware verifying JWT issuer, audience, and exp claims.',
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          topP: 0.8,
        },
        contextPolicy: {
          aiExcludeEnforced: true,
          privateRepoGrounding: true,
        },
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/gemini/docs/codeassist/code-overview',
    ossAlternatives: 'Continue.dev, Aider, Cline',
    x: 360,
    y: 440,
    icon: 'User',
  },
  {
    id: 'n_pr',
    title: 'AI PR/MR & Semantic Gate',
    layer: 2,
    categories: ['Smart SDLC AI Workflows', 'Shift-Left Security', 'Zero-Trust Perimeter', 'All Views'],
    gcpProduct: 'Gemini platform, Secure Source Manager, Model Armor',
    description: 'Automated PR security review and Model Armor prompt/PII guardrails inside managed Git repos.',
    statusBadges: ['Secure Source Mgr', 'Model Armor'],
    payloadLabel: 'Illustrative PR Review & Model Armor Event',
    payload: JSON.stringify(
      {
        repository:
          'projects/netdev-sec-demo/locations/europe-west1/repositories/beyond-gateway',
        pullRequestId: 'pr-452',
        timestamp: '2026-12-25T09:24:40Z',
        modelArmorSanitization: {
          promptInjectionDetected: false,
          piiRedacted: true,
          action: 'PASS',
        },
        reviewVerdict: 'APPROVED',
        summary: 'JWT middleware enforces signature, exp, and aud checks.',
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/secure-source-manager/docs',
    ossAlternatives: 'Semgrep, Qodo PR-Agent, SonarQube Community',
    x: 800,
    y: 440,
    icon: 'GitPullRequest',
  },
  {
    id: 'n_qa',
    title: 'Test/QA Analyst Persona',
    layer: 2,
    categories: ['Smart SDLC AI Workflows', 'All Views'],
    gcpProduct: 'Gemini platform',
    description: 'Automated security test suite and regression fixtures submitted through PR review.',
    statusBadges: ['Auto QA', 'PR-Gated'],
    payloadLabel: 'Illustrative QA Generation Payload',
    payload: JSON.stringify(
      {
        model: 'gemini-pro',
        systemInstruction: {
          parts: [
            {
              text: 'Generate negative security regression tests for expired and tampered JWT tokens.',
            },
          ],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: 'Target: middleware/jwt_auth.go' }],
          },
        ],
        targetPullRequest: 'pr-452',
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/gemini/platform/models/capabilities/design-multimodal-prompts',
    ossAlternatives: 'Playwright, Cypress, Selenium',
    x: 1240,
    y: 440,
    icon: 'CheckSquare',
  },

  // Layer 3 (y: 740)
  {
    id: 'n_oss',
    title: 'Assured OSS',
    layer: 3,
    categories: ['SLSA Supply Chain', 'All Views'],
    gcpProduct: 'Assured Open Source Software',
    description: 'Google-curated, signed OSS packages (Java/Python/Go free tier) with SPDX SBOM & CycloneDX VEX.',
    statusBadges: ['Verified Packages', 'SPDX + VEX'],
    payloadLabel: 'Assured OSS Metadata Reference (Free Tier)',
    payload: JSON.stringify(
      {
        ecosystem: 'python',
        package: 'cryptography',
        version: '43.0.3',
        tier: 'FREE_TIER_CURATED',
        metadataBucket: 'gs://cloud-aoss-metadata',
        buildInfoUri:
          'gs://cloud-aoss-metadata/python/cryptography/43.0.3/buildinfo.zip',
        vexInfoUri:
          'gs://cloud-aoss-metadata/python/cryptography/43.0.3/vexinfo.zip',
        vexFormat: 'CycloneDX-1.4',
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/assured-open-source-software/docs',
    ossAlternatives: 'OpenSSF Scorecard, Dependency-Track, OpenSSF GUAC',
    x: 360,
    y: 740,
    icon: 'PackageCheck',
  },
  {
    id: 'n_build',
    title: 'Cloud Build (SLSA L3)',
    layer: 3,
    categories: ['SLSA Supply Chain', 'All Views'],
    gcpProduct: 'Cloud Build Private Pools',
    description: 'Hermetic europe-west1 build emitting verifiable in-toto v1 / SLSA v1.0 provenance (VERIFIED).',
    statusBadges: ['SLSA Build L3', 'Hermetic Pool'],
    payloadLabel: 'in-toto v1 / SLSA v1.0 Provenance',
    payload: JSON.stringify(
      {
        _type: 'https://in-toto.io/Statement/v1',
        subject: [
          {
            name: 'https://europe-west1-docker.pkg.dev/netdev-sec-demo/apps/gateway',
            digest: {
              sha256: '8f2c3d1e4b9a7c01f5d2a4e8b6c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7',
            },
          },
        ],
        predicateType: 'https://slsa.dev/provenance/v1',
        predicate: {
          buildDefinition: {
            buildType: 'https://cloud.google.com/build/gcb-buildtypes/google-worker/v1',
            externalParameters: {
              source:
                'https://europe-west1-sourcemanager.googleapis.com/v1/projects/netdev-sec-demo/locations/europe-west1/repositories/beyond-gateway',
              entryPoint: 'cloudbuild.yaml',
              requestedVerifyOption: 'VERIFIED',
            },
          },
          runDetails: {
            builder: {
              id: 'https://cloudbuild.googleapis.com/GoogleHostedWorker',
            },
            metadata: {
              invocationId:
                'https://cloudbuild.googleapis.com/v1/projects/netdev-sec-demo/locations/europe-west1/builds/e73ca1d4-ec4a-4ea6-acdd-ac8bb16dcc79',
            },
          },
        },
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/build/docs/securing-builds/generate-validate-build-provenance',
    ossAlternatives: 'Tekton Chains/Pipelines, GitHub Actions, GitLab CI',
    x: 800,
    y: 740,
    icon: 'Wrench',
  },
  {
    id: 'n_registry',
    title: 'Artifact Registry',
    layer: 3,
    categories: ['SLSA Supply Chain', 'All Views'],
    gcpProduct: 'Artifact Registry',
    description: 'Regional europe-west1 repository (standard + remote Assured OSS upstreams) storing digest-pinned images.',
    statusBadges: ['Digest-Pinned', 'Remote Repo'],
    payloadLabel: 'Artifact Registry v1 Image Resource',
    payload: JSON.stringify(
      {
        name: 'projects/netdev-sec-demo/locations/europe-west1/repositories/apps/dockerImages/gateway@sha256:8f2c3d1e4b9a',
        uri: 'europe-west1-docker.pkg.dev/netdev-sec-demo/apps/gateway@sha256:8f2c3d1e4b9a',
        tags: ['v2.4.0'],
        mediaType: 'application/vnd.oci.image.manifest.v1+json',
        uploadTime: '2026-12-25T09:30:14Z',
        buildTime: '2026-12-25T09:29:58Z',
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/artifact-registry/docs',
    ossAlternatives: 'Harbor, Zot, Nexus Repository',
    x: 1240,
    y: 740,
    icon: 'Box',
  },

  // Layer 4 (y: 1040)
  {
    id: 'n_mesh',
    title: 'Workload Identity & PQC Transit',
    layer: 4,
    categories: ['Zero-Trust Perimeter', 'Binary Auth Policy', 'All Views'],
    gcpProduct: 'Cloud Service Mesh (SPIFFE), Private Service Connect',
    description: 'Ephemeral SPIFFE X.509 SVIDs (zero static keys), PSC private transit, and ML-KEM hybrid TLS.',
    statusBadges: ['SPIFFE SVID', 'ML-KEM PQC'],
    payloadLabel: 'Illustrative SPIFFE SVID & ML-KEM Posture',
    payload: JSON.stringify(
      {
        spiffeId: 'spiffe://netdev-sec-demo.svc.id.goog/ns/prod-eu/sa/gateway-sa',
        region: 'europe-west1',
        tlsMode: 'STRICT_MTLS',
        keyExchange: 'X25519MLKEM768',
        privateServiceConnect: 'projects/netdev-sec-demo/regions/europe-west1/serviceAttachments/mesh-psc',
        svidRotationSeconds: 3600,
        staticKeysPresent: false,
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/service-mesh/docs/overview',
    ossAlternatives: 'SPIRE, Istio Ambient, Envoy',
    x: 360,
    y: 1040,
    icon: 'KeyRound',
  },
  {
    id: 'n_binauth',
    title: 'Binary Authorization',
    layer: 4,
    categories: ['Binary Auth Policy', 'SLSA Supply Chain', 'All Views'],
    gcpProduct: 'Binary Authorization (Platform Policies + CV)',
    description: 'Admission gatekeeper and Continuous Validation verifying SLSA provenance and scan attestations.',
    statusBadges: ['Attestations Verified', 'Continuous Val'],
    payloadLabel: 'Binary Authorization PlatformPolicy',
    payload: JSON.stringify(
      {
        name: 'projects/netdev-sec-demo/platforms/gke/policies/prod-slsa-l3',
        gkePolicy: {
          checkSets: [
            {
              displayName: 'SLSA L3 & Vulnerability Gate',
              checks: [
                {
                  displayName: 'Cloud Build SLSA Provenance',
                  slsaCheck: {
                    rules: [
                      {
                        attestationSource: {
                          containerAnalysisAttestationProjects: ['projects/netdev-sec-demo'],
                        },
                      },
                    ],
                  },
                },
                {
                  displayName: 'Artifact Analysis CVE Gate',
                  vulnerabilityCheck: {
                    maximumFixableSeverity: 'MEDIUM',
                    maximumUnfixableSeverity: 'HIGH',
                    containerAnalysisVulnerabilityProjects: ['projects/netdev-sec-demo'],
                  },
                },
              ],
            },
          ],
        },
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/binary-authorization/docs',
    ossAlternatives: 'Kyverno, OPA Gatekeeper, Sigstore/Cosign',
    x: 800,
    y: 1040,
    icon: 'ShieldCheck',
  },
  {
    id: 'n_analysis',
    title: 'Artifact Analysis',
    layer: 4,
    categories: ['Shift-Left Security', 'SLSA Supply Chain', 'All Views'],
    gcpProduct: 'Artifact Analysis / Container Analysis',
    description: 'Automated CVE scanning, VEX triage, and license inspection on Artifact Registry digests.',
    statusBadges: ['Vuln Scan', 'License Check'],
    payloadLabel: 'Container Analysis VULNERABILITY Occurrence',
    payload: JSON.stringify(
      {
        name: 'projects/netdev-sec-demo/locations/europe-west1/occurrences/occ-94a1',
        resource: {
          uri: 'https://europe-west1-docker.pkg.dev/netdev-sec-demo/apps/gateway@sha256:8f2c3d1e4b9a',
        },
        noteName: 'projects/goog-vulnz/notes/CVE-2026-XXXX',
        kind: 'VULNERABILITY',
        vulnerability: {
          severity: 'HIGH',
          effectiveSeverity: 'HIGH',
          cvssScore: 7.5,
          packageIssue: [
            {
              affectedLocation: {
                cpeUri: 'cpe:/o:debian:debian_linux:12',
                package: 'openssl',
                version: {
                  name: '3.0.15',
                  kind: 'NORMAL',
                },
              },
              fixedLocation: {
                cpeUri: 'cpe:/o:debian:debian_linux:12',
                package: 'openssl',
                version: {
                  name: '3.0.16',
                  kind: 'NORMAL',
                },
              },
            },
          ],
        },
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/artifact-analysis/docs',
    ossAlternatives: 'Trivy, Grype + Syft, Clair',
    x: 1240,
    y: 1040,
    icon: 'Search',
  },

  // Layer 5 (y: 1340)
  {
    id: 'n_sds',
    title: 'Supply Chain & Zero-Trust Posture',
    layer: 5,
    categories: ['Zero-Trust Perimeter', 'SLSA Supply Chain', 'All Views'],
    gcpProduct: 'Security Command Center (SCC)',
    description: 'Unified posture dashboard tracking SLSA v1.0 compliance, Continuous Validation, and findings.',
    statusBadges: ['SCC Posture', 'SLSA v1.0'],
    payloadLabel: 'Security Command Center Finding',
    payload: JSON.stringify(
      {
        name: 'organizations/123456789/sources/987654321/findings/sds-94a1',
        parent: 'organizations/123456789/sources/987654321',
        resourceName:
          '//containeranalysis.googleapis.com/projects/netdev-sec-demo/locations/europe-west1/occurrences/occ-94a1',
        category: 'SUPPLY_CHAIN_VULNERABILITY',
        state: 'ACTIVE',
        severity: 'HIGH',
        findingClass: 'VULNERABILITY',
        compliances: [
          {
            standard: 'slsa',
            version: '1.0',
            ids: ['SLSA-Build-Level-3'],
          },
        ],
        eventTime: '2026-12-25T09:35:00Z',
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/software-supply-chain-security/docs',
    ossAlternatives: 'DefectDojo, Backstage (security plugins), OpenSSF GUAC',
    x: 360,
    y: 1340,
    icon: 'LayoutDashboard',
  },
  {
    id: 'n_prod',
    title: 'Protected Production Runtime',
    layer: 5,
    categories: ['Zero-Trust Perimeter', 'Binary Auth Policy', 'All Views'],
    gcpProduct: 'GKE / Cloud Run',
    description: 'europe-west1 runtime enforcing Binary Authorization admission, IAP ingress, VPC-SC, and SPIFFE mTLS.',
    statusBadges: ['GKE / Cloud Run', 'Zero-Trust Runtime'],
    payloadLabel: 'Digest-Pinned GKE Workload Spec',
    payload: JSON.stringify(
      {
        apiVersion: 'v1',
        kind: 'Pod',
        metadata: {
          name: 'gateway-5c6b6c4b-8hxzt',
          namespace: 'prod-eu',
          labels: {
            'topology.kubernetes.io/region': 'europe-west1',
            'app.kubernetes.io/part-of': 'beyond-sds',
          },
        },
        spec: {
          serviceAccountName: 'gateway-sa',
          containers: [
            {
              name: 'gateway',
              image:
                'europe-west1-docker.pkg.dev/netdev-sec-demo/apps/gateway@sha256:8f2c3d1e4b9a',
            },
          ],
        },
      },
      null,
      2
    ),
    docsUrl: 'https://docs.cloud.google.com/kubernetes-engine/docs/concepts/security-overview',
    ossAlternatives: 'Kubernetes, K3s, OpenShift',
    x: 800,
    y: 1340,
    icon: 'Server',
  },
];

export const initialEdges: EdgeData[] = [
  { id: 'e1', source: 'n_zt', target: 'n_ide', type: 'success', animated: true, label: 'IAP + mTLS' },
  { id: 'e2', source: 'n_ba', target: 'n_dev', type: 'neutral', animated: true },
  { id: 'e3', source: 'n_dev', target: 'n_ide', type: 'success', animated: true },
  { id: 'e4', source: 'n_ide', target: 'n_pr', type: 'success', animated: true },
  { id: 'e5', source: 'n_pr', target: 'n_ide', type: 'error', animated: true, label: 'Reject', routeHint: 'local-right' },
  { id: 'e6', source: 'n_qa', target: 'n_pr', type: 'neutral', animated: true, label: 'Test PR' },
  { id: 'e7', source: 'n_pr', target: 'n_build', type: 'success', animated: true },
  { id: 'e8', source: 'n_oss', target: 'n_build', type: 'success', animated: true },
  { id: 'e9', source: 'n_oss', target: 'n_registry', type: 'neutral', animated: true },
  { id: 'e10', source: 'n_build', target: 'n_registry', type: 'success', animated: true },
  { id: 'e11', source: 'n_registry', target: 'n_analysis', type: 'neutral', animated: true },
  { id: 'e12', source: 'n_analysis', target: 'n_pr', type: 'error', animated: true, label: 'Vuln Found', routeHint: 'gutter-right' },
  { id: 'e13', source: 'n_analysis', target: 'n_binauth', type: 'success', animated: true },
  { id: 'e14', source: 'n_registry', target: 'n_binauth', type: 'neutral', animated: true },
  { id: 'e15', source: 'n_mesh', target: 'n_prod', type: 'success', animated: true, label: 'SPIFFE mTLS' },
  { id: 'e16', source: 'n_binauth', target: 'n_prod', type: 'success', animated: true },
  { id: 'e17', source: 'n_prod', target: 'n_sds', type: 'neutral', animated: true },
  { id: 'e18', source: 'n_binauth', target: 'n_sds', type: 'warning', animated: true, label: 'CV Posture' },
];
