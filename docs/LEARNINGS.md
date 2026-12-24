# Engineering Learnings & Operational Notes — `beyond.netdev.be`

| Field | Value |
| :--- | :--- |
| **Module** | `Apps/beyond.netdev.be` |
| **Primary Region** | `europe-west1` |
| **Author Identity** | `jpaquay+github@gmail.com` |
| **Last Audited** | `2026-11-04` |

---

## 1. Architecture & Operational Learnings

- **Documentation Standard**: Standardized on lowercase `docs/` (`docs/LEARNINGS.md`) and canonical `AGENTS.md` with relative `GEMINI.md -> AGENTS.md` and `CLAUDE.md -> AGENTS.md` symlinks under the 3-Tier Workspace Architecture.
- **Security & FinOps Baseline**: Enforces least-privilege IAM, Secret Manager credential loading, regional anchoring in `europe-west1`, and bounded query/API resource guards.
- **AI Model Baseline**: Targets `Gemini Pro` for agentic reasoning and evaluation workflows and `Gemini Flash` for real-time multimodal synthesis where applicable.
- **First-Visitor Clarity & Accessibility (`2026-12-24`)**: Added a 1-line SLSA Build Level 3 orientation banner, `/net/dev Garage` backlink, keyboard/ARIA accessibility on `NodeCard`, `TopBar`, `Controls`, and `Inspector`, replaced dead `"Deploy To Cluster"` with `"Copy Signed Payload JSON"` + GCP docs link, and added an inline first-paint skeleton in `index.html`.
