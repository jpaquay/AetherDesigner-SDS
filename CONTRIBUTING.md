# Contributing to `beyond.netdev.be`

Contributions are welcome! This repository is authored and maintained by **Jerome CG Paquay (`@jpaquay`)** at **[https://beyond.netdev.be](https://beyond.netdev.be)**.

Two branches exist:
1. **`main` (live at `https://beyond.netdev.be`)**: Static React 19 + Vite + Tailwind CSS v4 interactive 5-layer Zero-Trust Access & SLSA Level 3 Software Delivery Shield reference topology (`14` nodes, `18` edges, `europe-west1` baseline).
2. **`aether-sre-platform`**: Archived Stage-1 Aether SRE & A2UI Control Plane (React 19 + Express + Kubernetes + Genkit/ADK agent + Flutter Web + Backstage plugins).

---

## Licensing (`CC BY-NC-SA 4.0`)

By submitting a pull request, issue, topology node, payload example, or documentation update, you agree that your contribution is licensed under **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (`CC BY-NC-SA 4.0`)](./LICENSE.md)** (non-commercial use only).

---

## Local Development Setup

### Prerequisites
- **Node.js 22+**
- **npm**
- *(Optional, for `aether-sre-platform` branch only)*: Flutter SDK 3.x and `GEMINI_API_KEY`.

### Quickstart (`main`)
```bash
git clone https://github.com/jpaquay/AetherDesigner-SDS.git
cd AetherDesigner-SDS
npm install
npm run lint
npm run dev
```

---

## Extending Nodes & Edges

All layers, filter lenses, nodes, and directed edges are defined in **[src/data.ts](./src/data.ts)** and typed in **[src/types.ts](./src/types.ts)**:

1. **Add or update `NodeData` in `initialNodes` ([src/data.ts](./src/data.ts))**:
   - Assign `id`, `title`, `layer` (`1`–`5`), `categories`, `gcpProduct`, concise `description` (`<= 115` characters so cards fit cleanly without truncation), `statusBadges`, `payloadLabel`, `payload`, `docsUrl` (verify HTTP `200` on `docs.cloud.google.com`), `ossAlternatives`, `x`/`y` coordinates, and an allowed Lucide `icon` key.
   - Anchor example regions to `europe-west1` and distinguish illustrative event schemas via `payloadLabel`.
2. **Add or update `EdgeData` in `initialEdges` ([src/data.ts](./src/data.ts))**:
   - Specify `{ id, source, target, type: 'success' | 'warning' | 'neutral' | 'error', animated: true, label?, routeHint? }`.
   - Upward shift-left loops use `routeHint: 'local-right'` or `'gutter-right'` so [EdgeRenderer.tsx](./src/components/EdgeRenderer.tsx) keeps curves clear of intermediate cards and places labels at exact cubic Bézier midpoints `B(0.5)`.
3. **Verify `npm run lint` and `npm run build`** before opening a pull request, and keep zero secrets or hardcoded project IDs in the repository.
