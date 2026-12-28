/* ==========================================================================
   Pesimist — Official Report Exporters (Excel Multi-Sheet, Markdown, Print/PDF)
   100% Offline, Zero External CDN Dependencies
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  function xmlEsc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function sanitizeFilename(name) {
    return (name || 'reporte_pesimist')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'reporte_pesimist';
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function riskStyleId(level) {
    if (level === 'low') return 'RiskLow';
    if (level === 'medium') return 'RiskMed';
    if (level === 'high') return 'RiskHigh';
    if (level === 'extreme') return 'RiskExt';
    return 'Cell';
  }

  function buildWorksheetXml(name, headers, rows, colWidths = []) {
    const safeName = name.replace(/[\\/*?:\[\]]/g, '').slice(0, 31);
    const colsXml = colWidths.map((w) => `<Column ss:Width="${w}"/>`).join('');
    const headerXml = `<Row ss:Height="24">${headers.map((h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${xmlEsc(h)}</Data></Cell>`).join('')}</Row>`;
    const rowsXml = rows.map((row) => {
      const cells = row.map((cell) => {
        if (cell && typeof cell === 'object' && 'v' in cell) {
          const type = cell.t === 'Number' && isFinite(Number(cell.v)) ? 'Number' : 'String';
          return `<Cell ss:StyleID="${cell.s || 'Cell'}"><Data ss:Type="${type}">${xmlEsc(cell.v)}</Data></Cell>`;
        }
        return `<Cell ss:StyleID="Cell"><Data ss:Type="String">${xmlEsc(cell)}</Data></Cell>`;
      }).join('');
      return `<Row>${cells}</Row>`;
    }).join('\n');

    return `<Worksheet ss:Name="${xmlEsc(safeName)}"><Table>${colsXml}${headerXml}${rowsXml}</Table></Worksheet>`;
  }

  /**
   * 1. Official Multi-Sheet Excel Workbook (.xls SpreadsheetML — opens in Excel & LibreOffice)
   */
  function exportExcelWorkbook(project) {
    const { evaluateRisk, evaluateLopa, fmtSci } = Pesimist.RiskEngine;
    const matrix = project.riskMatrix;
    const nodeMap = Object.fromEntries((project.modules.hazop.nodes || []).map((n) => [n.id, n]));
    const secMap = Object.fromEntries((project.modules.whatif.sections || []).map((s) => [s.id, s]));

    // Sheet 1: Portada
    const portadaRows = [
      ['Software', 'Pesimist — Suite Universal de Seguridad de Procesos (PSM)'],
      ['Proyecto', project.meta.name],
      ['Instalación / Planta', project.meta.facility],
      ['Unidad / Área', project.meta.unit],
      ['Cliente / Operadora', project.meta.client],
      ['Revisión', project.meta.revision],
      ['Normativa', project.meta.standard],
      ['Fecha de Exportación', new Date().toLocaleString()],
      ['Total Nodos HAZOP', String((project.modules.hazop.nodes || []).length)],
      ['Total Escenarios HAZOP', String((project.modules.hazop.scenarios || []).length)],
      ['Total Escenarios What-If', String((project.modules.whatif.scenarios || []).length)],
      ['Total Estudios LOPA / SIL', String((project.modules.lopa.studies || []).length)],
      ['Total Acciones / Recomendaciones', String((project.actions || []).length)]
    ];

    // Sheet 2: PSI y Equipo
    const psiRows = [
      ...(project.psi.equipment || []).map((e) => ['Equipo', e.tag, e.name, e.type, `P: ${e.pDesign} | T: ${e.tDesign}`, e.fluid]),
      ...(project.psi.pids || []).map((p) => ['P&ID', p.code, p.title, p.rev, '', '']),
      ...(project.team || []).map((m) => ['Equipo Estudio', m.role, m.name, m.discipline, m.company, ''])
    ];

    // Sheet 3: Matriz de Riesgo
    const mxHeaders = ['Severidad', 'f_obj (/año)', 'Personas (P)', 'Ambiente (A)', 'Activos (E)', 'Reputación (R)', ...matrix.frequencies.map((f) => `${f.code} (${f.label})`)];
    const mxRows = matrix.severities.map((s, sIdx) => [
      `S${s.level} · ${s.label}`,
      fmtSci(s.targetFreq),
      s.P, s.A, s.E, s.R,
      ...matrix.frequencies.map((f, fIdx) => {
        const lvl = matrix.grid[sIdx][fIdx];
        return { v: `${s.level}${f.code} · ${(matrix.levels[lvl] || {}).label || lvl}`, s: riskStyleId(lvl) };
      })
    ]);

    // Sheet 4: Planilla HAZOP
    const hzHeaders = ['Nodo', 'Nombre Nodo', 'Desviación', 'Estado', 'Causa Raíz', 'Tag(s) Causa', 'Detalle Falla', 'Consecuencia', 'R. Inherente', 'Salvaguardas / IPL', 'R. Residual', 'LOPA', 'Recomendaciones'];
    const hzRows = (project.modules.hazop.scenarios || []).map((sc) => {
      const nd = nodeMap[sc.nodeId] || {};
      const inh = evaluateRisk(sc.inherentRisk, matrix);
      const res = evaluateRisk(sc.residualRisk, matrix);
      const sgsText = (sc.safeguards || []).map((g) => `${g.isIpl ? '[IPL] ' : ''}${g.instrumentTag ? `(${g.instrumentTag}) ` : ''}${g.text}`).join('\n');
      return [
        nd.code || '',
        nd.name || '',
        sc.deviation || '',
        sc.noConsequence ? 'Sin consecuencias' : 'Analizado',
        sc.cause || '',
        sc.causeInstrumentTag || '',
        sc.causeInstrumentDetail || '',
        sc.consequence || '',
        { v: sc.noConsequence ? 'N/A' : inh.badgeText, s: sc.noConsequence ? 'Cell' : riskStyleId(inh.level) },
        sgsText,
        { v: sc.noConsequence ? 'N/A' : res.badgeText, s: sc.noConsequence ? 'Cell' : riskStyleId(res.level) },
        sc.requireLopa ? 'SÍ' : 'NO',
        sc.recommendations || ''
      ];
    });

    // Sheet 5: Planilla What-If
    const wiHeaders = ['Sección', 'Categoría', 'Pregunta What-If / Checklist', 'Causa', 'Tag Causa', 'Consecuencia', 'R. Inherente', 'Salvaguardas / IPL', 'R. Residual', 'Recomendaciones'];
    const wiRows = (project.modules.whatif.scenarios || []).map((sc) => {
      const sec = secMap[sc.sectionId] || {};
      const inh = evaluateRisk(sc.inherentRisk, matrix);
      const res = evaluateRisk(sc.residualRisk, matrix);
      const sgsText = (sc.safeguards || []).map((g) => `${g.isIpl ? '[IPL] ' : ''}${g.instrumentTag ? `(${g.instrumentTag}) ` : ''}${g.text}`).join('\n');
      return [
        `${sec.code || ''} ${sec.name || ''}`.trim(),
        sc.category || 'What-If',
        sc.question || '',
        sc.cause || '',
        sc.causeInstrumentTag || '',
        sc.consequence || '',
        { v: inh.badgeText, s: riskStyleId(inh.level) },
        sgsText,
        { v: res.badgeText, s: riskStyleId(res.level) },
        sc.recommendations || ''
      ];
    });

    // Sheet 6: LOPA / SIL
    const lpHeaders = ['Código', 'Origen', 'Escenario', 'Consecuencia', 'f_i (/año)', 'Tag Causa', '∏Mod', 'IPLs Activas', 'IPLs Excluidas', '∏PFD', 'f_mitigada (/año)', 'f_obj (/año)', 'RRF', 'Resultado SIL (IEC 61511)', 'Alertas CCPS'];
    const lpRows = (project.modules.lopa.studies || []).map((st) => {
      const ev = evaluateLopa(st);
      return [
        st.code, st.sourceType, st.title, st.consequence,
        fmtSci(ev.fi), st.ieInstrumentTag || '', fmtSci(ev.modProduct),
        String(ev.activeIplCount), String(ev.excludedIplCount || 0), fmtSci(ev.pfdProduct),
        fmtSci(ev.mitigatedFreq), fmtSci(ev.target), fmtSci(ev.rrf),
        { v: ev.silLabel, s: riskStyleId(ev.silClass) },
        (ev.warnings || []).join(' | ')
      ];
    });

    // Sheet 7: Acciones
    const acHeaders = ['Código', 'Origen', 'Descripción', 'Responsable', 'Disciplina', 'Prioridad', 'Fecha Límite', 'Estado'];
    const acRows = (project.actions || []).map((a) => [
      a.code, a.origin, a.description, a.owner, a.discipline, a.priority, a.dueDate, a.status
    ]);

    // Sheet 8: Cumplimiento OSHA (Sesiones, Incidentes Previos, Parking Lot, MOCs Revalidación)
    const oshaHeaders = ['Sección OSHA', 'Fecha / Código', 'Fuente / Nodos / Disposición', 'Descripción / Asistentes', 'Lección / Impacto / Responsable', 'Estado / Cobertura'];
    const oshaRows = [
      ...(project.sessions || []).map((s) => ['Sesión Taller', s.date, `Horas: ${s.hours} | Nodos: ${s.nodesCovered}`, s.attendees, s.notes, 'Registrada']),
      ...(project.previousIncidents || []).map((i) => ['Incidente Previo', i.date, i.source, i.title, i.lesson, i.relevance]),
      ...(project.parkingLot || []).map((p) => ['Parking Lot', p.date, p.disposition, p.topic, p.owner, p.status]),
      ...(project.revalidationMocs || []).map((m) => ['MOC Revalidación', `${m.mocCode} (${m.date})`, 'Delta HAZOP', m.title, m.impactOnPha, m.reviewed ? 'Revisado' : 'Pendiente'])
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Calibri" ss:Size="10"/></Style>
    <Style ss:ID="Header"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0F172A" ss:Pattern="Solid"/><Alignment ss:Vertical="Center" ss:WrapText="1"/></Style>
    <Style ss:ID="Cell"><Alignment ss:Vertical="Top" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
    <Style ss:ID="RiskLow"><Font ss:Bold="1" ss:Color="#14532D"/><Interior ss:Color="#DCFCE7" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/></Style>
    <Style ss:ID="RiskMed"><Font ss:Bold="1" ss:Color="#713F12"/><Interior ss:Color="#FEF9C3" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/></Style>
    <Style ss:ID="RiskHigh"><Font ss:Bold="1" ss:Color="#7C2D12"/><Interior ss:Color="#FFEDD5" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/></Style>
    <Style ss:ID="RiskExt"><Font ss:Bold="1" ss:Color="#7F1D1D"/><Interior ss:Color="#FEE2E2" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/></Style>
  </Styles>
  ${buildWorksheetXml('Portada', ['Campo', 'Valor'], portadaRows, [180, 420])}
  ${buildWorksheetXml('PSI_y_Equipo', ['Categoría', 'Código/Rol', 'Nombre/Título', 'Tipo/Rev/Disciplina', 'Condiciones/Empresa', 'Fluido'], psiRows, [110, 110, 220, 140, 170, 130])}
  ${buildWorksheetXml('Matriz_Riesgo', mxHeaders, mxRows, [120, 80, 170, 170, 170, 150, 95, 95, 95, 95, 95])}
  ${buildWorksheetXml('Planilla_HAZOP', hzHeaders, hzRows, [65, 160, 150, 95, 210, 95, 160, 220, 95, 240, 95, 55, 220])}
  ${buildWorksheetXml('Planilla_WhatIf', wiHeaders, wiRows, [140, 75, 220, 190, 85, 210, 95, 220, 95, 210])}
  ${buildWorksheetXml('Analisis_LOPA_SIL', lpHeaders, lpRows, [75, 65, 210, 210, 75, 85, 65, 70, 75, 75, 90, 85, 65, 150, 260])}
  ${buildWorksheetXml('Registro_Acciones', acHeaders, acRows, [80, 75, 300, 140, 110, 75, 95, 95])}
  ${buildWorksheetXml('Cumplimiento_OSHA', oshaHeaders, oshaRows, [115, 115, 160, 260, 240, 160])}
</Workbook>`;

    const dateStr = new Date().toISOString().slice(0, 10);
    const fname = `${sanitizeFilename(project.meta.name)}_${dateStr}.xls`;
    downloadFile(xml, fname, 'application/vnd.ms-excel;charset=utf-8');
    return fname;
  }

  /**
   * 2. Markdown Export (Obsidian & Logseq compatible with YAML frontmatter & wikilinks)
   */
  function exportMarkdown(project) {
    const { evaluateRisk, evaluateLopa, fmtSci } = Pesimist.RiskEngine;
    const matrix = project.riskMatrix;
    const nodeMap = Object.fromEntries((project.modules.hazop.nodes || []).map((n) => [n.id, n]));
    const mdEsc = (s) => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');

    const lines = [
      '---',
      `title: "${(project.meta.name || '').replace(/"/g, '\\"')}"`,
      `facility: "${(project.meta.facility || '').replace(/"/g, '\\"')}"`,
      `unit: "${(project.meta.unit || '').replace(/"/g, '\\"')}"`,
      `revision: "${project.meta.revision || 'Rev. 0'}"`,
      `standard: "${project.meta.standard || 'IEC 61882 / CCPS / IEC 61511'}"`,
      `date: "${new Date().toISOString().slice(0, 10)}"`,
      'tags: [PSM, HAZOP, LOPA, WhatIf, Pesimist]',
      '---',
      '',
      `# ${project.meta.name}`,
      '',
      `- **Instalación:** ${project.meta.facility || '—'}`,
      `- **Unidad:** ${project.meta.unit || '—'}`,
      `- **Revisión:** ${project.meta.revision || '—'}`,
      `- **Generado con:** Pesimist (${new Date().toLocaleString()})`,
      '',
      '## 1. Equipos y P&IDs (PSI)',
      ...(project.psi.equipment || []).map((e) => `- [[${e.tag}]] — ${e.name} (${e.type}, P. Dis: \`${e.pDesign}\`, T. Dis: \`${e.tDesign}\`)`),
      ...(project.psi.pids || []).map((p) => `- [[${p.code}]] — ${p.title} (${p.rev})`),
      '',
      '## 2. Planilla HAZOP',
      '| Nodo | Desviación | Causa (Tag) | Consecuencia | R. Inh | Salvaguardas / IPL | R. Res | LOPA | Recomendaciones |',
      '| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: | :--- |',
      ...(project.modules.hazop.scenarios || []).map((sc) => {
        const nd = nodeMap[sc.nodeId] || {};
        if (sc.noConsequence) {
          return `| [[${nd.code || 'N'}]] | ${mdEsc(sc.deviation)} | *Sin causa creíble* | *Sin consecuencias (IEC 61882)* | — | — | — | No | — |`;
        }
        const inh = evaluateRisk(sc.inherentRisk, matrix);
        const res = evaluateRisk(sc.residualRisk, matrix);
        const sgs = (sc.safeguards || []).map((g) => `${g.isIpl ? '**[IPL]** ' : ''}${g.instrumentTag ? `[[${g.instrumentTag}]] ` : ''}${g.text}`).join('; ');
        const tagRef = sc.causeInstrumentTag ? ` ([[${sc.causeInstrumentTag}]])` : '';
        return `| [[${nd.code || 'N'}]] | ${mdEsc(sc.deviation)} | ${mdEsc(sc.cause)}${tagRef} | ${mdEsc(sc.consequence)} | **${inh.badgeText}** | ${mdEsc(sgs)} | **${res.badgeText}** | ${sc.requireLopa ? 'Sí' : 'No'} | ${mdEsc(sc.recommendations)} |`;
      }),
      '',
      '## 3. Planilla What-If / Checklist',
      '| Categoría | Pregunta | Causa | Consecuencia | R. Inh | R. Res | Recomendaciones |',
      '| :--- | :--- | :--- | :--- | :---: | :---: | :--- |',
      ...(project.modules.whatif.scenarios || []).map((sc) => {
        const inh = evaluateRisk(sc.inherentRisk, matrix);
        const res = evaluateRisk(sc.residualRisk, matrix);
        return `| ${mdEsc(sc.category)} | ${mdEsc(sc.question)} | ${mdEsc(sc.cause)} | ${mdEsc(sc.consequence)} | **${inh.badgeText}** | **${res.badgeText}** | ${mdEsc(sc.recommendations)} |`;
      }),
      '',
      '## 4. Análisis LOPA / SIL (IEC 61511)',
      '| Código | Escenario | f_i (/año) | ∏Mod | ∏PFD | f_mitigada | f_obj | RRF | Resultado SIL |',
      '| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |',
      ...(project.modules.lopa.studies || []).map((st) => {
        const ev = evaluateLopa(st);
        return `| ${st.code} | ${mdEsc(st.title)} | \`${fmtSci(ev.fi)}\` | \`${fmtSci(ev.modProduct)}\` | \`${fmtSci(ev.pfdProduct)}\` | \`${fmtSci(ev.mitigatedFreq)}\` | \`${fmtSci(ev.target)}\` | \`${fmtSci(ev.rrf)}\` | **${ev.silLabel}** |`;
      }),
      '',
      '## 5. Registro Global de Acciones',
      '| Código | Origen | Descripción | Responsable | Prioridad | Fecha | Estado |',
      '| :--- | :---: | :--- | :--- | :---: | :---: | :---: |',
      ...(project.actions || []).map((a) => `| ${a.code} | ${a.origin} | ${mdEsc(a.description)} | ${mdEsc(a.owner)} | ${a.priority} | ${a.dueDate || '—'} | **${a.status}** |`),
      '',
      '## 6. Cumplimiento OSHA 1910.119 (Sesiones, Incidentes Previos, Parking Lot y MOCs)',
      '### Sesiones de Taller',
      ...(project.sessions || []).map((s) => `- **${s.date}** (${s.hours}h · Nodos: ${s.nodesCovered}): ${s.attendees}`),
      '### Incidentes Previos',
      ...(project.previousIncidents || []).map((i) => `- **${i.date} [${i.source}]:** ${i.title} — *Lección:* ${i.lesson} (*Cobertura:* ${i.relevance})`),
      '### Parking Lot',
      ...(project.parkingLot || []).map((p) => `- **[${p.status} · ${p.disposition}]** ${p.topic} (Resp: ${p.owner || '—'})`),
      '### MOCs de Revalidación (Delta HAZOP)',
      ...(project.revalidationMocs || []).map((m) => `- [${m.reviewed ? 'x' : ' '}] **${m.mocCode}** (${m.date}): ${m.title} — *Impacto:* ${m.impactOnPha}`)
    ];

    const dateStr = new Date().toISOString().slice(0, 10);
    const fname = `${sanitizeFilename(project.meta.name)}_${dateStr}.md`;
    downloadFile(lines.join('\n'), fname, 'text/markdown;charset=utf-8');
    return fname;
  }

  /**
   * 3. Print / PDF Executive Report
   */
  function printExecutiveReport() {
    window.print();
  }

  Pesimist.ExportReports = {
    exportExcelWorkbook,
    exportMarkdown,
    printExecutiveReport
  };
})(window);
