# Architecture, Security & Design Review — `beyond.netdev.be`

> **Review Date:** December 25, 2026
> **Author & Maintainer:** Jerome CG Paquay (`@jpaquay`)
> **Target Portal:** `https://beyond.netdev.be` (Firebase Hosting)
> **Repository:** `https://github.com/jpaquay/AetherDesigner-SDS`
> **License:** Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (`CC BY-NC-SA 4.0`)

---

## 1. Executive Summary & Repository Genealogy

`beyond.netdev.be` bridges two engineering layers across its Git history:

1. **Stage 1 (`aether-sre-platform` branch)**: Preserves the full multi-plane React 19 + Express + Kubernetes + Genkit/ADK SRE Chatbot + Flutter Web + Backstage IDP prototype (`src/genkit-sre-agent.ts`, `a2ui_flutter/`, `backstage/`).
2. **Stage 2 (`main` branch — Live at `https://beyond.netdev.be`)**: A zero-backend, static React 19 + Vite + Tailwind CSS v4 topology explorer. Following the December 25, 2026 cross-estate audit (Option A), `main` was expanded from a 12-node SDS-only diagram into a **5-layer, 14-node, 18-edge Zero-Trust Access & SLSA Build Level 3 Software Delivery Shield** reference architecture grounded in `europe-west1`.

---

## 2. Architecture & Component Overview (`main`)

```mermaid
flowchart TD
    App["App.tsx (Filter, Selection, Fit-to-Viewport, Edge Legend, Footer)"] --> TopBar["TopBar.tsx (Estate Nav, View Filters, Reduce Motion)"]
    App --> Canvas["Desktop Pan/Zoom Canvas (1640x1500, L1-L5 Swimlanes)"]
    App --> MobileList["MobileTopologyList.tsx (<768px Accessible Vertical L1-L5 List)"]
    Canvas --> Edges["EdgeRenderer.tsx (Cubic Bézier Routing + B(0.5) On-Curve Labels)"]
    Canvas --> Nodes["NodeCard.tsx (300x188 AA-Contrast Cards L1-L5)"]
    App --> Inspector["Inspector.tsx (Accessible Dialog, Prev/Next Step, JSON Copy, GCP Docs)"]
```

### Key Architectural Improvements (Dec 25, 2026 Overhaul)
- **Unified Zero-Trust + SLSA L3 Topology ([src/data.ts](../src/data.ts))**:
  - Added `n_zt` (*Chrome Enterprise Premium, IAP, Cloud Armor*) in L1 and `n_mesh` (*Cloud Service Mesh SPIFFE, Private Service Connect, ML-KEM hybrid TLS*) in L4, linking identity-aware ingress and cryptographic workload identity directly to the SLSA L3 pipeline.
  - Updated deprecated GCP references (`Vertex AI` -> `Gemini platform`, `Cloud Source Repositories` -> `Secure Source Manager`, `Gemini for Google Cloud` -> `Gemini Enterprise / Antigravity`) and verified all 14 `docsUrl` targets on `docs.cloud.google.com`.
  - Replaced legacy/invented schemas with standards-aligned examples: `in-toto v1 / SLSA v1.0` (`n_build`), `gs://cloud-aoss-metadata/` free-tier Python reference (`n_oss`), `PlatformPolicy` (`n_binauth`), `Container Analysis` `VULNERABILITY` (`n_analysis`), `SCC Finding` (`n_sds`), and digest-pinned GKE Pod spec (`n_prod`), all labeled clearly via `payloadLabel` and anchored in `europe-west1`.
- **Responsive Geometry, WCAG AA Contrast & Accessibility**:
  - Fixed Layer 2 badge contrast (`#81C995` on dark `#202124` + `#34A853/20`, `6.09:1`), Layer 1/Inspector `#1967D2` (`5.37:1` on white), and error edge labels `#C5221F` (`5.50:1`).
  - Added L1–L5 swimlane `<h2>` headings above `<h3>` cards, removed `line-clamp-2` truncation, fixed `1280x720` viewport fit, routed `e12` (*Vuln Found*) through the right gutter (`x = 1520`), removed the hardcoded mock minimap, and added [MobileTopologyList.tsx](../src/components/MobileTopologyList.tsx) for `<768px` viewports.
  - Upgraded [Inspector.tsx](../src/components/Inspector.tsx) to an accessible `role="dialog"` with `Escape` handling, focus restoration, `Prev`/`Next` stepping, and non-wrapping `<pre>` payload overflow.

---

## 3. Security, CSP Level 3 & Hygiene Matrix

| ID | Severity | Location | Finding | Resolution |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **P1** | `index.html`, `public/boot.css`, `firebase.json` | Inline `<style>` skeleton in `index.html` previously required `'unsafe-inline'` in CSP `style-src` / `style-src-elem`. | **RESOLVED**: Externalized boot skeleton CSS to `public/boot.css` and tightened `firebase.json` CSP to `style-src 'self'; style-src-elem 'self'`. |
| **SEO-01** | **P1** | `index.html`, `public/`, `firebase.json` | Missing canonical URL, favicons, OG/Twitter tags, `TechArticle` JSON-LD, `robots.txt`, and `sitemap.xml`; Firebase `**` rewrite served `index.html` (`immutable`) for `/favicon.ico`. | **RESOLVED**: Added `public/favicon.svg`, `public/favicon.ico`, `public/robots.txt`, `public/sitemap.xml`, `og-beyond.png` card metadata, canonical link, and explicit header rules in `firebase.json`. |
| **LEG-01** | **P0** | `LICENSE.md`, `README.md`, `package.json`, `metadata.json` | License conflicted across `CC BY-NC-SA 4.0`, `CC-BY-SA-4.0`, and `"even commercially"` prose; `metadata.json` claimed server-side Gemini API on a static SPA. | **RESOLVED**: Standardized all manifests and docs to `CC-BY-NC-SA-4.0` (`CC BY-NC-SA 4.0`) and cleared `majorCapabilities: []`. |
| **HYG-01** | **P2** | `public/gtag-init.js`, `vite.config.ts` | Orphaned `gtag-init.js` alongside unified `nd-analytics.js`, and unused `jspdf`/`html2canvas` Rollup chunk rule. | **RESOLVED**: Deleted `public/gtag-init.js` and removed unused manual chunk branch in `vite.config.ts`. |
