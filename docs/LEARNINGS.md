# Engineering Learnings & Operational Notes — `beyond.netdev.be`

| Field | Value |
| :--- | :--- |
| **Module** | `Apps/beyond.netdev.be` |
| **Primary Region** | `europe-west1` (Belgium) |
| **Author Identity** | `jpaquay+github@gmail.com` |
| **Last Audited** | `2026-12-25` |

---

## 1. Architecture & Operational Learnings

- **Documentation Standard**: Lowercase `docs/` (`docs/LEARNINGS.md`, `docs/ARCHITECTURE_REVIEW.md`) paired with canonical `AGENTS.md` and relative `GEMINI.md -> AGENTS.md` / `CLAUDE.md -> AGENTS.md` symlinks.
- **Static SPA Hygiene (`main` vs `aether-sre-platform`)**: `main` is strictly a client-side static React 19 + Vite bundle hosted on Firebase Hosting with zero runtime backend or server-side Gemini API. Keep `metadata.json` (`majorCapabilities: []`) and footer labels honest to static reference topology.
- **CSP Level 3 & Firebase Rewrite Traps (`2026-12-25`)**:
  - Externalizing the first-paint boot skeleton from inline `<style>` into `/boot.css` (and stripping inline `style="..."` from boot elements) lets Firebase Hosting enforce `style-src 'self'; style-src-elem 'self'` without `'unsafe-inline'`.
  - A catch-all SPA rewrite (`"**" -> "/index.html"`) serves `index.html` (`text/html`) for missing `/favicon.ico`, `/robots.txt`, and `/sitemap.xml` requests—and the `**/*.ico` `immutable` rule caches that HTML for 1 year. Always ship real static assets in `public/` when using an SPA catch-all rewrite.
- **Domain-to-Content Alignment (`2026-12-25`)**: Because sibling `/net/dev` sites link `beyond.netdev.be` as Zero Trust / BeyondCorp alongside the June 2026 Zero Trust & PQC essay, the graph bridges Chrome Enterprise Premium, IAP, Cloud Armor, VPC-SC, and SPIFFE + `ML-KEM` hybrid TLS directly into the SLSA Build Level 3 Software Delivery Shield (`5` layers, `14` nodes, `18` edges, `europe-west1` grounded).
- **Accessibility & Multi-Viewport Fit (`2026-12-25`)**: Maintain `>= 4.5:1` contrast across every layer (especially dark L2 badges), keep card heights synchronized with SVG anchor offsets (`300x188`), route feedback loops cleanly along a dedicated right gutter with exact `B(0.5)` on-curve labels, and pair the pan/zoom desktop canvas with a native vertical `<768px` list (`MobileTopologyList.tsx`).
