/* ==========================================================================
   Pesimist — Bilingual i18n Engine (Español / English)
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
    sec_next: 'Next Phase',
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
    footer_offline: 'Offline · 100% Local',
    btn_search: '🔍 Search (Ctrl+K)',
    btn_guide: '📘 CCPS Guide',
    btn_open: 'Open JSON',
    btn_save: 'Save JSON',
    theme_dark: '☾ Dark',
    theme_light: '☀ Light'
  };

  const STATIC_ES = {
    brand_sub: 'Suite Universal PSM',
    sec_core: 'Núcleo del Proyecto',
    sec_pha: 'Módulos PHA',
    sec_reports: 'Reportes y Conocimiento',
    sec_next: 'Próxima Fase',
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
    footer_offline: 'Offline · 100% Local',
    btn_search: '🔍 Buscar (Ctrl+K)',
    btn_guide: '📘 Guía CCPS',
    btn_open: 'Abrir JSON',
    btn_save: 'Guardar JSON',
    theme_dark: '☾ Oscuro',
    theme_light: '☀ Claro'
  };

  /* Exact UI phrase map for instant EN translation across all views */
  const PHRASE_EN = {
    // Page headers
    'Inicio — Buenas Prácticas y Auditoría de Nodos HAZOP': 'Home — HAZOP Node Best Practices & Quality Audit',
    'Verifica nodo por nodo si tu partición en P&IDs, intención de diseño y cobertura cumplen IEC 61882 / CCPS / Crawley & Tyler.': 'Audit each node against IEC 61882 / CCPS / Crawley & Tyler criteria for P&ID boundaries, design intent, and deviation coverage.',
    '⚡ Ir al Taller HAZOP': '⚡ Go to HAZOP Workshop',
    '📚 Casos de Bibliografía': '📚 Bibliography Cases',
    'Gestionar Nodos en HAZOP →': 'Manage Nodes in HAZOP →',
    'Abrir Nodo →': 'Open Node →',
    'Los 5 Principios de un Nodo Bien Definido (IEC 61882 / Crawley & Tyler)': '5 Principles of a Well-Defined Node (IEC 61882 / Crawley & Tyler)',
    'Guía Rápida: Cómo Dividir Equipos Típicos en Nodos': 'Quick Guide: How to Split Typical Equipment into Nodes',
    'Proyecto, PSI y Equipo de Estudio': 'Project, PSI & Study Team',
    'Información de Seguridad de Procesos (PSI) compartida por todos los módulos de Pesimist.': 'Process Safety Information (PSI) shared across all Pesimist modules.',
    'Matriz de Riesgo 5×5 Configurable': 'Configurable 5×5 Risk Matrix',
    'Dashboard Ejecutivo y Reportes PSM': 'Executive PSM Dashboard & Reports',
    'Registro Global de Acciones y Parking Lot': 'Global Actions & Parking Lot Register',
    'Comparador de Escenarios e Instantáneas (Snapshots)': 'Scenario Comparator & Project Snapshots',
    'Centro de Ayuda y Bibliografía CCPS / AIChE': 'CCPS / AIChE Knowledge & Help Center',

    // Common buttons & headers
    'Cargar Proyecto Demo': 'Load Demo Project',
    'Nuevo Proyecto en Blanco': 'New Blank Project',
    'Datos Generales del Estudio': 'General Study Information',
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
    '+ Nodo': '+ Node',
    '+ 🌐 Global': '+ 🌐 Global',
    '+ Agregar Escenario': '+ Add Scenario',
    '✓ Sin consecuencias': '✓ No Consequences',
    '⇅ Compacto': '⇅ Compact',
    '⚙ Columnas': '⚙ Columns',
    '? Guía': '? Guide',
    'Editar': 'Edit',
    'Cancelar': 'Cancel',
    'Cerrar': 'Close',
    'Aplicar': 'Apply',
    'Eliminar': 'Delete',
    'Guardar': 'Save',
    'Exportar Plantilla': 'Export Template',
    'Importar Plantilla': 'Import Template',
    'Restaurar Estándar': 'Restore Standard',
    '📊 Exportar Excel (7 hojas)': '📊 Export Excel (8 Sheets)',
    '🖨 Imprimir / PDF Ejecutivo': '🖨 Print / Executive PDF',
    '📝 Exportar Markdown (Obsidian/Logseq)': '📝 Export Markdown (Obsidian/Logseq)',
    '📸 Guardar Instantánea': '📸 Save Snapshot',
    '↻ Sincronizar desde HAZOP / What-If': '↻ Sync from HAZOP / What-If',
    '+ Nueva Acción': '+ New Action',
    '+ 🅿 Tema a Parking Lot': '+ 🅿 Add Parking Lot Item',

    // Table headers & labels
    'Avance Global Nodos': 'Global Node Progress',
    'Avance Global de Nodos': 'Global Node Progress',
    'Desviación': 'Deviation',
    'Causa Raíz e Instrumento': 'Root Cause & Instrument',
    'Causa Raíz': 'Root Cause',
    'Consecuencia': 'Consequence',
    'R. Inherente': 'Inherent Risk',
    'Salvaguardas / IPL': 'Safeguards / IPL',
    'R. Residual': 'Residual Risk',
    'Recomendaciones': 'Recommendations',
    '+ Salvaguarda / IPL': '+ Safeguard / IPL',
    '🔗 Nodo': '🔗 Link Node',
    'Evaluar': 'Assess',
    'BAJO': 'LOW',
    'MEDIO': 'MEDIUM',
    'ALTO': 'HIGH',
    'EXTREMO': 'EXTREME',
    'Pendiente': 'Pending',
    'En taller': 'In Workshop',
    'Completado': 'Completed',
    'Abierta': 'Open',
    'En Proceso': 'In Progress',
    'Cerrada': 'Closed',
    'Rechazada': 'Rejected',
    'Escenarios PHA Totales': 'Total PHA Scenarios',
    'Riesgo Residual Alto / Brechas LOPA': 'High Residual Risk / LOPA Gaps',
    'Cierre de Acciones': 'Action Closure',
    'Matriz de Calor — Riesgo Inherente (Sin Salvaguardas)': 'Risk Heatmap — Inherent Risk (Unmitigated)',
    'Matriz de Calor — Riesgo Residual (Con Salvaguardas)': 'Risk Heatmap — Residual Risk (Mitigated)',
    'Avance y Cobertura IEC 61882 por Nodo HAZOP': 'IEC 61882 Deviation Coverage by HAZOP Node',
    'Resumen Cuantitativo LOPA / SIL (IEC 61511)': 'Quantitative LOPA / SIL Summary (IEC 61511)',
    'Frecuencia No Mitigada': 'Unmitigated Frequency',
    'Frecuencia Mitigada (f_C)': 'Mitigated Frequency (f_C)',
    'RRF Requerido vs Objetivo': 'Required RRF vs Target',
    'Asignación IEC 61511': 'IEC 61511 SIL Allocation',
    '1. Consecuencia y Criterio de Tolerabilidad': '1. Consequence & Tolerability Target',
    '2. Evento Iniciador (f_i) — Tabla CCPS': '2. Initiating Event (f_i) — CCPS Table',
    '3. Modificadores Condicionales (P_ignición, P_ocupación, P_fatalidad)': '3. Conditional Modifiers (P_ignition, P_occupancy, P_fatality)',
    '4. Capas de Protección Independientes (IPLs) — Reglas CCPS': '4. Independent Protection Layers (IPLs) — CCPS Rules',
    'Notas Técnicas y Conclusión LOPA': 'Technical Notes & LOPA Conclusion',
    'Tolerable (Sin SIF)': 'Tolerable (No SIF Required)',
    '⧉ Clonar Alternativa': '⧉ Clone Alternative',
    '? Guía LOPA / SIL': '? LOPA / SIL Guide',
    '? Guía What-If': '? What-If Guide',
    '📋 Plantillas CCPS': '📋 CCPS Templates',
    '+ Pregunta What-If': '+ What-If Question',
    '+ Ítem Checklist': '+ Checklist Item',
    'Comparar': 'Compare',
    'Restaurar': 'Restore'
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

  function applyStaticShell() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    const langBtn = document.getElementById('btn-lang');
    if (langBtn) langBtn.textContent = currentLang === 'es' ? '🌐 EN' : '🌐 ES';
  }

  /**
   * Translates rendered view text nodes cleanly when English is active.
   */
  function applyDynamicTranslations(root) {
    if (currentLang !== 'en' || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || ['INPUT', 'TEXTAREA', 'SCRIPT', 'STYLE'].includes(parent.tagName)) continue;
      const raw = node.nodeValue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (PHRASE_EN[trimmed]) {
        node.nodeValue = raw.replace(trimmed, PHRASE_EN[trimmed]);
      } else if (trimmed.includes(' · BAJO')) {
        node.nodeValue = raw.replace(' · BAJO', ' · LOW');
      } else if (trimmed.includes(' · MEDIO')) {
        node.nodeValue = raw.replace(' · MEDIO', ' · MEDIUM');
      } else if (trimmed.includes(' · ALTO')) {
        node.nodeValue = raw.replace(' · ALTO', ' · HIGH');
      } else if (trimmed.includes(' · EXTREMO')) {
        node.nodeValue = raw.replace(' · EXTREMO', ' · EXTREME');
      }
    }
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
