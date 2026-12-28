/* ==========================================================================
   Pesimist — Complete Bilingual UI/UX Engine (Español / English)
   Translates static shell, dynamic view text, counters, options & placeholders.
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  const LANG_KEY = 'pesimist_lang_v1';

  const STATIC_EN = {
    brand_sub: 'Universal PSM Suite',
    sec_core: 'Project Core',
    sec_pha: 'PHA Modules',
    sec_reports: 'Reports & Knowledge',
    sec_next: 'Universal PSM Suite',
    nav_home: 'Home & Node Quality',
    nav_project: 'Project & PSI',
    nav_matrix: '5×5 Risk Matrix',
    nav_hazop: 'HAZOP',
    nav_whatif: 'What-If / Checklist',
    nav_lopa: 'LOPA / SIL',
    nav_actions: 'Actions & Parking Lot',
    nav_dashboard: 'Dashboard & Reports',
    nav_compare: 'Compare & Snapshots',
    nav_help: 'CCPS / AIChE Guide',
    nav_bowtie: 'BowTie SVG',
    nav_pid: 'P&ID Markup',
    nav_ce: 'Cause & Effect Matrix',
    nav_sif: 'SIF / SIL Verifier',
    nav_screening: 'PST / BLEVE Screening',
    nav_fmea: 'FMEA / FMECA',
    nav_library: 'Master Library & CSV',
    nav_moc: 'MOC & PSSR',
    nav_kpi754: 'API RP 754 (Tier 1–4)',
    footer_offline: 'Offline · 100% Local',
    btn_search: '🔍 Search (Ctrl+K)',
    btn_guide: '📘 CCPS Guide',
    btn_clear: '🧹 Clear (0)',
    btn_open: 'Open JSON',
    btn_save: 'Save JSON',
    btn_theme: '🎨 Themes / CSS'
  };

  const STATIC_ES = {
    brand_sub: 'Suite Universal PSM',
    sec_core: 'Núcleo del Proyecto',
    sec_pha: 'Módulos PHA',
    sec_reports: 'Reportes y Conocimiento',
    sec_next: 'Suite PSM Universal',
    nav_home: 'Inicio y Calidad Nodos',
    nav_project: 'Proyecto y PSI',
    nav_matrix: 'Matriz de Riesgo 5×5',
    nav_hazop: 'HAZOP',
    nav_whatif: 'What-If / Checklist',
    nav_lopa: 'LOPA / SIL',
    nav_actions: 'Acciones',
    nav_dashboard: 'Dashboard & Reportes',
    nav_compare: 'Comparar & Snapshots',
    nav_help: 'Guía CCPS / AIChE',
    nav_bowtie: 'BowTie SVG',
    nav_pid: 'Marcador P&ID',
    nav_ce: 'Matriz Causa–Efecto',
    nav_sif: 'Verificador SIF / SRS',
    nav_screening: 'Screening PST / BLEVE',
    nav_fmea: 'FMEA / FMECA',
    nav_library: 'Biblioteca & CSV',
    nav_moc: 'MOC & PSSR',
    nav_kpi754: 'API RP 754 (Tier 1–4)',
    footer_offline: 'Offline · 100% Local',
    btn_search: '🔍 Buscar (Ctrl+K)',
    btn_guide: '📘 Guía CCPS',
    btn_clear: '🧹 Limpiar (0)',
    btn_open: 'Abrir JSON',
    btn_save: 'Guardar JSON',
    btn_theme: '🎨 Temas / CSS'
  };

  /* Exact UI phrase dictionary (ES -> EN) across all 9 views & modals */
  const PHRASE_EN = {
    // Home View
    'Inicio — Buenas Prácticas y Auditoría de Nodos HAZOP': 'Home — HAZOP Node Best Practices & Quality Audit',
    'Verifica nodo por nodo si tu partición en P&IDs, intención de diseño y cobertura cumplen IEC 61882 / CCPS / Crawley & Tyler.': 'Audit each node against IEC 61882 / CCPS / Crawley & Tyler criteria for P&ID boundaries, design intent, and deviation coverage.',
    '⚡ Ir al Taller HAZOP': '⚡ Go to HAZOP Workshop',
    '◔ Dashboard & Reportes': '◔ Dashboard & Reports',
    '📚 Casos de Bibliografía': '📚 Bibliography Cases',
    'Gestionar Nodos en HAZOP →': 'Manage Nodes in HAZOP →',
    'Abrir Nodo →': 'Open Node →',
    'Los 5 Principios de un Nodo Bien Definido (IEC 61882 / Crawley & Tyler)': '5 Principles of a Well-Defined Node (IEC 61882 / Crawley & Tyler)',
    'Guía Rápida: Cómo Dividir Equipos Típicos en Nodos': 'Quick Guide: How to Split Typical Equipment into Nodes',
    'Nombre y P&ID': 'Name & P&ID',
    'Calidad': 'Quality',
    'Checklist de Validación del Nodo (6 Criterios CCPS / IEC 61882)': 'Node Validation Checklist (6 CCPS / IEC 61882 Criteria)',
    'Acción': 'Action',
    'Nombre y alcance claros': 'Clear name & scope',
    'Intención de diseño definida': 'Design intent defined',
    'Parámetros normales / MAWP': 'Normal params / MAWP',
    'P&ID(s) vinculados': 'Linked P&ID(s)',
    'Tamaño de nodo adecuado': 'Healthy node size',
    'Sin alertas críticas / cobertura': 'No critical alerts / coverage',
    'Equipo / Sistema': 'Equipment / System',
    'Partición Recomendada en Nodos': 'Recommended Node Split',

    // Project / PSI View
    'Proyecto, PSI y Equipo de Estudio': 'Project, PSI & Study Team',
    'Información de Seguridad de Procesos (PSI) compartida por todos los módulos de Pesimist.': 'Process Safety Information (PSI) shared across all Pesimist modules.',
    'Cargar Proyecto Demo': 'Load Demo Project',
    'Nuevo Proyecto en Blanco': 'New Blank Project',
    'Nodos HAZOP': 'HAZOP Nodes',
    'Escenarios Analizados': 'Analyzed Scenarios',
    'Riesgo Residual Alto / Extremo': 'High / Extreme Residual Risk',
    'Activos PSI Registrados': 'Registered PSI Assets',
    'Datos Generales del Estudio': 'General Study Information',
    'Nombre del Estudio / Proyecto': 'Study / Project Name',
    'Instalación / Planta': 'Facility / Plant',
    'Unidad / Área de Proceso': 'Process Unit / Area',
    'Cliente / Operadora': 'Client / Operator',
    'Revisión': 'Revision',
    'Normativa de Referencia': 'Reference Standards',
    'Planos P&ID de Referencia': 'Reference P&ID Drawings',
    'Equipo Multidisciplinario': 'Multidisciplinary Team',
    'Equipos Principales y Condiciones de Diseño (PSI)': 'Major Equipment & Design Conditions (PSI)',
    'Registro de Asistencia por Sesión de Taller (Attendance Log)': 'Workshop Session Attendance Log',
    'Incidentes Previos y Lecciones Aprendidas (OSHA 1910.119(e)(3)(ii))': 'Previous Incidents & Lessons Learned (OSHA 1910.119(e)(3)(ii))',
    '+ Agregar P&ID': '+ Add P&ID',
    '+ Integrante': '+ Member',
    '+ Agregar Equipo': '+ Add Equipment',
    '+ Registrar Sesión': '+ Add Session',
    '+ Registrar Incidente': '+ Add Incident',
    'Código': 'Code',
    'Título': 'Title',
    'Nombre': 'Name',
    'Rol': 'Role',
    'Disciplina': 'Discipline',
    'Descripción': 'Description',
    'Tipo': 'Type',
    'P. Diseño': 'Design P.',
    'T. Diseño': 'Design T.',
    'Fluido': 'Fluid',
    'Fecha': 'Date',
    'Horas': 'Hours',
    'Nodos Cubiertos': 'Nodes Covered',
    'Asistentes Presentes': 'Attendees Present',
    'Notas de Sesión': 'Session Notes',
    'Fuente': 'Source',
    'Incidente / Near-Miss': 'Incident / Near-Miss',
    'Lección Aprendida / Causa': 'Lesson Learned / Cause',
    'Cobertura en este Estudio': 'Coverage in This Study',

    // Risk Matrix View
    'Matriz de Riesgo 5×5 Configurable': 'Configurable 5×5 Risk Matrix',
    'Haz clic en cualquier celda de la grilla para cambiar su nivel de riesgo. Los cambios recalibran HAZOP y LOPA al instante.': 'Click any cell in the grid to cycle its risk level. Changes recalibrate HAZOP and LOPA instantly.',
    'Nombre de la Matriz:': 'Matrix Name:',
    'Exportar Plantilla': 'Export Template',
    'Importar Plantilla': 'Import Template',
    'Restaurar Estándar': 'Restore Standard',
    'Severidad \\ Frecuencia': 'Severity \\ Frequency',
    'Criterios de Severidad por Receptor (P / A / E / R) y Frecuencia Objetivo LOPA': 'Severity Criteria by Receptor (P / A / E / R) & LOPA Target Frequency',
    'Escala de Frecuencias / Probabilidades (A–E)': 'Frequency / Likelihood Scale (A–E)',
    'Nivel': 'Level',
    'Etiqueta': 'Label',
    'Personas (P)': 'People (P)',
    'Ambiente (A)': 'Environment (A)',
    'Activos / Prod. (E)': 'Assets / Prod. (E)',
    'Reputación (R)': 'Reputation (R)',
    'Descripción / Rango de Frecuencia': 'Description / Frequency Range',

    // HAZOP & What-If
    '+ Nodo': '+ Node',
    '+ 🌐 Global': '+ 🌐 Global',
    '◧ Mostrar Nodos': '◧ Show Nodes',
    '+ Agregar Escenario': '+ Add Scenario',
    '✓ Sin consecuencias': '✓ No Consequences',
    '⇅ Compacto': '⇅ Compact',
    '⚙ Columnas': '⚙ Columns',
    '? Guía': '? Guide',
    'Editar': 'Edit',
    'Avance Global Nodos': 'Global Node Progress',
    'Avance Global de Nodos': 'Global Node Progress',
    'Parámetro: Todos': 'Parameter: All',
    'Ocultar "Sin consecuencias"': 'Hide "No Consequences"',
    'Residual Alto / Extremo': 'High / Extreme Residual',
    'Marcados para LOPA': 'Flagged for LOPA',
    'Desviación': 'Deviation',
    'Causa Raíz e Instrumento': 'Root Cause & Instrument',
    'Causa Raíz': 'Root Cause',
    'Causa': 'Cause',
    'Consecuencia': 'Consequence',
    'R. Inherente': 'Inherent Risk',
    'Salvaguardas / IPL': 'Safeguards / IPL',
    'R. Residual': 'Residual Risk',
    'Recomendaciones': 'Recommendations',
    '+ Salvaguarda / IPL': '+ Safeguard / IPL',
    '+ Salvaguarda': '+ Safeguard',
    '🔗 Nodo': '🔗 Link Node',
    'Evaluar': 'Assess',
    'Sin evaluar': 'Not assessed',
    '✓ Evaluado — Sin consecuencias': '✓ Evaluated — No Consequences',
    'Editar completo': 'Edit Full',
    'Intención:': 'Intent:',
    'Solo What-If': 'What-If Only',
    'Solo Checklist': 'Checklist Only',
    'Pregunta "¿Qué pasaría si...?" / Checklist': 'Question "What If...?" / Checklist',
    '? Guía What-If': '? What-If Guide',
    '📋 Plantillas CCPS': '📋 CCPS Templates',
    'Editar Sección': 'Edit Section',
    '+ Sección': '+ Section',
    '+ Pregunta What-If': '+ What-If Question',
    '+ Ítem Checklist': '+ Checklist Item',

    // LOPA / SIL
    '+ Nuevo': '+ New',
    '? Guía LOPA / SIL': '? LOPA / SIL Guide',
    '⧉ Clonar Alternativa': '⧉ Clone Alternative',
    'Frecuencia No Mitigada': 'Unmitigated Frequency',
    'Frecuencia Mitigada (f_C)': 'Mitigated Frequency (f_C)',
    'RRF Requerido vs Objetivo': 'Required RRF vs Target',
    'Asignación IEC 61511': 'IEC 61511 SIL Allocation',
    'Tolerable (Sin SIF)': 'Tolerable (No SIF Required)',
    '1. Consecuencia y Criterio de Tolerabilidad': '1. Consequence & Tolerability Target',
    '2. Evento Iniciador (f_i) — Tabla CCPS': '2. Initiating Event (f_i) — CCPS Table',
    '3. Modificadores Condicionales (P_ignición, P_ocupación, P_fatalidad)': '3. Conditional Modifiers (P_ignition, P_occupancy, P_fatality)',
    '4. Capas de Protección Independientes (IPLs) — Reglas CCPS': '4. Independent Protection Layers (IPLs) — CCPS Rules',
    'Notas Técnicas y Conclusión LOPA': 'Technical Notes & LOPA Conclusion',
    'Descripción de la Consecuencia': 'Consequence Description',
    'Severidad (Matriz 5×5)': 'Severity (5×5 Matrix)',
    'Frecuencia Objetivo f_obj (/año)': 'Target Frequency f_obj (/yr)',
    'Cargar Preset CCPS (opcional)': 'Load CCPS Preset (optional)',
    'Descripción del Evento Iniciador': 'Initiating Event Description',
    'Frecuencia f_i (/año)': 'Frequency f_i (/yr)',
    'Tag Inst. Causa': 'Cause Inst. Tag',
    'Tipo de causa (CCPS)': 'Cause Type (CCPS)',
    '+ Personalizado': '+ Custom',
    '+ IPL Manual': '+ Manual IPL',
    'Activa': 'Active',
    'Descripción de la Capa de Protección Independiente': 'Independent Protection Layer Description',
    'Tag Inst.': 'Inst. Tag',
    'Tipo IPL': 'IPL Type',

    // Actions & Parking Lot
    'Registro Global de Acciones y Parking Lot': 'Global Actions & Parking Lot Register',
    'Seguimiento centralizado de recomendaciones PHA y disposición formal de temas fuera de alcance (OSHA 1910.119(e)).': 'Centralized tracking of PHA recommendations and formal disposition of out-of-scope items (OSHA 1910.119(e)).',
    '↻ Sincronizar desde HAZOP / What-If': '↻ Sync from HAZOP / What-If',
    '+ Nueva Acción': '+ New Action',
    '+ 🅿 Tema a Parking Lot': '+ 🅿 Add Parking Lot Item',
    'Total Acciones': 'Total Actions',
    'Abiertas': 'Open',
    'En Proceso': 'In Progress',
    'Cerradas': 'Closed',
    'Todos los estados': 'All Statuses',
    'Todos los orígenes': 'All Origins',
    'Origen': 'Origin',
    'Descripción de la Acción / Recomendación': 'Action / Recommendation Description',
    'Responsable': 'Owner',
    'Prioridad': 'Priority',
    'Fecha Límite': 'Due Date',
    'Estado': 'Status',
    'Parking Lot — Temas de Taller Fuera de Alcance (Mantenimiento / Operación / MOC)': 'Parking Lot — Out-of-Scope Workshop Items (Maintenance / Ops / MOC)',
    'Tema / Observación de Taller': 'Workshop Topic / Observation',
    'Disposición Formal': 'Formal Disposition',
    'Acciones': 'Actions',
    '→ Acción': '→ Action',

    // Compare & Snapshots & Revalidation
    'Comparador de Escenarios e Instantáneas (Snapshots)': 'Scenario Comparator & Project Snapshots',
    'Guarda instantáneas del estudio para versionar alternativas y compara escenarios lado a lado (HAZOP, What-If y LOPA/SIL).': 'Save study snapshots to version alternatives and compare scenarios side by side (HAZOP, What-If & LOPA/SIL).',
    '? Guía de Comparación': '? Comparison Guide',
    '📸 Guardar Instantánea': '📸 Save Snapshot',
    '⚖ Comparar 2 Escenarios Lado a Lado': '⚖ Compare 2 Scenarios Side by Side',
    'Escenario A (Base / Referencia)': 'Scenario A (Baseline / Reference)',
    'Escenario B (Alternativa / Comparado)': 'Scenario B (Alternative / Compared)',
    '📂 Comparar contra archivo JSON externo': '📂 Compare Against External JSON File',
    'Nombre de Instantánea': 'Snapshot Name',
    'Notas': 'Notes',
    'Comparar': 'Compare',
    'Restaurar': 'Restore',
    'Revalidación Quinquenal / Delta HAZOP — Revisión de MOCs (OSHA 1910.119(e)(6))': '5-Year Revalidation / Delta HAZOP — MOC Review (OSHA 1910.119(e)(6))',
    '+ Agregar MOC Revisado': '+ Add Reviewed MOC',
    'Revisado': 'Reviewed',
    'Código MOC': 'MOC Code',
    'Descripción del Cambio (MOC)': 'Change Description (MOC)',
    'Impacto en HAZOP / LOPA / PSI': 'Impact on HAZOP / LOPA / PSI',

    // Dashboard & Reports
    'Dashboard Ejecutivo y Reportes PSM': 'Executive PSM Dashboard & Reports',
    '📊 Exportar Excel (7 hojas)': '📊 Export Excel (8 Sheets)',
    '🖨 Imprimir / PDF Ejecutivo': '🖨 Print / Executive PDF',
    '📝 Exportar Markdown (Obsidian/Logseq)': '📝 Export Markdown (Obsidian/Logseq)',
    'Escenarios PHA Totales': 'Total PHA Scenarios',
    'Riesgo Residual Alto / Brechas LOPA': 'High Residual Risk / LOPA Gaps',
    'Cierre de Acciones': 'Action Closure',
    'Matriz de Calor — Riesgo Inherente (Sin Salvaguardas)': 'Heatmap — Inherent Risk (Unmitigated)',
    'Matriz de Calor — Riesgo Residual (Con Salvaguardas)': 'Heatmap — Residual Risk (Mitigated)',
    'Avance y Cobertura IEC 61882 por Nodo HAZOP': 'IEC 61882 Coverage by HAZOP Node',
    'Resumen Cuantitativo LOPA / SIL (IEC 61511)': 'Quantitative LOPA / SIL Summary (IEC 61511)',
    'Nombre del Nodo': 'Node Name',
    'Cobertura Desvíos IEC': 'IEC Deviation Coverage',
    'Escenarios': 'Scenarios',
    'Alto / Extremo': 'High / Extreme',
    'Escenario LOPA': 'LOPA Scenario',
    'Asignación SIL': 'SIL Allocation',

    // Help & Modals
    'Centro de Ayuda y Bibliografía CCPS / AIChE': 'CCPS / AIChE Knowledge & Help Center',
    'Guía Técnica CCPS / AIChE — Pesimist': 'CCPS / AIChE Technical Guide — Pesimist',
    'Entendido': 'Got it',
    'Agregar Salvaguarda / Capa de Protección (IPL)': 'Add Safeguard / Independent Protection Layer (IPL)',
    'Descripción de la Salvaguarda': 'Safeguard Description',
    'Tipo de Salvaguarda': 'Safeguard Type',
    'Confiabilidad (PFD CCPS)': 'Reliability (CCPS PFD)',
    'Tag de Instrumento / Equipo': 'Instrument / Equipment Tag',
    'Agregar Salvaguarda': 'Add Safeguard',
    'Aplicar Riesgo': 'Apply Risk',
    'Limpiar': 'Clear',
    'Cancelar': 'Cancel',
    'Cerrar': 'Close',
    'Cerrar (ESC)': 'Close (ESC)',
    'Aplicar': 'Apply',
    'Eliminar': 'Delete',
    'Guardar': 'Save',
    'Listo': 'Done',
    '🎨 Temas Visuales y CSS Personalizado en Vivo': '🎨 Visual Themes & Live Custom CSS',
    '1. Selecciona un Tema Base (aplicación instantánea):': '1. Select a Base Theme (instant switch):',
    '📂 Cargar .css': '📂 Load .css',
    'Limpiar CSS': 'Clear CSS',
    '🔍 Búsqueda Global en Pesimist (Ctrl+K)': '🔍 Global Search in Pesimist (Ctrl+K)',
    '⚙ Mostrar / Ocultar Columnas (Modo Lectura Amplia)': '⚙ Show / Hide Columns (Wide Reading Mode)',
    'Todas las columnas': 'All Columns',
    'Lectura Amplia (Causa / Consecuencia / Salvaguardas)': 'Wide Reading (Cause / Consequence / Safeguards)',
    'Restaurar anchos': 'Reset Widths',
    '🔗 Relacionar Consecuencia Equivalente e Importar Salvaguardas de Otro Nodo': '🔗 Link Equivalent Consequence & Import Safeguards from Another Node',

    // Status & Risk badges
    'Diagrama BowTie Interactivo (Gestión de Barreras CCPS)': 'Interactive BowTie Diagram (CCPS Barrier Management)',
    '⬇ Descargar BowTie (.svg)': '⬇ Download BowTie (.svg)',
    'Gestión del Cambio (MOC) y Revisión Pre-Arranque (PSSR)': 'Management of Change (MOC) & Pre-Startup Safety Review (PSSR)',
    '+ Nuevo MOC': '+ New MOC',
    '+ Ítem PSSR': '+ PSSR Item',
    'Indicadores de Seguridad de Procesos — API RP 754 (Tier 1–4)': 'Process Safety Indicators — API RP 754 (Tier 1–4)',
    'Marcador Visual de P&ID (Node Coloring & Markup)': 'Visual P&ID Node Coloring & Markup Studio',
    'Matriz Causa–Efecto (C&E) — Enclavamientos y ESD': 'Cause & Effect (C&E) Matrix — Interlocks & ESD',
    'Verificador Hardware SIF / SIL (IEC 61511) y Generador SRS': 'SIF / SIL Hardware Verification (IEC 61511) & SRS Generator',
    'Análisis FMEA / FMECA (Equipos Rotativos y Packages)': 'FMEA / FMECA Analysis (Rotating Equipment & Packages)',
    'Screening de Consecuencias y Process Safety Time (PST)': 'Consequence Screening & Process Safety Time (PST)',
    'Biblioteca Maestra Corporativa e Importador HAZOP (CSV)': 'Corporate Master Library & HAZOP CSV Importer',
    '🖼 Cargar Logo Cliente': '🖼 Upload Client Logo',
    '+ Causa / Iniciador': '+ Cause / Initiator',
    '+ Efecto / Elemento Final': '+ Effect / Final Element',
    '+ Nuevo Lazo SIF': '+ New SIF Loop',
    '+ Agregar Modo de Falla': '+ Add Failure Mode',
    '+ Registrar Evento Tier 1–3': '+ Log Tier 1–3 Event',
    'Pirámide de Seguridad de Procesos (API RP 754)': 'Process Safety Pyramid (API RP 754)',
    'Parámetros y Tasas PSE (por 200,000 Horas-Hombre)': 'Parameters & PSE Rates (per 200,000 Man-Hours)',
    'Horas-Hombre Trabajadas en el Período': 'Man-Hours Worked in Period',
    'Tasa PSE Tier 1': 'Tier 1 PSE Rate',
    'Tasa PSE Tier 2': 'Tier 2 PSE Rate',
    'BAJO': 'LOW',
    'MEDIO': 'MEDIUM',
    'ALTO': 'HIGH',
    'EXTREMO': 'EXTREME',
    'Pendiente': 'Pending',
    'En taller': 'In Workshop',
    'Completado': 'Completed',
    'Abierta': 'Open',
    'Cerrada': 'Closed',
    'Rechazada': 'Rejected',
    'Resuelto': 'Resolved',
    'Alta': 'High',
    'Media': 'Medium',
    'Baja': 'Low'
  };

  /* Regex rules for dynamic UI strings with numbers/counters */
  const REGEX_EN = [
    [/^Guardado\s+(.+)$/, 'Saved $1'],
    [/^Nodos \((\d+)\)$/, 'Nodes ($1)'],
    [/^Secciones What-If \((\d+)\)$/, 'What-If Sections ($1)'],
    [/^Estudios LOPA \((\d+)\)$/, 'LOPA Studies ($1)'],
    [/^Todos \((\d+)\)$/, 'All ($1)'],
    [/^⚠ Faltan (\d+) desvíos \((\d+)\/(\d+)\)$/, '⚠ $1 deviations missing ($2/$3)'],
    [/^✓ Cobertura (\d+)\/(\d+)$/, '✓ Coverage $1/$2'],
    [/^Diagnóstico Automático Nodo por Nodo \((\d+) nodos\)$/, 'Automatic Node-by-Node Audit ($1 nodes)'],
    [/^Calidad Promedio: (\d+)%$/, 'Average Quality: $1%'],
    [/^(\d+)% · Bien definido$/, '$1% · Well-defined'],
    [/^(\d+)% · Mejorar$/, '$1% · Needs Work'],
    [/^(\d+)% · Incompleto$/, '$1% · Incomplete'],
    [/^(\d+)\/(\d+) desvíos \((\d+)%\)$/, '$1/$2 deviations ($3%)'],
    [/^(\d+)\/(\d+) desvíos IEC · (\d+)\/(\d+) nodos cerrados$/, '$1/$2 IEC deviations · $3/$4 nodes closed'],
    [/^✓ Acciones Formales \((\d+)\)$/, '✓ Formal Actions ($1)'],
    [/^🅿 Parking Lot \((\d+) pendientes \/ (\d+)\)$/, '🅿 Parking Lot ($1 pending / $2)'],
    [/^📸 Instantáneas y Revisiones \((\d+)\)$/, '📸 Snapshots & Revisions ($1)'],
    [/^🔄 Revalidación 5 Años \/ Delta HAZOP \((\d+) MOCs\)$/, '🔄 5-Year Revalidation / Delta HAZOP ($1 MOCs)'],
    [/^Instantáneas Guardadas en el Proyecto \((\d+)\)$/, 'Saved Project Snapshots ($1)'],
    [/^Mostrando (\d+) de (\d+) acciones$/, 'Showing $1 of $2 actions'],
    [/^(\d+) evaluados$/, '$1 assessed'],
    [/^(\d+) cerradas de (\d+) totales$/, '$1 closed of $2 total'],
    [/^(\d+) completados$/, '$1 completed'],
    [/^(\d+) marcados para LOPA$/, '$1 flagged for LOPA'],
    [/^(\d+) Alto\/Ext$/, '$1 High/Ext'],
    [/^(\d+) esc\.$/, '$1 scen.'],
    [/ · BAJO$/, ' · LOW'],
    [/ · MEDIO$/, ' · MEDIUM'],
    [/ · ALTO$/, ' · HIGH'],
    [/ · EXTREMO$/, ' · EXTREME']
  ];

  const PLACEHOLDER_EN = {
    'Filtrar texto / Tag...': 'Filter text / Tag...',
    'Buscar pregunta/causa...': 'Search question / cause...',
    'Describe la causa iniciadora...': 'Describe initiating cause...',
    'Tag(s) inst. causa (ej. PT-101, PIC-101)': 'Cause inst. tag(s) (e.g. PT-101, PIC-101)',
    'Detalle modo de falla (ej. transmisor deriva baja 4 mA, posición FO)...': 'Failure mode detail (e.g. transmitter drifts low 4 mA, fail-open FO)...',
    'Consecuencia sin salvaguardas...': 'Consequence without safeguards...',
    'Acciones o recomendaciones...': 'Actions or recommendations...',
    'Acciones recomendadas...': 'Recommended actions...',
    '¿Qué pasaría si...?': 'What if...?',
    'Causa probable...': 'Probable cause...',
    'Tag inst. causa': 'Cause inst. tag',
    'Responsable...': 'Owner...',
    'Procesos / I&C...': 'Process / I&C...',
    'Buscar por Tag (PT-101, V-101, PSV-101), desvío, causa, consecuencia, acción o nodo...': 'Search by Tag (PT-101, V-101, PSV-101), deviation, cause, consequence, action, or node...',
    'Buscar por equipo, consecuencia, nodo o salvaguarda (ej. V-101, sobrepresión, PSV)...': 'Search by equipment, consequence, node, or safeguard (e.g. V-101, overpressure, PSV)...',
    'Ej. PSV-101 calibrada a 18.5 barg descargando a antorcha...': 'e.g. PSV-101 set at 18.5 barg discharging to flare...',
    'Ej. PT-102, PSV-101': 'e.g. PT-102, PSV-101'
  };

  let currentLang = 'es';

  function getLang() { return currentLang; }

  function setLang(lang, save = true) {
    currentLang = lang === 'en' ? 'en' : 'es';
    document.documentElement.setAttribute('lang', currentLang);
    if (save) {
      try { global.localStorage.setItem(LANG_KEY, currentLang); } catch (_) {}
    }
    applyStaticShell();
  }

  function toggleLang() {
    setLang(currentLang === 'es' ? 'en' : 'es', true);
    return currentLang;
  }

  function t(key) {
    const dict = currentLang === 'en' ? STATIC_EN : STATIC_ES;
    return dict[key] || STATIC_ES[key] || key;
  }

  function translateText(trimmed) {
    if (PHRASE_EN[trimmed]) return PHRASE_EN[trimmed];
    for (const [re, rep] of REGEX_EN) {
      if (re.test(trimmed)) return trimmed.replace(re, rep);
    }
    return null;
  }

  function applyStaticShell() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    const langBtn = document.getElementById('btn-lang');
    if (langBtn) langBtn.textContent = currentLang === 'es' ? '🌐 EN' : '🌐 ES';
  }

  function applyDynamicTranslations(root) {
    if (currentLang !== 'en' || !root) return;

    // 1. Text nodes (including <option>, <button>, <th>, <h1>-<h3>, <span>, etc.)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || ['INPUT', 'TEXTAREA', 'SCRIPT', 'STYLE'].includes(parent.tagName)) continue;
      const raw = node.nodeValue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const tr = translateText(trimmed);
      if (tr) node.nodeValue = raw.replace(trimmed, tr);
    }

    // 2. Placeholders on inputs & textareas
    root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
      const ph = el.getAttribute('placeholder');
      if (ph && PLACEHOLDER_EN[ph]) el.setAttribute('placeholder', PLACEHOLDER_EN[ph]);
    });
  }

  function init() {
    try {
      const saved = global.localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'es') currentLang = saved;
    } catch (_) {}
    setLang(currentLang, false);
  }

  Pesimist.I18n = { init, getLang, setLang, toggleLang, t, applyStaticShell, applyDynamicTranslations };
})(window);
