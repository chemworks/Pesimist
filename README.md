<p align="center">
  <img src="src/assets/pesimist-logo.svg" width="110" height="110" alt="Pesimist Logo" />
</p>

<h1 align="center">Pesimist</h1>
<p align="center">
  <strong>Universal Process Safety Management (PSM) Suite — 100% Offline, Single-File HTML, Zero Telemetry</strong><br/>
  <em>"If it can fail, we'll find it first." / "Si puede fallar, lo encontraremos antes."</em>
</p>

<p align="center">
  <a href="https://chemworks.github.io/Pesimist/"><img src="https://img.shields.io/badge/Live_Demo-GitHub_Pages-2563eb?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo" /></a>
  <a href="https://chemworks.github.io/Pesimist/Pesimist_Portable.html"><img src="https://img.shields.io/badge/Download-Offline_Portable_(618_KB)-10b981?style=for-the-badge" alt="Download Portable" /></a>
  <img src="https://img.shields.io/badge/Bilingual-EN_%2F_ES-f59e0b?style=for-the-badge" alt="Bilingual EN / ES" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=for-the-badge" alt="MIT License" /></a>
</p>

<p align="center">
  <strong>Standards:</strong> CCPS RBPS / LOPA (AIChE) · IEC 61882 (HAZOP) · IEC 61511 (SIL / SIF) · OSHA 29 CFR 1910.119(e) · API RP 520 / 521 / 598 / 752 / 753 / 754 / 2000 / 2350
</p>

---

## Why Pesimist?

Most Process Safety tools (HAZOP, LOPA, BowTie, SIL) require expensive per-seat licenses, heavy installations, or uploading confidential plant P&IDs to third-party clouds.

**Pesimist** is a free, open-source, **100% client-side PSM workbench** that runs directly in any modern browser — online via GitHub Pages or completely air-gapped from a single portable HTML file (`dist/Pesimist_Portable.html`). **Zero accounts, zero backend tracking, zero plant data leaves your machine.**

- **Try it now (0 install):** 👉 **[https://chemworks.github.io/Pesimist/](https://chemworks.github.io/Pesimist/)**
- **Use offline in refineries / plants:** download [`dist/Pesimist_Portable.html`](dist/Pesimist_Portable.html) and double-click.
- **1-click 15-node Oil & Gas Master Study:** load 15 canonical Oil & Gas / Chemical Engineering scenarios (with SVG P&IDs, LOPA, BowTie, C&E, SIF and FMEA) directly from the **Home** screen or from [`datos/ejemplos/`](datos/ejemplos/).

---

## Screenshots

### HAZOP Worksheet (IEC 61882) & Live Common-Cause Guardrails
![HAZOP Worksheet](docs/screenshots/01_hazop_worksheet.png)

### Integrated Vector SVG P&ID Viewer with Node Boundaries
![SVG P&ID Viewer](docs/screenshots/02_hazop_pid_viewer.png)

### Interactive Editable CCPS BowTie SVG Studio
![CCPS BowTie SVG](docs/screenshots/03_bowtie_svg.png)

### LOPA / SIL Calculator (IEC 61511) with Automatic Common-Cause IPL Exclusion
![LOPA SIL Calculator](docs/screenshots/04_lopa_sil.png)

### Executive PSM Dashboard — Inherent vs. Residual 5×5 Risk Heatmaps & Reports
![Executive Dashboard](docs/screenshots/05_dashboard_matrix.png)

---

## Complete Module Suite

| Category | Modules & Capabilities |
| :--- | :--- |
| **Core & Governance** | **Home & Node Quality Auditor** (0–100% live IEC 61882 score), **Project & PSI** (P&IDs, Equipment P/T ratings, Session Attendance Log, Previous Incidents OSHA 1910.119, Custom Client Logo), **Configurable 5×5 Risk Matrix** (4 receptors: People, Environment, Assets, Reputation). |
| **PHA Core** | **HAZOP (IEC 61882)** with 12-deviation coverage tracker, *"No Consequences"* slim rows, Plant-Wide Global Node (`N-00`), resizable/filterable columns, multi-tag initiating instrument, cross-node consequence linker (`🔗 Node`) & SVG P&ID viewer. **What-If / Checklist** with CCPS/API templates and live guardrails. |
| **Quantitative & Safety Instrumented** | **LOPA / SIL** (CCPS initiating event & IPL presets, conditional modifiers, **mathematical `PFD = 1.0` exclusion** for common-cause / shared-instrument IPLs), **SIF/SIL Hardware Verifier** (`1oo1` / `1oo2` / `2oo3` + SRS `.md` export), **Cause & Effect Matrix (C&E)** (`X/D/L` + CSV) with 1-click `LOPA → SIF → C&E` linking, **PST / Chevron Overpressure / BLEVE Screening**. |
| **Visual & Reliability** | **Editable CCPS BowTie SVG** (degradation factors, barrier health, HAZOP import, `.svg` export), **Visual P&ID Markup Canvas** (node highlighter, numbered pins, `.png` export), **FMEA / FMECA** (`RPN = S × O × D`). |
| **Lifecycle & PSM Ops** | **Actions & Parking Lot**, **Compare, Snapshots & 5-Year Revalidation (Delta HAZOP / MOCs)**, **MOC & PSSR** (`AUTHORIZED / BLOCKED` gate), **API RP 754 Tier 1–4 KPIs** (live SVG pyramid & PSE rates), **Master Library (`.library.json`) & CSV HAZOP Importer**. |
| **Built-in Knowledge (`F1`)** | **CCPS / AIChE Help Center** with beginner-to-senior manuals for HAZOP, What-If, LOPA/SIL, BowTie, SIF/SIL, C&E, FMEA, P&ID Markup, Chevron `≤10% MAWP` vs `900#→150#` spec-break criteria, and **API 598 / 521 check valve leakage rates**. |
| **Exports & UI** | **8-sheet Excel (`.xls`)**, **Executive Printable PDF**, **Obsidian/Logseq Markdown (`.md`)**, `.pesimist.json` portable files, **5 Visual Themes + Live Custom CSS**, **Bilingual EN / ES** toggle. |

---

## 15 Ready-to-Load Oil & Gas / Process Examples

Every example in [`datos/ejemplos/`](datos/ejemplos/) is a standalone `.pesimist.json` file with its own SVG P&ID, HAZOP node, LOPA study, BowTie, actions, and snapshot (plus [`datos/Suite_Completa_15_Nodos_Diagramas.pesimist.json`](datos/Suite_Completa_15_Nodos_Diagramas.pesimist.json) with all 15 combined):

1. `01` — Spec Break `900# → 150#` & 3-Phase Separator `V-101` (API 521 / Chevron)
2. `02` — Condensate Pumping System `P-101A/B` (Deadhead / Check Valve Reverse Flow)
3. `03` — Shell & Tube Heat Exchanger `E-201` Tube Rupture (CCPS / API 521)
4. `04` — Stabilizer / Distillation Column `T-301` Loss of Reflux (CCPS / Kister)
5. `05` — Atmospheric Storage Tank `TK-401` Overfill (CSB Buncefield / API 2350)
6. `06` — Atmospheric Tank `TK-402` Vacuum Collapse (Trevor Kletz / API 2000)
7. `07` — Exothermic CSTR Reactor `R-501` Thermal Runaway (CCPS / Levenspiel)
8. `08` — Centrifugal Gas Compressor `K-601` Reverse Flow / Surge (Crawley & Tyler / API 617)
9. `09` — Fired Heater `H-701` Tube Rupture / Flameout (API 560 / NFPA 85)
10. `10` — TEG Dehydration Contactor `C-801` Gas Blow-By & BTEX (GPSA / Campbell)
11. `11` — Amine Absorber `C-901` H2S Breakthrough & Foaming (GPSA Sec. 21)
12. `12` — Flare Knock-Out Drum `V-1001` Liquid Carryover / Cryogenic Embrittlement (API 521)
13. `13` — LPG Pressurized Sphere `TK-1101` External Fire & BLEVE (API 2510 / CCPS)
14. `14` — Gas-Liquid Pig Receiver `PR-1201` Closure Opening Under Pressure (ASME VIII / API 6D)
15. `15` — Steam Boiler `B-1301` Low Water Level & Dry Firing (ASME Sec. I / NFPA 85)

---

## Development & Self-Hosting

```bash
# 1. Edit modular source files in src/ and rebuild single-file portable HTML
python3 build/build_portable.py

# 2. Optional: run local Python server with daily JSON backups (for intranet teams)
python3 server/iniciar_pesimist_local.py
```

Native desktop wrapper scaffold (~6 MB executable) is also included in [`desktop-tauri/`](desktop-tauri/).

---

## Contact & Contributing

- **Maintainer:** `chemworks`
- **Feedback, Bug Reports & Feature Requests:** [Open a GitHub Issue](https://github.com/chemworks/Pesimist/issues)
- **License:** [MIT License](LICENSE)
