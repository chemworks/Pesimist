/* ==========================================================================
   Pesimist — Executive Dashboard, 5x5 Heatmaps & Reports Hub (Fase 3)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  function renderHeatmap(title, scenarios, kind, matrix) {
    const { esc } = Pesimist.UI;
    const { evaluateRisk } = Pesimist.RiskEngine;
    const counts = {};
    let total = 0;

    scenarios.forEach((sc) => {
      if (sc.noConsequence) return;
      const ev = evaluateRisk(sc[kind], matrix);
      if (ev.assigned) {
        const k = `${ev.maxSeverity}-${ev.freqIndex}`;
        counts[k] = (counts[k] || 0) + 1;
        total++;
      }
    });

    const rows = [...matrix.severities].reverse().map((s) => {
      const sIdx = s.level - 1;
      return `
        <tr>
          <th style="text-align:left;font-size:11px;white-space:nowrap;">S${s.level} · ${esc(s.label)}</th>
          ${matrix.frequencies.map((f, fIdx) => {
            const lvl = matrix.grid[sIdx][fIdx];
            const c = counts[`${s.level}-${fIdx}`] || 0;
            return `<td class="matrix-cell risk-${lvl}" style="cursor:default;height:38px;min-width:54px;">
              ${c > 0 ? `<span style="font-size:15px;">${c}</span>` : `<span style="opacity:0.35;font-weight:400;">·</span>`}
            </td>`;
          }).join('')}
        </tr>
      `;
    }).join('');

    return `
      <div class="card" style="margin:0;">
        <div class="card-header">
          <h3>${esc(title)}</h3>
          <span class="badge mono">${total} evaluados</span>
        </div>
        <div class="card-body">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>Sev \\ Frec</th>
                ${matrix.frequencies.map((f) => `<th>${esc(f.code)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const matrix = state.riskMatrix;
    const { esc } = Pesimist.UI;
    const { evaluateRisk, evaluateLopa, fmtSci } = Pesimist.RiskEngine;

    const nodes = state.modules.hazop.nodes || [];
    const hzSc = state.modules.hazop.scenarios || [];
    const wiSc = state.modules.whatif.scenarios || [];
    const allPha = [...hzSc, ...wiSc];
    const lopaStudies = state.modules.lopa.studies || [];
    const actions = state.actions || [];

    // Global node progress
    const stdTotal = (Pesimist.Libraries.standardNodeDeviations || []).length || 12;
    let totalCov = 0;
    const nodeRows = nodes.map((n) => {
      const list = hzSc.filter((s) => s.nodeId === n.id);
      const cov = Pesimist.Modules.Hazop && Pesimist.Modules.Hazop.computeNodeCoverage
        ? Pesimist.Modules.Hazop.computeNodeCoverage(list)
        : { covered: [], total: stdTotal };
      totalCov += cov.covered.length;
      const pct = Math.round((cov.covered.length / cov.total) * 100);
      const crit = list.filter((s) => !s.noConsequence && ['high', 'extreme'].includes(evaluateRisk(s.residualRisk, matrix).level)).length;
      return { node: n, totalSc: list.length, cov: cov.covered.length, stdTotal: cov.total, pct, crit };
    });
    const globalPct = nodes.length ? Math.round((totalCov / (nodes.length * stdTotal)) * 100) : 0;

    const highResCount = allPha.filter((s) => !s.noConsequence && ['high', 'extreme'].includes(evaluateRisk(s.residualRisk, matrix).level)).length;
    const lopaGaps = lopaStudies.filter((st) => evaluateLopa(st).rrf > 1).length;
    const closedAct = actions.filter((a) => a.status === 'Cerrada').length;
    const pctAct = actions.length ? Math.round((closedAct / actions.length) * 100) : 0;

    container.innerHTML = `
      <div class="page-header">
        <div class="row" style="gap:14px;">
          ${state.meta.clientLogo ? `<img src="${state.meta.clientLogo}" alt="Logo Cliente" style="height:46px;max-width:160px;object-fit:contain;border:1px solid var(--border-subtle);border-radius:6px;padding:4px;background:#fff;" />` : ''}
          <div>
            <h1>Dashboard Ejecutivo y Reportes PSM</h1>
            <p>${esc(state.meta.name)} · ${esc(state.meta.facility || '')} · <strong class="mono">${esc(state.meta.revision)}</strong></p>
          </div>
        </div>
        <div class="row no-print" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="rep-excel">📊 Exportar Excel (7 hojas)</button>
          <button type="button" class="btn" id="rep-print">🖨 Imprimir / PDF Ejecutivo</button>
          <button type="button" class="btn" id="rep-md">📝 Exportar Markdown (Obsidian/Logseq)</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:18px;">
        <div class="kpi-card">
          <span class="kpi-label">Avance Global de Nodos</span>
          <span class="kpi-value" style="color:var(--accent-primary);">${globalPct}%</span>
          <div class="progress-track" style="margin:4px 0;"><div class="progress-fill ${globalPct === 100 ? 'done' : ''}" style="width:${globalPct}%;"></div></div>
          <span class="kpi-sub">${totalCov}/${nodes.length * stdTotal} desvíos IEC · ${nodes.length} nodos</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Escenarios PHA Totales</span>
          <span class="kpi-value">${allPha.length}</span>
          <span class="kpi-sub">${hzSc.length} HAZOP · ${wiSc.length} What-If</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Riesgo Residual Alto / Brechas LOPA</span>
          <span class="kpi-value" style="color:${(highResCount + lopaGaps) > 0 ? 'var(--status-danger)' : 'var(--status-success)'};">${highResCount} / ${lopaGaps}</span>
          <span class="kpi-sub">${highResCount} escenarios Alto/Ext · ${lopaGaps} LOPA con RRF &gt; 1</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Cierre de Acciones</span>
          <span class="kpi-value">${pctAct}%</span>
          <span class="kpi-sub">${closedAct} cerradas de ${actions.length} totales</span>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:18px;">
        ${renderHeatmap('Matriz de Calor — Riesgo Inherente (Sin Salvaguardas)', allPha, 'inherentRisk', matrix)}
        ${renderHeatmap('Matriz de Calor — Riesgo Residual (Con Salvaguardas)', allPha, 'residualRisk', matrix)}
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Avance y Cobertura IEC 61882 por Nodo HAZOP</h3>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          <table class="data-table" style="border:none;border-radius:0;">
            <thead>
              <tr>
                <th style="width:80px;">Código</th>
                <th>Nombre del Nodo</th>
                <th style="width:110px;">Estado</th>
                <th style="width:180px;">Cobertura Desvíos IEC</th>
                <th style="width:95px;text-align:center;">Escenarios</th>
                <th style="width:110px;text-align:center;">Alto / Extremo</th>
              </tr>
            </thead>
            <tbody>
              ${nodeRows.map((r) => `
                <tr>
                  <td class="mono" style="font-weight:700;color:var(--accent-primary);">${esc(r.node.code)}</td>
                  <td><strong>${esc(r.node.name)}</strong></td>
                  <td><span class="badge badge-status-${esc(r.node.status)}">${esc(r.node.status)}</span></td>
                  <td>
                    <div class="row-between" style="font-size:11px;margin-bottom:3px;">
                      <span>${r.cov}/${r.stdTotal}</span><strong class="mono">${r.pct}%</strong>
                    </div>
                    <div class="progress-track"><div class="progress-fill ${r.pct === 100 ? 'done' : ''}" style="width:${r.pct}%;"></div></div>
                  </td>
                  <td class="mono" style="text-align:center;">${r.totalSc}</td>
                  <td class="mono" style="text-align:center;font-weight:700;color:${r.crit > 0 ? 'var(--status-danger)' : 'var(--status-success)'};">${r.crit}</td>
                </tr>
              `).join('') || '<tr><td colspan="6" class="muted" style="text-align:center;">Sin nodos cargados.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Resumen Cuantitativo LOPA / SIL (IEC 61511)</h3></div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          <table class="data-table" style="border:none;border-radius:0;">
            <thead>
              <tr>
                <th style="width:88px;">Código</th>
                <th>Escenario LOPA</th>
                <th style="width:95px;text-align:center;">f_mitigada</th>
                <th style="width:95px;text-align:center;">f_objetivo</th>
                <th style="width:80px;text-align:center;">RRF</th>
                <th style="width:180px;text-align:center;">Asignación SIL</th>
              </tr>
            </thead>
            <tbody>
              ${lopaStudies.map((st) => {
                const ev = evaluateLopa(st);
                return `
                  <tr>
                    <td class="mono" style="font-weight:700;">${esc(st.code)}</td>
                    <td>${esc(st.title)}</td>
                    <td class="mono" style="text-align:center;">${fmtSci(ev.mitigatedFreq)}</td>
                    <td class="mono" style="text-align:center;">${fmtSci(ev.target)}</td>
                    <td class="mono" style="text-align:center;font-weight:700;">${fmtSci(ev.rrf)}</td>
                    <td style="text-align:center;"><span class="risk-pill risk-${ev.silClass}" style="cursor:default;">${esc(ev.silLabel)}</span></td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="6" class="muted" style="text-align:center;">Sin estudios LOPA.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#rep-excel').addEventListener('click', () => {
      const fname = Pesimist.ExportReports.exportExcelWorkbook(Pesimist.Store.getState());
      Pesimist.UI.toast(`Excel multi-hoja generado: ${fname}`);
    });
    container.querySelector('#rep-print').addEventListener('click', () => {
      Pesimist.ExportReports.printExecutiveReport();
    });
    container.querySelector('#rep-md').addEventListener('click', () => {
      const fname = Pesimist.ExportReports.exportMarkdown(Pesimist.Store.getState());
      Pesimist.UI.toast(`Markdown generado: ${fname}`);
    });
  }

  Pesimist.Modules.Dashboard = { render };
})(window);
