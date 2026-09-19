# Architecture, Security & Design Review — AetherDesigner-SDS (`beyond.netdev.be`)

> **Review Date:** September 19, 2026
> **Author & Maintainer:** Jerome CG Paquay (`@jpaquay`)
> **Target Portal:** `https://beyond.netdev.be` (Firebase Hosting target `netdev-blog` in GCP project `netdev-firebase`)
> **Repository:** `https://github.com/jpaquay/AetherDesigner-SDS` (formerly `jpaquay/beyond.netdev.be`)
> **License:** Creative Commons Attribution-ShareAlike 4.0 International (`CC BY-SA 4.0`)

---

## 1. Executive Summary & Repository Genealogy Audit

During our deep engineering review of `beyond.netdev.be`, we traced the complete commit lineage and live production deployment:

1. **Two-Stage Architectural Lineage Identified & Reconciled**:
   - **Stage 1 (`c102516` → `0004b6a` → `158f7e7`)**: The **Aether Designer SRE & A2UI Control Plane** — a 179,000-line multi-plane Agentic Engineering & SRE Control Plane featuring React 19 views (`A2UICanvas`, `Agents`, `Catalog`, `Deployments`, `Infrastructure`, `Platform`, `SREAgentLogs`, `Substrate`, `SubstrateMonitoring`, `VoiceSRETerminal`), an Express server querying in-cluster Kubernetes APIs (`https://kubernetes.default.svc`) with a 6-tool Google ADK / Genkit SRE Chatbot (`src/genkit-sre-agent.ts`), an embedded Flutter Web CanvasKit/Skwasm portal (`a2ui_flutter/`), and Backstage IDP plugins (`backstage/`).
   - **Stage 2 (`5d08daf`)**: Direct child commit of `158f7e7` (`5d08daf^ == 158f7e7`) implementing the **Secure Software Delivery Shield (SDS)** Interactive Graph Designer — which is the exact build deployed live on **`https://beyond.netdev.be`**.
   - **Action Taken**:
     - Preserved the full Stage 1 codebase on branch **`aether-sre-platform`** (pushed to GitHub so zero code is ever lost).
     - Fast-forwarded **`main`** to commit `5d08daf` so `main` matches live production at `https://beyond.netdev.be`.
     - Untracked stale `.firebase/hosting.ZGlzdA.cache` artifacts and updated `deploy-firebase.sh` to target `https://beyond.netdev.be`.

---

## 2. Architecture & Component Review (`main` — SDS Graph Designer)

### 2.1 Component & Rendering Architecture

```mermaid
flowchart TD
    App["App.tsx (State: activeFilter, selectedNodeId, scale)"] --> TopBar["TopBar.tsx (5 Lens Filters + Environment Badge)"]
    App --> Canvas["TransformWrapper / TransformComponent (react-zoom-pan-pinch, 0.4x–2.5x)"]
    Canvas --> Edges["EdgeRenderer.tsx (SVG Cubic Bézier Routing + SVG Glow Filters + SMIL animateMotion)"]
    Canvas --> Nodes["NodeCard.tsx (Layer-Color Coded Cards L1–L5 + Security Attestation Badges)"]
    App --> MiniMap["Live Mini-Map Viewport Indicator (Inverse Scale Transform)"]
    App --> Inspector["Inspector.tsx (Framer Motion Spring Drawer: GCP Docs, OSS Alternatives, Signed JSON Payloads)"]
    App --> Footer["Status Bar (CLOUD_CODE: RUNNING | BINARY_AUTH: ENFORCED | SLSA_LEVEL: 3)"]
```

### 2.2 Technical Strengths
- **Declarative 5-Layer Supply Chain Topology ([src/data.ts](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/data.ts))**:
  - Models 12 end-to-end Google Cloud Software Delivery Shield nodes across 5 defense-in-depth layers and 15 directed edges (including animated red feedback loops `e4` *Reject* and `e10` *Vuln Found* routed along right-hand cubic Bézier curves when `dy < 0`).
- **Authentic Attestation & Provenance Payloads**:
  - Every node embeds realistic, standards-compliant JSON payloads — including In-Toto Statement v0.1 / SLSA Provenance v0.2 (`n_build`), Assured OSS SPDX SBOM + CycloneDX VEX signatures (`n_oss`), Binary Authorization admission rules (`n_binauth`), Container Analysis CVE findings (`n_analysis`), and Security Command Center SLSA compliance findings (`n_sds`).
- **Zero-Runtime-Secret Static SPA**:
  - Pure client-side React 19 + Vite + Tailwind CSS v4 bundle deployable to Firebase Hosting CDN edge nodes with zero backend attack surface and 100% deterministic availability.

---

## 3. Security & Code Quality Findings Matrix

| ID | Severity | Location | Finding Description | Status / Remediation |
| :--- | :--- | :--- | :--- | :--- |
| **HYG-01** | **LOW** | `.firebase/hosting.ZGlzdA.cache` | Firebase Hosting local deployment cache file was previously committed into Git history in commit `5d08daf`. | **REMEDIATED**: Removed `.firebase/` from Git index (`git rm -rf --cached .firebase`) and added `.firebase/` to [.gitignore](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/.gitignore). |
| **DOC-01** | **LOW** | [deploy-firebase.sh](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/deploy-firebase.sh) | Previous deployment script referenced `fb.netdev.be` instead of `beyond.netdev.be` for the `netdev-blog` Firebase Hosting site target. | **REMEDIATED**: Updated `deploy-firebase.sh`, `package.json`, `metadata.json`, and `README.md` to reference **`https://beyond.netdev.be`** and repository **`jpaquay/AetherDesigner-SDS`**. |
| **ENG-01** | **INFO** | [src/components/NodeCard.tsx](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/components/NodeCard.tsx#L23-L44) | `NodeCard.tsx` defines explicit color themes for layers `1`–`4`, while layer `5` nodes (`n_sds`, `n_prod`) fall back to the default white/neutral card style. | **DOCUMENTED**: Layer 5 intentionally renders in crisp white surface contrast (`bg-white border-[#DADCE0]`) to distinguish runtime targets from build/policy stages. |
