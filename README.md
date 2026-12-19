# 🛡️ AetherDesigner-SDS (`beyond.netdev.be`)

[![Live Portal](https://img.shields.io/badge/Live_Portal-beyond.netdev.be-4285F4?style=for-the-badge&logo=googlecloud&logoColor=white)](https://beyond.netdev.be)
[![SLSA Level 3](https://img.shields.io/badge/Supply_Chain-SLSA_Level_3-34A853?style=for-the-badge&logo=securityscorecard&logoColor=white)](https://slsa.dev/)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC_BY--NC--SA_4.0-ef9421?style=for-the-badge&logo=creativecommons&logoColor=white)](./LICENSE.md)
[![Powered by Gemini](https://img.shields.io/badge/AI_Workflows-Vertex_AI_%26_Gemini-8b5cf6?style=for-the-badge&logo=google&logoColor=white)](https://cloud.google.com/vertex-ai)
[![Aether SRE Branch](https://img.shields.io/badge/Branch-aether--sre--platform-0f172a?style=for-the-badge&logo=kubernetes&logoColor=white)](https://github.com/jpaquay/AetherDesigner-SDS/tree/aether-sre-platform)

**AetherDesigner-SDS** (hosted live at **[https://beyond.netdev.be](https://beyond.netdev.be)**) is an interactive **Google Cloud Software Delivery Shield (SDS) & SLSA Level 3 Supply-Chain Architecture Designer** paired with the **Aether Agentic SRE Control Plane**.

Authored and maintained by **Jerome CG Paquay ([@jpaquay](https://github.com/jpaquay))**, this repository captures two complementary architectural planes:
1. **`main` branch (Live at [https://beyond.netdev.be](https://beyond.netdev.be))**: **Secure Software Delivery Shield (SDS) Interactive Architecture Graph Designer** — a zoomable, filterable 5-layer graph canvas with animated SVG Bézier edge telemetry and a slide-over attestation/payload inspector.
2. **[`aether-sre-platform` branch](https://github.com/jpaquay/AetherDesigner-SDS/tree/aether-sre-platform)**: **Aether Designer SRE & A2UI Control Plane** — a full-stack React 19 + Express + Kubernetes in-cluster telemetry portal featuring a 6-tool Google ADK / Genkit SRE Chatbot (`src/genkit-sre-agent.ts`), an embedded Flutter Web CanvasKit/Skwasm portal (`a2ui_flutter/`), and Backstage IDP plugins (`backstage/`).

---

## ✨ Core Capabilities (`main` — SDS Interactive Graph Designer)

- **5 Defense-in-Depth Supply Chain Layers & 12 Interactive Nodes**:
  - **Layer 1 (Intake & Managed IDE Perimeter — Blue)**: *Smart SDLC Business Analyst* (`n_ba`) & *Cloud Workstations* (`n_ide`).
  - **Layer 2 (AI-Augmented Development & Quality Gates — Dark Slate)**: *Software Developer Persona* (`n_dev`), *AI PR/MR Evaluator* (`n_pr`), & *Test/QA Analyst Persona* (`n_qa`).
  - **Layer 3 (SLSA Level 3 Supply Chain & Hermetic Build — Amber)**: *Assured OSS* (`n_oss`), *Cloud Build* (`n_build`), & *Artifact Registry* (`n_registry`).
  - **Layer 4 (Shift-Left Analysis & Cryptographic Admission Control — Green)**: *Artifact Analysis / Container Analysis* (`n_analysis`) & *Binary Authorization* (`n_binauth`).
  - **Layer 5 (Protected Runtime & Security Command Center — White Surface)**: *Production Runtime GKE / Cloud Run* (`n_prod`) & *Software Delivery Shield Dashboard* (`n_sds`).
- **5 Architectural Lens Filters**:
  - Instantly isolate `All Views`, `Smart SDLC AI Workflows`, `Shift-Left Security`, `SLSA Supply Chain`, or `Binary Auth Policy` with smooth opacity transitions across nodes and edges.
- **Animated SVG Bézier Routing & Shift-Left Feedback Loops**:
  - Custom SVG renderer ([EdgeRenderer.tsx](./src/components/EdgeRenderer.tsx)) with Gaussian glow filters and SMIL `<animateMotion>` particles visualizing both forward promotion pipelines (`#34A853` green) and automated shift-left rejection loops (`#EA4335` red *Reject* and *Vuln Found* feedback edges).
- **Slide-Over Cryptographic Payload Inspector**:
  - Clicking any node opens a spring-animated drawer ([Inspector.tsx](./src/components/Inspector.tsx)) displaying the GCP product mapping, verified security attestations, open-source equivalents (`Sigstore/Cosign`, `Kyverno`, `Tekton`, `Trivy`, `Harbor`, `OpenSSF Scorecard`, `Backstage`), official GCP documentation links, and signed JSON provenance/attestation payloads.

---

## 🏗️ End-to-End SDS Supply Chain Topology

```mermaid
flowchart TD
    subgraph L1["Layer 1: Intake & Managed IDE Perimeter"]
        BA["n_ba: Smart SDLC Business Analyst (Vertex AI)"]
        IDE["n_ide: Cloud Workstations (Cloud Code Source Protect + VPC-SC)"]
    end

    subgraph L2["Layer 2: AI-Augmented Development & Review Gates"]
        DEV["n_dev: Software Developer Persona (Gemini Code Assist)"]
        PR["n_pr: AI PR/MR Evaluator (Vertex AI + CSR)"]
        QA["n_qa: Test/QA Analyst Persona (Vertex AI)"]
    end

    subgraph L3["Layer 3: SLSA Level 3 Hermetic Supply Chain"]
        OSS["n_oss: Assured OSS (SPDX SBOM + CycloneDX VEX)"]
        BUILD["n_build: Cloud Build (SLSA Level 3 Provenance)"]
        REG["n_registry: Artifact Registry (Signed Container Repo)"]
    end

    subgraph L4["Layer 4: Vulnerability Scanning & Admission Policy"]
        SCAN["n_analysis: Artifact Analysis (On-Demand CVE & License Scan)"]
        BINAUTH["n_binauth: Binary Authorization (Require Attestations)"]
    end

    subgraph L5["Layer 5: Protected Runtime & Posture Telemetry"]
        PROD["n_prod: Production Runtime (GKE / Cloud Run)"]
        SDS["n_sds: Software Delivery Shield (Security Command Center)"]
    end

    BA --> DEV
    DEV --> IDE
    IDE --> PR
    PR -->|"Reject (Shift-Left)"| IDE
    PR --> BUILD
    QA --> BUILD
    OSS --> BUILD
    BUILD --> REG
    REG --> SCAN
    SCAN -->|"Vuln Found (Shift-Left)"| IDE
    SCAN --> BINAUTH
    REG --> BINAUTH
    BINAUTH --> PROD
    PROD --> SDS
    SCAN --> SDS
```

> 📖 **Deep-Dive Architecture & Security Audit**: See **[docs/ARCHITECTURE_REVIEW.md](./docs/ARCHITECTURE_REVIEW.md)** for the full component review, repository genealogy (`main` vs. `aether-sre-platform`), and security/hygiene audit matrix.

---

## 📋 Complete Directory of SDS Architecture Nodes

| Node ID | Layer | Title | Google Cloud Product | Security Attestations | Open-Source Alternatives |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`n_ba`** | L1 | Smart SDLC Business Analyst | Vertex AI | `Vertex AI`, `Structured Intake` | Local LLMs (Llama 3, Mistral) via Ollama |
| **`n_ide`** | L1 | Cloud Workstations | Cloud Workstations, Cloud Code | `VPC Perimeter`, `Real-time Scan` | VS Code, Eclipse Che, Coder |
| **`n_dev`** | L2 | Software Developer Persona | Gemini for Google Cloud | `Gemini Powered` | Continue.dev, Tabnine |
| **`n_pr`** | L2 | AI PR/MR Evaluator | Vertex AI, Cloud Source Repositories | `AI Review`, `Security Gate` | Semgrep (Rules), Brakeman |
| **`n_qa`** | L2 | Test/QA Analyst Persona | Vertex AI | `Auto QA` | Playwright, Cypress, Selenium |
| **`n_oss`** | L3 | Assured OSS | Assured Open Source Software | `Verified Packages`, `SBOM` | OpenSSF Scorecard, Dependency-Track |
| **`n_build`** | L3 | Cloud Build | Cloud Build | `SLSA Level 3`, `Hermetic` | Tekton Pipelines, GitHub Actions, GitLab CI |
| **`n_registry`** | L3 | Artifact Registry | Artifact Registry | `Secure Repo` | Harbor, Nexus Repository |
| **`n_analysis`** | L4 | Artifact Analysis | Artifact Analysis / Container Analysis | `Vuln Scan`, `License Check` | Trivy, Clair, Grype |
| **`n_binauth`** | L4 | Binary Authorization | Binary Authorization | `Attestations Verified` | Kyverno, OPA Gatekeeper, Sigstore/Cosign |
| **`n_prod`** | L5 | Production Runtime | GKE / Cloud Run | `GKE`, `Protected` | Kubernetes (Vanilla), K3s, OpenShift |
| **`n_sds`** | L5 | Software Delivery Shield | Security Command Center | `Dashboard` | DefectDojo, Backstage (Security Plugins) |

---

## 🚀 Local Development & Cloud Deployment

### 1. Local Development
```bash
# Install dependencies (Node.js 22+)
npm install

# Run TypeScript type check
npm run lint

# Start Vite development server on http://localhost:3000
npm run dev
```

### 2. Production Deployment (Firebase Hosting)
```bash
# Configure your Firebase project and hosting target, then run lint + Vite build + deploy
FIREBASE_PROJECT_ID=your-gcp-project FIREBASE_HOSTING_TARGET=your-hosting-target ./deploy-firebase.sh
```

---

## 🙏 Credits & Open Standards Attributions

**AetherDesigner-SDS (`beyond.netdev.be`)** is authored and maintained by **Jerome CG Paquay ([@jpaquay](https://github.com/jpaquay))** and builds upon open software supply-chain standards and cloud-native security frameworks:

- **[Google Cloud Software Delivery Shield](https://cloud.google.com/software-delivery-shield)** — End-to-end software supply chain security architecture across Cloud Workstations, Assured OSS, Cloud Build, Artifact Registry, Artifact Analysis, Binary Authorization, and Security Command Center.
- **[SLSA — Supply-Chain Levels for Software Artifacts (OpenSSF)](https://slsa.dev/)** — Build provenance and supply-chain integrity framework (SLSA Level 3).
- **[In-Toto Attestation Framework](https://in-toto.io/)**, **[SPDX](https://spdx.dev/)**, & **[CycloneDX](https://cyclonedx.org/)** — Standardized cryptographic statement, SBOM, and VEX vulnerability exploitability schemas.
- **Cloud-Native Open-Source Ecosystem** — Highlighting interoperable OSS alternatives including **Sigstore / Cosign**, **Kyverno**, **OPA Gatekeeper**, **Tekton Pipelines**, **Trivy**, **Grype**, **Harbor**, **OpenSSF Scorecard**, **Dependency-Track**, and **Backstage**.

---

## 📜 License (`CC BY-NC-SA 4.0`)

This project, its interactive architecture models, attestation schemas, and documentation are licensed under the **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License (`CC BY-NC-SA 4.0`)](./LICENSE.md)**.

You are free to **Share** (copy and redistribute) and **Adapt** (remix, transform, and build upon) this work for any purpose, even commercially, provided you give appropriate credit to **Jerome CG Paquay (`@jpaquay`)** (**Attribution**) and distribute your contributions under the same license (**ShareAlike**). See [`LICENSE`](./LICENSE.md) for the full legal text.

---

## 🤝 Contributing

Contributions are welcome! Please read **[CONTRIBUTING.md](./CONTRIBUTING.md)** for instructions on adding new SDS supply-chain nodes, extending lens filters, working with the `aether-sre-platform` branch, and submitting pull requests under `CC BY-NC-SA 4.0`.

<!-- BEGIN_FOOTER -->
---
*Built with ❤️ by the Agentic Platform Team at ⚡[web3.netdev.be](https://web3.netdev.be/)⚡*
<!-- END_FOOTER -->
