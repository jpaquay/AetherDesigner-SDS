# Contributing to AetherDesigner-SDS (`beyond.netdev.be`)

Thank you for your interest in contributing to **AetherDesigner-SDS** (`https://beyond.netdev.be`), authored and maintained by **Jerome CG Paquay (`@jpaquay`)**!

**AetherDesigner-SDS** unifies two architectural layers:
1. **`main` branch (Live at `https://beyond.netdev.be`)**: The **Secure Delivery Shield (SDS)** Interactive Supply-Chain Architecture Graph Designer — visualizing Google Cloud's 5-layer Software Delivery Shield, Smart SDLC AI personas, SLSA Level 3 hermetic build provenance, Artifact Analysis, Binary Authorization, and Security Command Center posture.
2. **`aether-sre-platform` branch**: The **Aether Designer SRE & A2UI Control Plane** — a multi-plane React 19 + Express + Kubernetes in-cluster telemetry + Genkit/ADK Gemini SRE Chatbot (`src/genkit-sre-agent.ts`) + Flutter Web CanvasKit/Skwasm portal (`a2ui_flutter/`) + Backstage IDP plugins (`backstage/`).

---

## 📜 Licensing & ShareAlike Agreement (`CC BY-SA 4.0`)

By submitting a pull request, issue, architecture node, attestation schema, or documentation update to this repository, you agree that your contribution is licensed under the **[Creative Commons Attribution-ShareAlike 4.0 International (`CC BY-SA 4.0`)](./LICENSE)** license.

---

## 🛠️ Local Development Environment Setup

### Prerequisites
- **Node.js 22+** (`nvm use 22`)
- **npm** or **bun**
- *(Optional, for `aether-sre-platform` branch only)*: Flutter SDK 3.x (`build-a2ui.sh`) and a Google Gemini API key (`GEMINI_API_KEY`).

### Quickstart (`main` — SDS Interactive Graph Designer)
```bash
# 1. Clone the repository
git clone https://github.com/jpaquay/AetherDesigner-SDS.git
cd AetherDesigner-SDS

# 2. Install dependencies
npm install

# 3. Run TypeScript type check
npm run lint

# 4. Launch the Vite development server on http://localhost:3000
npm run dev
```

### Switching to the Aether SRE & A2UI Control Plane Branch
```bash
git checkout aether-sre-platform
npm install
npm run dev
```

---

## 🧩 How to Add or Extend a Supply-Chain Architecture Node

All supply-chain nodes and directed edges in the SDS graph designer are declaratively defined in **[src/data.ts](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/data.ts)** and typed in **[src/types.ts](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/types.ts)**.

To add a new node (for example, Cloud Deploy canary verification or KMS signing):
1. **Define the `NodeData` entry in `initialNodes` ([src/data.ts](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/data.ts))**:
   - Assign a unique `id` (e.g., `n_deploy`), `title`, `layer` (`1` through `5`), and matching `categories` (`All Views`, `Smart SDLC AI Workflows`, `Shift-Left Security`, `SLSA Supply Chain`, `Binary Auth Policy`).
   - Specify `gcpProduct`, `description`, `statusBadges`, `docsUrl`, and open-source equivalents in `ossAlternatives`.
   - Include a realistic, formatted JSON attestation or configuration snippet in `payload` (inspected in the slide-over panel via [Inspector.tsx](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/components/Inspector.tsx)).
   - Position the card on the `1600×1600` canvas using `x` and `y` coordinates and select any Lucide icon name (`icon`).
2. **Connect Directed Edges in `initialEdges` ([src/data.ts](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/data.ts))**:
   - Add `{ id, source, target, type: 'success' | 'warning' | 'neutral' | 'error', animated: true, label?: string }`.
   - Upward feedback loops (`dy < 0`, such as PR rejections or vulnerability findings returning to the IDE) are automatically routed along right-hand cubic Bézier curves by [EdgeRenderer.tsx](file:///usr/local/google/home/jpaquay/dev/Apps/beyond.netdev.be/src/components/EdgeRenderer.tsx).

---

## 🛡️ Security & Pre-Commit Checklist

Before opening a Pull Request, please verify:
- [ ] `npm run lint` (`tsc --noEmit`) completes with **zero errors**
- [ ] `npm run build` cleanly produces the production bundle in `dist/`
- [ ] **Zero Hardcoded Secrets**: Never commit real API keys, tokens, or service account JSON files anywhere in the repository.
- [ ] Proper attribution to **Jerome CG Paquay (`@jpaquay`)** and `CC BY-SA 4.0` licensing headers are preserved.
