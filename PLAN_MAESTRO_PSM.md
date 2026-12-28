# Plan Maestro — Pesimist (Suite Universal de Seguridad de Procesos)

> **Ubicación:** `/home/cnvrg/Notes/Notebook/HTMLs/Pesimist/`  
> **Revisión:** R0.4.0 (Identidad Pesimist + Fase 2 Completa: What-If, LOPA/SIL, Acciones, Ayuda CCPS/AIChE y Comparador/Snapshots)  
> **Fecha:** 2026-12-27  
> **Estándares de referencia:** CCPS RBPS (20 Elementos), IEC 61882 (HAZOP), CCPS Guidelines for Hazard Evaluation Procedures (What-If / Checklist), IEC 61511 (LOPA/SIL), OSHA 1910.119, API RP 754, API RP 752/753/756.

---

## 1. Visión y Principios Rectores

Construir **PSMGo**, un **software web universal de Seguridad de Procesos (PSM)** con núcleo PHA integrado (**HAZOP + What-If / Checklist + LOPA/SIL + Gestión de Acciones**), diseñado desde el día 1 con una arquitectura **modular, ultrarrápida y portable**:

1. **Modular en desarrollo, portable en despliegue:**
   - El código fuente vive separado por módulos limpios (`src/core`, `src/modules/hazop`, `src/modules/whatif`, `src/modules/lopa`, `src/export`, etc.).
   - Un script de compilación ligero (`build/build_portable.py`) empaqueta todo en **un único archivo HTML autocontenido** (`dist/PSMGo_Portable.html`) que funciona con doble clic en cualquier navegador moderno, 100% offline y sin instalar nada.
   - Opcionalmente (Fase 4), puede servirse con un micro-servidor Python local (patrón `AFD`/`Plan`) para autoguardado en disco, historial de versiones y backups diarios automáticos.
2. **Privacidad y soberanía de datos:**
   - Cero dependencias de nube ni telemetría. Toda la información sensible de planta (P&IDs, nodos, escenarios, fallas) permanece local en `IndexedDB` / `LocalStorage` y archivos `.psmgo.json`.
3. **Núcleo Único de PSM (Single Source of Truth):**
   - Equipos/Tags, P&IDs, Matriz de Riesgo, Participantes, Bibliotecas de Salvaguardas/IPLs y Registro de Acciones son **entidades compartidas** por todos los módulos. Un escenario identificado en HAZOP o What-If se promueve a LOPA con un clic, y cualquier recomendación alimenta el mismo tablero global de seguimiento.
4. **Velocidad de taller en vivo (Live Workshop UX):**
   - Interfaz de alta densidad técnica (rejilla 8pt, tema claro/oscuro, contraste WCAG 2.2 AA).
   - Navegación por teclado, edición rápida inline, autocompletado de causas/salvaguardas desde biblioteca y paleta de comandos (`Ctrl+K`).

---

## 2. Arquitectura de Carpetas Propuesta

```text
/home/cnvrg/Notes/Notebook/HTMLs/PSMGo/
├── PLAN_MAESTRO_PSM.md          # Este documento (arquitectura, esquema y roadmap)
├── src/
│   ├── index.html               # Shell principal de la aplicación
│   ├── styles/
│   │   ├── tokens.css           # Design tokens (tema claro/oscuro, tipografía, espaciado 8pt)
│   │   ├── layout.css           # Shell, sidebar, topbar, paneles responsivos
│   │   ├── components.css       # Tablas rápidas, modales, badges, matriz de riesgo
│   │   └── print.css            # Estilos dedicados para reporte PDF / impresión
│   ├── core/
│   │   ├── store.js             # Estado reactivo centralizado + Undo/Redo + persistencia IndexedDB
│   │   ├── schema.js            # Modelo de datos PSM v1.0, validadores y migraciones
│   │   ├── router.js            # Navegación modular entre herramientas PSM
│   │   ├── riskEngine.js        # Motor de Matriz 5x5 configurable (inherente/residual, 4 receptores)
│   │   └── libraries.js         # Catálogos base (palabras guía IEC 61882, IPLs CCPS, etc.)
│   ├── modules/
│   │   ├── dashboard/           # KPIs ejecutivos, matriz de calor, progreso de estudio
│   │   ├── project/             # Datos de planta, PSI (P&IDs, tags, sustancias), equipo y sesiones
│   │   ├── riskMatrix/          # Editor visual de Matriz 5x5 (etiquetas, umbrales, colores, targets)
│   │   ├── hazop/               # Gestión de Nodos, Desviaciones y Planilla HAZOP rápida
│   │   ├── whatif/              # Estudio What-If / Checklist estructurado por sistema/equipo
│   │   ├── lopa/                # Motor LOPA / SIL (f_i, modificadores, IPLs, PFD, RRF, SIL)
│   │   ├── actions/             # Registro global de Recomendaciones y seguimiento de cierre
│   │   └── library/             # Gestor de biblioteca reutilizable (causas, salvaguardas, IPLs, checklists)
│   └── export/
│       ├── exportJson.js        # Exportación / importación .psmgo.json y paquetes de biblioteca
│       ├── exportExcel.js       # Generación .xlsx oficial (portada, HAZOP, What-If, LOPA, acciones, matriz)
│       ├── exportMarkdown.js    # Exportación estructurada para Obsidian / Logseq
│       └── exportReport.js      # Reporte ejecutivo imprimible / PDF
├── vendor/                      # Librerías JS minificadas locales (ej. xlsx/SheetJS) para 100% offline
├── build/
│   └── build_portable.py        # Empaquetador a dist/PSMGo_Portable.html
├── dist/                        # Entregables portables listos para doble clic
└── datos/                       # Proyectos .psmgo.json de ejemplo y backups locales
```

---

## 3. Modelo de Datos Universal PSM (`schemaVersion: "1.0.0"`)

El estado completo de un proyecto se serializa en un único archivo `.psmgo.json` con estructura normalizada:

| Entidad | Contenido Principal | Relación con otros módulos |
| :--- | :--- | :--- |
| `meta` | ID proyecto, nombre, planta/unidad, cliente, revisión, fecha, idioma, tema. | Encabezado de todos los reportes. |
| `psi` | Listado de P&IDs (`tag`, `rev`), Equipos (`tag`, `tipo`, `P_dis`, `T_dis`), Sustancias y Límites Operativos Seguros (SOLs). | Referenciado por Nodos HAZOP, LOPA y futuros MOC/PSSR. |
| `team` & `sessions` | Integrantes (nombre, rol, disciplina, empresa) y registro de sesiones de taller (fecha, horas, asistentes, nodos cubiertos). | Trazabilidad oficial de auditoría PHA / OSHA 1910.119. |
| `riskMatrix` | Matriz 5×5 configurable: 5 niveles de Severidad × 4 receptores (**Personas, Ambiente, Activos/Producción, Reputación**), 5 niveles de Frecuencia, niveles de riesgo (Bajo / Medio / Alto / Extremo), colores y frecuencias objetivo para LOPA. | Evaluador único para HAZOP (inherente y residual), LOPA y futuras herramientas. |
| `libraries` | Palabras guía + Parámetros (IEC 61882), causas frecuentes, salvaguardas típicas y catálogo de **IPLs CCPS** con PFD nominales auditables (BPCS `1e-1`, Alarma con operador `1e-1`, PSV `1e-2`, Dique/contención `1e-2`, SIS SIL 1–3, etc.). | Autocompletado instantáneo en taller en vivo. |
| `hazop.nodes[]` | Nodos (`id`, `codigo`, `nombre`, `intencionDiseno`, `parametrosNormales`, `pids[]`, `equipos[]`, `estado`). | Agrupa desviaciones y escenarios. |
| `hazop.scenarios[]` | Filas HAZOP: `nodeId`, `parametro`, `palabraGuia`, `desviacion`, `causa`, `consecuencia`, `riesgoInherente {P,A,E,R, F}`, `salvaguardas[]`, `riesgoResidual {P,A,E,R, F}`, `requiereLopa`, `lopaId`, `actionIds[]`, `notas`. | Enlace directo 1:1 con LOPA y 1:N con Acciones. |
| `whatif.sections[]` | Áreas, sistemas, equipos o categorías de checklist (`id`, `codigo`, `nombre`, `descripcion`, `pids[]`, `equipos[]`, `estado`). | Organiza preguntas What-If y listas de verificación. |
| `whatif.scenarios[]` | Filas What-If: `sectionId`, `pregunta` (*"¿Qué pasaría si...?"*), `categoria` (`What-If` / `Checklist`), `causa`, `consecuencia`, `riesgoInherente {P,A,E,R, F}`, `salvaguardas[]`, `riesgoResidual {P,A,E,R, F}`, `requiereLopa`, `lopaId`, `actionIds[]`, `notas`. | Comparte Matriz 5×5, biblioteca de salvaguardas, promoción a LOPA y Acciones. |
| `lopa.studies[]` | Escenarios LOPA vinculados (desde HAZOP o What-If): `sourceType` (`HAZOP`/`WHATIF`), `scenarioId`, `eventoIniciador`, `frecuenciaIniciadora` ($f_i^I$), `modificadoresCondicionales[]` ($P_{ig}, P_{occ}, P_{fat}$), `ipls[]` (con verificación de independencia y `pfd`), `frecuenciaMitigada` ($f_i^C = f_i^I \cdot \prod P_{mod} \cdot \prod PFD_j$), `frecuenciaObjetivo`, `rrfRequerido`, `silRequerido` (Sin SIL / SIL 1 / SIL 2 / SIL 3 / Rediseño >SIL 3). | Retroalimenta el riesgo y genera recomendaciones de SIF/SIS. |
| `actions[]` | Recomendaciones centralizadas: `codigo` (ej. `REC-001`), `origen` (`HAZOP`/`WHATIF`/`LOPA`/`MOC`), `origenId`, `descripcion`, `responsable`, `disciplina`, `prioridad`, `fechaCompromiso`, `estado` (`Abierta`, `En Proceso`, `Cerrada`, `Rechazada`), `evidenciaCierre`. | Tablero global de seguimiento y KPIs de cierre. |

---

## 4. Diseño de Funcionalidades Clave

### 4.1 Módulo HAZOP (Estudio y Taller en Vivo)
- **Panel de Nodos (columna izquierda):** Crear, duplicar, reordenar y marcar progreso de cada nodo (Pendiente / En taller / Completado), mostrando intención de diseño y P&IDs asociados.
- **Planilla HAZOP rápida:**
  - Generación rápida de desviaciones combinando **Parámetros** (Flujo, Presión, Temperatura, Nivel, Composición, Fase, Reacción, Servicio Auxiliar) × **Palabras Guía** (NO, MÁS, MENOS, INVERSO, ASÍ COMO, PARTE DE, OTRO QUE, ANTES/DESPUÉS).
  - Edición fluida por teclado (`Tab`, `Enter`, `Ctrl+D` para duplicar escenario con misma desviación, `Ctrl+S` guardar, `Ctrl+Z/Y` deshacer/rehacer).
  - Selector visual rápido de **Riesgo Inherente y Residual** (clic abre mini-matriz 5×5 por receptor P/A/E/R y calcula automáticamente el nivel más crítico).
  - Chips de salvaguardas con autocompletado desde biblioteca y etiqueta visual si califican como IPL.
  - Botón directo **"Enviar a LOPA"** en cualquier escenario de alto riesgo o marcado por el equipo.

### 4.2 Módulo What-If / Checklist (PHA Ágil y Estructurado)
- **Organización por Secciones / Subsistemas:** Agrupa el estudio por unidad, equipo, operación (arranque, parada, mantenimiento, carga/descarga) o tema de seguridad (servicios auxiliares, factores humanos, ubicación de instalaciones).
- **Modo Híbrido What-If + Checklist:**
  - Registro ágil de preguntas *"¿Qué pasaría si...?"* con lluvia de ideas rápida en taller.
  - **Plantillas de Checklists CCPS precargadas** (importables con un clic) para evitar omisiones en: Equipos de Proceso, Instrumentación/Control, Servicios Auxiliares, Factores Humanos, Almacenamiento y Facility Siting.
- **Integración total con el núcleo PSMGo:** Usa la misma Matriz 5×5 (inherente y residual), autocompletado de salvaguardas/IPLs, botón **"Enviar a LOPA"** y creación directa de recomendaciones en el tablero global de Acciones.

### 4.3 Módulo LOPA / SIL (IEC 61511)
- Importa automáticamente Causa, Consecuencia y Salvaguardas marcadas como IPL desde el escenario HAZOP o What-If vinculado.
- **Cálculo en tiempo real:**
  $$f_i^C = f_i^I \times \left(\prod P_{\text{cond}}\right) \times \left(\prod PFD_{\text{IPL}}\right)$$
  $$\text{RRF}_{\text{requerido}} = \frac{f_i^C}{f_{\text{objetivo}}}$$
- **Clasificación SIL automática:**
  - $\text{RRF} \le 1$: Riesgo tolerable (no requiere SIF adicional).
  - $1 < \text{RRF} \le 10$: Mitigación adicional o SIL a evaluar (según criterio corporativo).
  - $10 < \text{RRF} \le 100$: **SIL 1** ($10^{-2} \le PFD < 10^{-1}$).
  - $100 < \text{RRF} \le 1{,}000$: **SIL 2** ($10^{-3} \le PFD < 10^{-2}$).
  - $1{,}000 < \text{RRF} \le 10{,}000$: **SIL 3** ($10^{-4} \le PFD < 10^{-3}$).
  - $\text{RRF} > 10{,}000$: **Requiere rediseño intrínsecamente seguro** (alerta destacada).
- **Auditoría de reglas CCPS:** Alerta automática si el usuario intenta acreditar >1 capa del mismo BPCS o una alarma dependiente del mismo transmisor que el evento iniciador.

### 4.4 Matriz de Riesgo 5×5 Configurable
- Plantilla inicial estilo Oil & Gas (Personas, Ambiente, Activos, Reputación × Frecuencias A–E o 1–5).
- Edición completa en caliente: renombrar niveles, ajustar descripciones por receptor, reasignar colores/niveles de cada celda (5×5) y configurar la frecuencia tolerable objetivo ($f_{\text{objetivo}}$) por severidad para LOPA.
- Exportación/importación de plantillas de matriz por cliente (ej. YPF, Chevron, PAE, genérica CCPS).

### 4.5 Exportación e Interoperabilidad
- **Excel (`.xlsx`):** Libro multi-hoja con anchos de columna ajustados, encabezados estilizados, colores de riesgo y filtros activos:
  1. `Portada y Resumen`
  2. `Equipo y Sesiones`
  3. `Matriz de Riesgo`
  4. `Planilla HAZOP`
  5. `Planilla What-If`
  6. `Análisis LOPA-SIL`
  7. `Registro de Acciones`
- **Reporte Ejecutivo / PDF:** Vista optimizada para impresión con resumen gerencial, KPIs, matriz de calor (inherente vs residual), tabla de escenarios críticos y plan de acciones.
- **JSON (`.psmgo.json`):** Respaldo íntegro, versionable e intercambiable.
- **Markdown (`.md`):** Generación de nota estructurada con frontmatter YAML, enlaces `[[Nodo]]` / `[[Tag]]` y tablas limpias para **Obsidian / Logseq**.

---

## 5. Roadmap de Desarrollo por Fases

| Fase | Alcance y Entregables | Criterio de Validación |
| :--- | :--- | :--- |
| **Fase 1: Núcleo PSMGo + HAZOP MVP** | Estructura `src/`, sistema de diseño (tokens claro/oscuro), `store.js` con IndexedDB + `.psmgo.json`, Proyecto/PSI/Equipo, **Matriz 5×5 configurable**, **Módulo HAZOP completo** y script `build_portable.py` generando `dist/PSMGo_Portable.html`. | Crear un proyecto con 2 nodos y 5 escenarios, editar matriz 5×5, guardar/recargar y abrir `PSMGo_Portable.html` con doble clic offline. |
| **Fase 2: What-If + LOPA/SIL + Acciones + Taller** | **Módulo What-If / Checklist** (con plantillas CCPS), **Módulo LOPA/SIL** enlazado a HAZOP y What-If con validación CCPS de IPLs, **Registro global de Acciones**, **Sesiones de taller**, **Biblioteca reutilizable** con autocompletado, Undo/Redo y atajos de teclado. | Cargar un checklist What-If, promover escenarios de HAZOP y What-If a LOPA, calcular SIL 2 con verificación de RRF, generar recomendaciones y cerrarlas en el tablero de Acciones. |
| **Fase 3: Exportación + Dashboard** | **Dashboard Ejecutivo** (matriz de calor inherente vs residual, distribución de SILs y acciones), **Exportación `.xlsx` oficial** (incluyendo HAZOP y What-If), **Reporte imprimible/PDF** y **Exportación Markdown** (Obsidian/Logseq). | Exportar `.xlsx` y verificar todas las hojas en LibreOffice/Excel; generar PDF limpio; exportar `.md` válido para Obsidian/Logseq. |
| **Fase 4: Expansión Suite Universal PSMGo** | Módulos enchufables sobre el mismo núcleo: **BowTie SVG interactivo**, **MOC (Gestión del Cambio)**, **PSSR**, **Indicadores API RP 754 (Tier 1–4)** y **micro-servidor Python local opcional** (autoguardado en `datos/` con historial de versiones). | Ejecutar al menos un flujo cruzado HAZOP/What-If → BowTie → MOC compartiendo los mismos tags, matriz y acciones. |

---

## 6. Control de Revisiones (Change Log)

| Revisión | Fecha | Responsable | Alcance del Cambio |
| :--- | :--- | :--- | :--- |
| **R0.1.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Creación de carpeta `hazop/` y redacción del Plan Maestro de la Suite Universal de PSM (arquitectura modular/portable, modelo de datos v1.0, diseño funcional HAZOP/LOPA/SIL/Matriz 5×5 y roadmap en 4 fases). |
| **R0.2.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Renombrado del software a **PSMGo** (`PSMGo_Portable.html`, `.psmgo.json`) e incorporación del **Módulo What-If / Checklist** como módulo de primera clase en el núcleo PHA (modelo de datos, plantillas CCPS, promoción a LOPA, hoja Excel dedicada y promoción a Fase 2). |
| **R0.3.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Renombrado de carpeta a `PSMGo/` e implementación completa de **Fase 1**: sistema de diseño claro/oscuro, núcleo reactivo (`store.js`, `schema.js`, `riskEngine.js`, `libraries.js`), Proyecto/PSI/Equipo, Editor de Matriz 5×5 configurable, Módulo HAZOP completo (Nodos + Planilla inline + selector 5×5 + salvaguardas/IPL CCPS), exportar/importar `.psmgo.json` y compilador `build_portable.py` generando `dist/PSMGo_Portable.html`. |
| **R0.4.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Renombrado definitivo a **Pesimist** (`Pesimist/`, `dist/Pesimist_Portable.html`, `.pesimist.json`) e implementación completa de **Fase 2**: **Centro de Ayuda CCPS / AIChE** contextual (`F1` y botones `?` con tablas de eventos iniciadores, PFDs IPL, SIL IEC 61511, RBPS 20 elementos y API RP 754/752/520/571), **Módulo What-If / Checklist** con plantillas CCPS, **Módulo LOPA / SIL** enlazado a HAZOP/What-If con auditoría de reglas CCPS, **Tablero Global de Acciones**, y **Comparador de Escenarios + Snapshots** (guardar/restaurar instantáneas y comparar revisiones o escenarios lado a lado). |
| **R0.5.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Cierre de hallazgos críticos de Auditoría (`AUD-01` a `AUD-05`): exclusión matemática real (`PFD=1.0`) de IPLs con Causa Común en LOPA, persistencia dual `IndexedDB + localStorage` con alerta de error en topbar, modal unificado de Salvaguardas con guía interactiva de IPL/PFD/reducción de riesgo y selector `iplType`, vinculador de consecuencias equivalentes entre nodos (`🔗 Nodo`) en HAZOP y What-If, preservación de scroll y guardrails en vivo en What-If, y corrección técnica de los 5 ejemplos completos. |
| **R0.6.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Control de **Cobertura de Desvíos IEC 61882 por Nodo** (`X/12` desvíos) + registro rápido **"Sin consecuencias"** en fila compacta + mejoras de espacio/repetitividad/búsqueda (colapsar Sidebar `☰`, colapsar Nodos `◧`, Modo Compacto `⇅` y **Búsqueda Global `Ctrl+K`**) + cierre de hallazgos Ronda 2 (`R2-01` race condition IndexedDB, `R2-02` desbloqueo de `sharedInstrument` al corregir Tag en LOPA, `R2-03` alerta CCPS PFD<0.1 en preview, `R2-04` reset `sharedInstrument` al importar de otro nodo y `R2-06` memoria de guía desplegable). |
| **R0.7.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Fix de colapso de panel de Nodos (`grid-template-columns: 1fr`), detalle extendido de instrumento iniciador (`causeInstrumentTag` multi-tag + `causeInstrumentDetail`), **redimensionado manual de columnas** por arrastre + selector `⚙ Columnas` (Modo Lectura Amplia) + filtro por Parámetro, **% Avance Global y por Nodo** (barras de progreso), e implementación completa de **Fase 3**: **Dashboard Ejecutivo** con Matriz de Calor 5×5 Inherente vs Residual + **Exportación a Excel Multi-Hoja (7 hojas `.xls`)**, **Reporte Imprimible/PDF (`print.css`)** y **Exportación Markdown (Obsidian/Logseq)**. |
| **R0.8.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Cumplimiento integral **OSHA 1910.119(e) / Crawley & Tyler**: plantilla en 1 clic de **Nodo Global (`N-00` Plant-Wide)** en HAZOP (servicios auxiliares, antorcha, Facility Siting API 752/753, eventos externos), **Registro de Asistencia por Sesión** e **Incidentes Previos** en Proyecto/PSI, **Parking Lot** con promoción 1-clic a Acción formal en Acciones, **Revalidación 5 Años / Delta HAZOP (MOCs)** en Comparador, y 8ª hoja `Cumplimiento_OSHA` en Excel + secciones completas en Markdown. |
| **R0.9.0** | 2026-12-27 | Antigravity (`ing_quimico_psm` + `ui_ux_designer`) | Incorporación de **6 Casos Canónicos de Bibliografía** importables en 1 clic a HAZOP desde `📘 Guía CCPS → 📚 Casos de Bibliografía` (Rotura de tubo en intercambiador CCPS/API 521, Pérdida de reflujo en destilación CCPS/Kister, Sobrellenado de tanque CSB Buncefield/API 2350, Colapso por vacío Trevor Kletz/API 2000, Runaway térmico en reactor CSTR CCPS/Levenspiel y Flujo inverso en compresor centrífugo Crawley & Tyler/API 617). |
| **R0.9.1** | 2026-12-27 | chemworks / Antigravity | Limpieza total de referencias residuales `PSMGo` / `PesimistGo` → **Pesimist**, incorporación de **soporte bilingüe ES / EN** (`src/core/i18n.js` con botón `🌐 EN / ES` en Topbar), diseño e integración de **logo SVG temático de Seguridad de Procesos + ironía Pesimist** (`src/assets/pesimist-logo.svg`, favicon y sidebar) y actualización de `README.md` y repositorio Git local. |
| **R0.9.2** | 2026-12-27 | chemworks / Antigravity | Vista de **Inicio (`🏠 Inicio y Calidad Nodos`)** como pantalla base: Guía de Buenas Prácticas para definir nodos (5 principios IEC 61882/Crawley & Tyler + tabla de partición de equipos típicos) y **Auditor Automático Nodo por Nodo** con puntaje de calidad (`0–100%`) y checklist de 6 criterios en vivo. |
| **R0.9.3** | 2026-12-27 | chemworks / Antigravity | Enriquecimiento completo de todos los ejemplos HAZOP (6 casos canónicos de bibliografía + 2 nodos demo): **diagramas P&ID vectoriales SVG** con límites de Nodo marcados, citas exactas de libro/capítulo/norma, límites físicos (`nodeLimits`), múltiples desviaciones por nodo, importación completa del nodo + P&ID en 1 clic y visor **`📐 Ver P&ID`** en la cabecera de HAZOP. |
| **R1.0.0** | 2026-12-27 | chemworks / Antigravity | **Fase 4 Completa — Pesimist v1.0.0 (Suite Universal PSM):** Módulo **BowTie SVG Interactivo** (vinculado a escenarios HAZOP + descarga `.svg`), Módulo **MOC & PSSR** (Gestión del Cambio + Checklist Pre-Arranque con semáforo `AUTORIZADO` / `BLOQUEADO`), Módulo **Indicadores API RP 754 (Tier 1–4)** con Pirámide SVG en vivo y cálculo automático de Tasas PSE, y **Micro-Servidor Local Python** (`server/iniciar_pesimist_local.py`) con historial de versiones y backups diarios. |
| **R1.0.1** | 2026-12-28 | chemworks / Antigravity | Rediseño completo del **Módulo BowTie SVG** con layout limpio estilo CCPS / BowTieXP (barreras alineadas en serie sobre cada rama sin solapamiento), **editor interactivo completo** (Peligro, Evento Tope, múltiples Amenazas, Barreras Preventivas/Mitigadoras con estado Efectiva/Degradada/Causa Común y Factores de Degradación, Consecuencias, e importación desde HAZOP) + **Manual Completo de BowTie paso a paso** (`📘 Guía CCPS → ⧖ Manual BowTie`). |
| **R1.0.2** | 2026-12-28 | chemworks / Antigravity | Incorporación en `📘 Guía CCPS` de la pestaña **`🔁 Retenciones (API 598 / 521)`** con tasas de fuga admisibles de fábrica (líquido `3 × NPS` cc/min, gas `0.042 × NPS` m³/h / `1.5 × NPS` SCFH, asiento metálico vs resiliente), modos de falla reales en flujo inverso (API RP 521) y tabla de recomendaciones de mitigación para HAZOP/LOPA. |
| **R1.1.0** | 2026-12-28 | chemworks / Antigravity | **Fase 5 — Diferenciales de Mercado (`v1.1.0`):** **Marcador Visual de P&ID** (`pidMarkupView.js`, HTML5 Canvas con resaltador de nodos por color, pines numerados y descarga `.png`), **Matriz Causa–Efecto (C&E)** interactiva (`causeEffectView.js`, celdas `X/D/L` + CSV), **Verificador Hardware SIF/SIL (IEC 61511)** con cálculo `1oo1/1oo2/2oo3` y generador de **SRS (`.md`)** (`sifCalcView.js`), y **Módulo FMEA/FMECA** con cálculo automático de `RPN = S×O×D` (`fmeaView.js`). |
| **R1.1.1** | 2026-12-28 | chemworks / Antigravity | Incorporación de **4 Manuales Desde Cero** integrados en `📘 Guía CCPS` + botones contextuales `📘 Manual ...` y `F1` en cada módulo: **Manual SIF / SIL (IEC 61511)**, **Manual Matriz Causa–Efecto (C&E)**, **Manual FMEA / RPN (escalas 1–10)** y **Manual Marcador de P&ID**. |
| **R1.2.0** | 2026-12-28 | chemworks / Antigravity | **Fase 6 — Integración Total (`v1.2.0`):** Módulo **Screening PST / Sobrepresión Chevron / BLEVE** (`screeningView.js`), **conexión directa 1-clic `LOPA → Verificador SIF → Matriz C&E`**, **Biblioteca Maestra Corporativa (`.library.json`) + Importador HAZOP desde CSV** (`libraryView.js`), **Logo de Cliente personalizable** en portada de Dashboard/PDF, y **Scaffold Nativo Tauri v2** (`desktop-tauri/`) listo para compilar `.exe` ~6 MB. |
| **R1.2.1** | 2026-12-28 | chemworks / Antigravity | **Suite Maestra Completa de 10 Nodos con Diagramas P&ID SVG** (`createFullBibliographyProject()`): incorpora 2 nuevos casos canónicos con diagrama P&ID (`BIB-07` Horno Fuego Directo H-701 API 560 y `BIB-08` Contactora TEG C-801 GPSA/Campbell), botón en 1 clic **`📦 Cargar 10 Nodos con Diagramas`** (en Inicio, Proyecto/PSI y Guía CCPS) que carga los 10 nodos + LOPA automáticos + BowTie + C&E + SIF + FMEA, y archivo `datos/Suite_Completa_10_Nodos_Diagramas.pesimist.json`. |
| **R1.2.2** | 2026-12-28 | chemworks / Antigravity | Botón **`🧹 Limpiar (0)`** siempre accesible en Topbar para vaciar el proyecto actual y empezar desde 0, y generación de **10 archivos `.pesimist.json` individuales completos** (1 por ejemplo, cada uno con P&ID SVG, HAZOP, LOPA, BowTie, Acciones y Snapshot) en `datos/ejemplos/` vía `build/generate_example_jsons.js`. |
| **R1.2.3** | 2026-12-28 | chemworks / Antigravity | Incorporación de **5 ejemplos adicionales de Oil & Gas con diagramas P&ID SVG** (`BIB-09` a `BIB-13`), llevando el catálogo a **15 archivos `.pesimist.json` individuales** en `datos/ejemplos/` + Suite Maestra de 15 nodos (`datos/Suite_Completa_15_Nodos_Diagramas.pesimist.json`). |
| **R1.2.4** | 2026-12-28 | chemworks / Antigravity | Anonimización de metadatos de autoría (`chemworks` + email noreply de GitHub) y configuración de despliegue automático en **GitHub Pages** (`.github/workflows/pages.yml`) para ejecutar **Pesimist** directamente desde el navegador en `https://chemworks.github.io/Pesimist/`. |
| **R1.2.5** | 2026-12-28 | chemworks / Antigravity | Actualización de vitrina pública en GitHub: 5 capturas widescreen (`1680×960`) en `docs/screenshots/`, renovación completa de `README.md` con badges, demo en vivo y tabla de los 15 casos Oil & Gas, incorporación de `LICENSE` (MIT) y borradores de lanzamiento en `docs/LAUNCH_POSTS.md`. |
