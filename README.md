# Beyond the Perimeter (`beyond.netdev.be`)

[![Live Portal](https://img.shields.io/badge/Live_Portal-beyond.netdev.be-1967D2?style=for-the-badge&logo=googlecloud&logoColor=white)](https://beyond.netdev.be)
[![Supply Chain](https://img.shields.io/badge/Supply_Chain-SLSA_Build_L3-137333?style=for-the-badge&logo=securityscorecard&logoColor=white)](https://slsa.dev/)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC_BY--NC--SA_4.0-ef9421?style=for-the-badge&logo=creativecommons&logoColor=white)](./LICENSE.md)
[![Region: europe-west1](https://img.shields.io/badge/Region-europe--west1-334155?style=for-the-badge&logo=googlecloud&logoColor=white)](https://cloud.google.com/about/locations)
[![Aether SRE Branch](https://img.shields.io/badge/Branch-aether--sre--platform-0f172a?style=for-the-badge&logo=kubernetes&logoColor=white)](https://github.com/jpaquay/AetherDesigner-SDS/tree/aether-sre-platform)

Interactive 5-layer Google Cloud reference topology connecting **Zero-Trust Access & Perimeter** (`Chrome Enterprise Premium`, `IAP`, `Cloud Armor`, `VPC-SC`, `SPIFFE`, `ML-KEM` hybrid TLS) into a **SLSA Build Level 3 Software Delivery Shield** (`Cloud Workstations`, `Secure Source Manager`, `Model Armor`, `Assured OSS`, `Cloud Build Private Pools`, `Artifact Registry`, `Artifact Analysis`, `Binary Authorization`, `Security Command Center`), anchored in `europe-west1`.

Authored and maintained by **Jerome CG Paquay ([@jpaquay](https://github.com/jpaquay))**. Companion essay: [Beyond the Perimeter: Why IP Firewalls Fail in 2026 and How Zero Trust and PQC Rewrite Enterprise Defense](https://web3.netdev.be/blog/2026-06-06-beyond-the-perimeter-zero-trust-pqc-horizon/).

Two branches live in this repository (`jpaquay/AetherDesigner-SDS`):
1. **`main` (live at [https://beyond.netdev.be](https://beyond.netdev.be))**: Static React 19 + Vite + Tailwind CSS v4 topology explorer (5 layers, 14 nodes, 18 directed edges, 6 filter lenses, responsive `<768px` mobile list, and slide-over payload inspector — zero backend, zero runtime AI API calls).
2. **[`aether-sre-platform`](https://github.com/jpaquay/AetherDesigner-SDS/tree/aether-sre-platform)**: Archived Stage-1 Aether SRE & A2UI Control Plane (React 19 + Express + Kubernetes + Genkit/ADK agent + Flutter Web + Backstage plugins).

---

## Core Capabilities (`main`)

- **5 Defense-in-Depth Layers & 14 Interactive Nodes** (`europe-west1` grounded):
  - **L1 — Zero-Trust Access & Dev Intake (`Protect`)**: `n_zt` (*Zero-Trust Access Gate*), `n_ide` (*Cloud Workstations*), `n_ba` (*Smart SDLC Business Analyst*).
  - **L2 — AI Engineering & Review Gates (`Control`)**: `n_dev` (*Software Developer Persona*), `n_pr` (*AI PR/MR & Semantic Gate*), `n_qa` (*Test/QA Analyst Persona*).
  - **L3 — SLSA L3 Hermetic Supply Chain (`Build`)**: `n_oss` (*Assured OSS*), `n_build` (*Cloud Build (SLSA L3)*), `n_registry` (*Artifact Registry*).
  - **L4 — Verification & PQC Workload Mesh (`Verify`)**: `n_mesh` (*Workload Identity & PQC Transit*), `n_binauth` (*Binary Authorization*), `n_analysis` (*Artifact Analysis*).
  - **L5 — Protected Runtime & Posture (`Comply/Audit`)**: `n_sds` (*Supply Chain & Zero-Trust Posture*), `n_prod` (*Protected Production Runtime*).
- **6 Architectural Lens Filters**: `All Views`, `Zero-Trust Perimeter`, `Smart SDLC AI Workflows`, `Shift-Left Security`, `SLSA Supply Chain`, and `Binary Auth Policy`.
- **Cubic Bézier Edge Routing & Shift-Left Feedback Loops**: [EdgeRenderer.tsx](./src/components/EdgeRenderer.tsx) routes forward flows, horizontal peer handoffs (`IAP + mTLS`, `SPIFFE mTLS`), and upward shift-left rejection/vulnerability loops (`e5` *Reject* to `n_ide`, `e12` *Vuln Found* to `n_pr` along the right gutter) with exact `B(0.5)` on-curve labels and accessible markers.
- **Accessible Payload Inspector & Mobile Parity**: [Inspector.tsx](./src/components/Inspector.tsx) provides a keyboard-accessible dialog (`Esc` + focus return) with `Prev`/`Next` stepping, single GCP documentation link, and copyable JSON payloads (`in-toto v1 / SLSA v1.0`, `PlatformPolicy`, `Container Analysis VULNERABILITY`, `SCC Finding`). Below `768px`, [MobileTopologyList.tsx](./src/components/MobileTopologyList.tsx) renders a clean vertical 5-layer list without canvas pan/zoom clipping.

---

## End-to-End Topology

```mermaid
flowchart TD
    subgraph L1["L1: Zero-Trust Access & Dev Intake"]
        ZT["n_zt: Zero-Trust Access Gate (Chrome Enterprise + IAP + Cloud Armor)"]
        IDE["n_ide: Cloud Workstations (VPC-SC + PSC)"]
        BA["n_ba: Smart SDLC Business Analyst (Gemini platform)"]
    end

    subgraph L2["L2: AI Engineering & Review Gates"]
        DEV["n_dev: Software Developer Persona (Gemini Enterprise / Antigravity)"]
        PR["n_pr: AI PR/MR & Semantic Gate (Secure Source Manager + Model Armor)"]
        QA["n_qa: Test/QA Analyst Persona (Gemini platform)"]
    end

    subgraph L3["L3: SLSA L3 Hermetic Supply Chain"]
        OSS["n_oss: Assured OSS (SPDX SBOM + CycloneDX VEX)"]
        BUILD["n_build: Cloud Build Private Pools (in-toto v1 / SLSA v1.0)"]
        REG["n_registry: Artifact Registry (europe-west1)"]
    end

    subgraph L4["L4: Verification & PQC Workload Mesh"]
        MESH["n_mesh: Workload Identity & PQC Transit (SPIFFE + ML-KEM)"]
        BINAUTH["n_binauth: Binary Authorization (PlatformPolicy + CV)"]
        SCAN["n_analysis: Artifact Analysis (CVE + License Scan)"]
    end

    subgraph L5["L5: Protected Runtime & Posture"]
        SDS["n_sds: Supply Chain & Zero-Trust Posture (SCC)"]
        PROD["n_prod: Protected Production Runtime (GKE / Cloud Run)"]
    end

    ZT -->|"IAP + mTLS"| IDE
    BA --> DEV
    DEV --> IDE
    IDE --> PR
    PR -->|"Reject"| IDE
    QA -->|"Test PR"| PR
    PR --> BUILD
    OSS --> BUILD
    OSS --> REG
    BUILD --> REG
    REG --> SCAN
    SCAN -->|"Vuln Found"| PR
    SCAN --> BINAUTH
    REG --> BINAUTH
    MESH -->|"SPIFFE mTLS"| PROD
    BINAUTH --> PROD
    PROD --> SDS
    BINAUTH -->|"CV Posture"| SDS
```

> Deep-dive engineering review and operational notes: [docs/ARCHITECTURE_REVIEW.md](./docs/ARCHITECTURE_REVIEW.md) and [docs/LEARNINGS.md](./docs/LEARNINGS.md).

---

## Architecture Nodes Reference

| Node ID | Layer | Title | Google Cloud Product | Open-Source Alternatives |
| :--- | :---: | :--- | :--- | :--- |
| **`n_zt`** | L1 | Zero-Trust Access Gate | Chrome Enterprise Premium, IAP, Cloud Armor | Pomerium, Teleport, Cloudflare Zero Trust (non-OSS) |
| **`n_ide`** | L1 | Cloud Workstations | Cloud Workstations, VPC-SC, Cloud Code (Preview) | VS Code, Eclipse Che, Coder |
| **`n_ba`** | L1 | Smart SDLC Business Analyst | Gemini platform (Agent Platform) | Local LLMs (Llama 3.3 / 4, Qwen 3, Mistral) via Ollama |
| **`n_dev`** | L2 | Software Developer Persona | Gemini Enterprise / Antigravity (Code Assist) | Continue.dev, Aider, Cline |
| **`n_pr`** | L2 | AI PR/MR & Semantic Gate | Gemini platform, Secure Source Manager, Model Armor | Semgrep, Qodo PR-Agent, SonarQube Community |
| **`n_qa`** | L2 | Test/QA Analyst Persona | Gemini platform | Playwright, Cypress, Selenium |
| **`n_oss`** | L3 | Assured OSS | Assured Open Source Software | OpenSSF Scorecard, Dependency-Track, OpenSSF GUAC |
| **`n_build`** | L3 | Cloud Build (SLSA L3) | Cloud Build Private Pools | Tekton Chains/Pipelines, GitHub Actions, GitLab CI |
| **`n_registry`** | L3 | Artifact Registry | Artifact Registry | Harbor, Zot, Nexus Repository |
| **`n_mesh`** | L4 | Workload Identity & PQC Transit | Cloud Service Mesh (SPIFFE), Private Service Connect | SPIRE, Istio Ambient, Envoy |
| **`n_binauth`** | L4 | Binary Authorization | Binary Authorization (Platform Policies + CV) | Kyverno, OPA Gatekeeper, Sigstore/Cosign |
| **`n_analysis`** | L4 | Artifact Analysis | Artifact Analysis / Container Analysis | Trivy, Grype + Syft, Clair |
| **`n_sds`** | L5 | Supply Chain & Zero-Trust Posture | Security Command Center (SCC) | DefectDojo, Backstage (security plugins), OpenSSF GUAC |
| **`n_prod`** | L5 | Protected Production Runtime | GKE / Cloud Run | Kubernetes, K3s, OpenShift |

---

## Local Development & Deployment

```bash
# Install dependencies (Node.js 22+)
npm install

# Run TypeScript check
npm run lint

# Start Vite dev server on http://127.0.0.1:3000
npm run dev

# Production build
npm run build
```

For Firebase Hosting deployment, configure your project and hosting target and run `./deploy-firebase.sh`.

---

## Standards & Attributions

- **[Chrome Enterprise Premium](https://cloud.google.com/security/products/chrome-enterprise-premium)**, **[Identity-Aware Proxy](https://docs.cloud.google.com/iap/docs/concepts-overview)**, and **[VPC Service Controls](https://docs.cloud.google.com/vpc-service-controls/docs/overview)**
- **[Google Cloud Software Supply Chain Security](https://docs.cloud.google.com/software-supply-chain-security/docs)**
- **[SLSA](https://slsa.dev/)**, **[in-toto Attestation](https://in-toto.io/)**, **[SPDX](https://spdx.dev/)**, **[CycloneDX](https://cyclonedx.org/)**, and **[SPIFFE](https://spiffe.io/)**

---

## License (`CC BY-NC-SA 4.0`)

All original code, topology models, payload examples, and documentation in this repository are licensed under the **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License (`CC BY-NC-SA 4.0`)](./LICENSE.md)**.

You are free to **Share** and **Adapt** this material for **non-commercial purposes** only, provided you credit **Jerome CG Paquay (`@jpaquay`)** and distribute adaptations under the same license. See [`LICENSE.md`](./LICENSE.md) for the full terms.

---

## Contributing

See **[CONTRIBUTING.md](./CONTRIBUTING.md)** for instructions on extending nodes/edges, running type checks, and submitting changes under `CC BY-NC-SA 4.0`.

---
*Jerome CG Paquay (`@jpaquay`) · [/net/dev](https://netdev.be/) · Brussels, Belgium*
