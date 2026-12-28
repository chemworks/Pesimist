# Pesimist — Launch & Promotion Posts (Ready to Paste)

---

## 1. Reddit — `r/ChemicalEngineering` / `r/ProcessSafety` (English)

**Title:**
`I built Pesimist: a free, 100% offline, single-file HTML Process Safety suite (HAZOP, LOPA/SIL, editable BowTie SVG, C&E Matrix, FMEA & 15 Oil & Gas P&ID examples)`

**Body:**
Hi everyone,

I got tired of seeing teams either struggle with messy Excel HAZOP sheets or pay huge per-seat licenses just to run workshops, review LOPA math, or sketch a BowTie — and obviously nobody wants to upload confidential plant P&IDs to a random cloud SaaS.

So I built **Pesimist** (*"If it can fail, we'll find it first."*): a free, open-source Process Safety Management (PSM) suite that runs **100% client-side in your browser** (zero backend, zero accounts, zero telemetry — plant data never leaves your PC). You can also download it as a single 618 KB portable HTML file to run completely air-gapped on a plant laptop.

- **Live Demo (0 install):** https://chemworks.github.io/Pesimist/
- **GitHub Repo (MIT License):** https://github.com/chemworks/Pesimist

**What's inside:**
- **HAZOP (IEC 61882):** 12-deviation coverage tracking per node, Plant-Wide Global Node (`N-00`), multi-tag initiating instruments, live common-cause guardrails, cross-node consequence linking, and an integrated vector SVG P&ID viewer.
- **LOPA / SIL (IEC 61511):** CCPS initiating event & IPL presets, conditional modifiers, and **automatic mathematical exclusion (`PFD = 1.0`)** if someone tries to double-count an IPL sharing the same transmitter/loop as the initiating cause.
- **Editable CCPS BowTie SVG:** Threats, preventive/mitigative barriers, degradation factors, HAZOP import, and `.svg` export.
- **SIF/SIL Hardware Verifier + Cause & Effect Matrix + FMEA/FMECA + PST/BLEVE Screening + MOC/PSSR + API RP 754 KPIs.**
- **Exports:** 8-sheet Excel (`.xls`), printable Executive PDF, Markdown (Obsidian/Logseq), and portable `.pesimist.json`.
- **15 ready-to-load Oil & Gas / Chemical Engineering examples** (Spec Break 900#→150#, Tube Rupture, Column Loss of Reflux, Buncefield Tank Overfill, Vacuum Collapse, CSTR Runaway, Compressor Surge, Fired Heater, TEG Contactor, Amine H2S, Flare KO Drum, LPG Sphere BLEVE, Pig Receiver, Boiler Dry Firing) with SVG P&IDs.
- **Bilingual EN / ES** toggle + 5 themes + custom CSS.

To test it in 10 seconds: open the live link, switch to **EN** in the top-right corner if needed, and click **Load 15-Node Master Study** on the Home screen.

Would love brutal, honest feedback from practicing PHA facilitators, process engineers, and PSM leads — what's missing or what would trip up a real live workshop?

---

## 2. Hacker News — `Show HN` (English)

**Title:**
`Show HN: Pesimist – Offline HAZOP, LOPA/SIL, and BowTie suite in a single HTML file`

**URL:**
`https://chemworks.github.io/Pesimist/`

**First Comment:**
Hi HN! I built Pesimist, a client-side Process Safety Management (PSM) workbench for chemical and oil & gas engineers (HAZOP, What-If, LOPA/SIL, editable CCPS BowTie SVG, Cause & Effect Matrix, SIF hardware verifier, FMEA, MOC/PSSR, and API RP 754 KPIs).

Everything compiles into a single 618 KB offline HTML file (`dist/Pesimist_Portable.html`) with zero external dependencies, zero build step required to run, and zero telemetry — important in industrial plants where P&IDs and hazard analyses cannot leave air-gapped laptops.

It includes a 1-click 15-node canonical Oil & Gas study (with vector SVG P&IDs) so anyone can explore the workflow immediately, plus 8-sheet Excel, PDF, and Markdown exports.

Repo (MIT): https://github.com/chemworks/Pesimist — happy to hear any technical or UX feedback!

---

## 3. LinkedIn / Comunidades de Oil & Gas e Ingeniería de Procesos (Español)

**Post:**
🛠️ **Lancé Pesimist: una suite libre y 100% offline de Seguridad de Procesos (HAZOP, LOPA/SIL, BowTie SVG, Matriz C&E y FMEA)**

*"Si puede fallar, lo encontraremos antes."*

Quienes facilitamos o participamos en estudios PHA sabemos el dilema: o peleamos con planillas Excel interminables llenas de errores de copia, o dependemos de licencias carísimas — y en planta los P&IDs confidenciales no se pueden subir a la nube.

Por eso desarrollé **Pesimist**, una herramienta open-source que corre **100% en tu navegador sin servidor ni telemetría** (los datos nunca salen de tu PC), y también se descarga en un **único archivo HTML portable de 618 KB** para usar sin internet en refinería o yacimiento.

✅ **Qué incluye:**
- **HAZOP (IEC 61882)** con control de cobertura de desvíos, Nodo Global `N-00`, alertas de causa común en vivo y visor P&ID SVG.
- **LOPA / SIL (IEC 61511)** con tablas CCPS y exclusión matemática automática (`PFD = 1.0`) si un IPL comparte instrumento con la causa iniciadora.
- **Editor BowTie SVG** estilo CCPS, **Verificador SIF/SIL**, **Matriz Causa-Efecto**, **FMEA**, **MOC/PSSR**, **API RP 754** y **Screening PST/BLEVE**.
- **15 casos completos de Oil & Gas** con diagramas P&ID SVG listos para cargar en 1 clic (Spec Break 900#→150#, Rotura de tubo, Torre estabilizadora, Tanque API 650/2350, Compresor, Horno, TEG, Aminas, Antorcha, Esfera GLP, Trampa de Scraper, Caldera).
- **Exportación** a Excel (8 hojas), PDF ejecutivo y Markdown. Bilingüe **ES / EN**.

👉 **Probalo gratis sin instalar nada:** https://chemworks.github.io/Pesimist/
💻 **Código abierto (MIT) y descarga offline:** https://github.com/chemworks/Pesimist

¿Qué módulo o criterio normativo sumarías para tu próximo taller HAZOP? Te leo en los comentarios o en GitHub Issues.

#ProcessSafety #HAZOP #LOPA #SIL #BowTie #IngenieriaQuimica #OilAndGas #PSM #CCPS #OpenSource
