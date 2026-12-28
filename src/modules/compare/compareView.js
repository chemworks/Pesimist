/* ==========================================================================
   Pesimist — Scenario Comparator & Project Snapshots Module
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let activeTab = 'scenarios'; // 'scenarios' | 'snapshots' | 'revalidation'
  let selA = '';
  let selB = '';
  let compareSnapId = '';
  let externalProject = null; // loaded from external .pesimist.json

  function collectAllComparableItems(state) {
    const items = [];
    const nodeMap = Object.fromEntries((state.modules.hazop.nodes || []).map((n) => [n.id, n]));
    const secMap = Object.fromEntries((state.modules.whatif.sections || []).map((s) => [s.id, s]));

    (state.modules.hazop.scenarios || []).forEach((sc, i) => {
      const nd = nodeMap[sc.nodeId];
      items.push({
        key: `HAZOP:${sc.id}`,
        kind: 'HAZOP',
        code: `${nd ? nd.code : 'N-?'}.${i + 1}`,
        title: `${sc.deviation} — ${(sc.cause || 'Sin causa').slice(0, 55)}`,
        cause: sc.cause,
        consequence: sc.consequence,
        inherentRisk: sc.inherentRisk,
        residualRisk: sc.residualRisk,
        safeguards: sc.safeguards || [],
        recommendations: sc.recommendations,
        raw: sc
      });
    });

    (state.modules.whatif.scenarios || []).forEach((sc, i) => {
      const sec = secMap[sc.sectionId];
      items.push({
        key: `WHATIF:${sc.id}`,
        kind: 'What-If',
        code: `${sec ? sec.code : 'WI-?'}.${i + 1}`,
        title: (sc.question || 'Sin pregunta').slice(0, 75),
        cause: sc.cause,
        consequence: sc.consequence,
        inherentRisk: sc.inherentRisk,
        residualRisk: sc.residualRisk,
        safeguards: sc.safeguards || [],
        recommendations: sc.recommendations,
        raw: sc
      });
    });

    (state.modules.lopa.studies || []).forEach((st) => {
      items.push({
        key: `LOPA:${st.id}`,
        kind: 'LOPA',
        code: st.code,
        title: st.title,
        cause: st.initiatingEvent,
        consequence: st.consequence,
        lopaStudy: st,
        raw: st
      });
    });

    return items;
  }

  function summarizeProject(proj) {
    const matrix = proj.riskMatrix || Pesimist.RiskEngine.createDefaultRiskMatrix();
    const allPha = [...(proj.modules.hazop.scenarios || []), ...(proj.modules.whatif.scenarios || [])];
    const counts = { low: 0, medium: 0, high: 0, extreme: 0, none: 0 };
    allPha.forEach((sc) => {
      const ev = Pesimist.RiskEngine.evaluateRisk(sc.residualRisk, matrix);
      counts[ev.level] = (counts[ev.level] || 0) + 1;
    });
    const lopaSil = (proj.modules.lopa.studies || []).filter((st) => Pesimist.RiskEngine.evaluateLopa(st).rrf > 1).length;
    const openActions = (proj.actions || []).filter((a) => a.status !== 'Cerrada' && a.status !== 'Rechazada').length;
    return {
      hazopCount: (proj.modules.hazop.scenarios || []).length,
      whatifCount: (proj.modules.whatif.scenarios || []).length,
      lopaCount: (proj.modules.lopa.studies || []).length,
      lopaSil,
      openActions,
      counts
    };
  }

  function renderScenarioCard(item, matrix) {
    const { esc } = Pesimist.UI;
    const { evaluateRisk, evaluateLopa, fmtSci } = Pesimist.RiskEngine;
    if (!item) return `<div class="empty-state"><p>Selecciona un escenario para comparar.</p></div>`;

    if (item.kind === 'LOPA') {
      const ev = evaluateLopa(item.lopaStudy);
      return `
        <div class="card" style="margin:0;">
          <div class="card-header">
            <div class="row"><span class="badge mono">${esc(item.code)}</span><strong>LOPA / SIL</strong></div>
            <span class="risk-pill risk-${ev.silClass}" style="cursor:default;">${esc(ev.silLabel)}</span>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
            <div><strong>Título:</strong> ${esc(item.title)}</div>
            <div><strong>Evento Iniciador:</strong> ${esc(item.cause)} <span class="badge mono">f_i = ${fmtSci(ev.fi)}/año</span></div>
            <div><strong>Consecuencia:</strong> ${esc(item.consequence || '—')}</div>
            <div class="grid-2" style="background:var(--bg-surface-alt);padding:10px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
              <div><div class="muted">Modificadores (∏P_mod)</div><strong class="mono">${fmtSci(ev.modProduct)}</strong></div>
              <div><div class="muted">IPLs Activas (${ev.activeIplCount}) · ∏PFD</div><strong class="mono">${fmtSci(ev.pfdProduct)}</strong></div>
              <div><div class="muted">Frecuencia Mitigada (f_C)</div><strong class="mono">${fmtSci(ev.mitigatedFreq)} /año</strong></div>
              <div><div class="muted">Objetivo (f_obj) · RRF</div><strong class="mono">${fmtSci(ev.target)} · RRF ${fmtSci(ev.rrf)}</strong></div>
            </div>
            <div>
              <strong>Capas de Protección (IPLs):</strong>
              <ul style="margin:4px 0 0;padding-left:18px;font-size:12px;">
                ${(item.lopaStudy.ipls || []).map((i) => `<li style="${i.enabled === false ? 'text-decoration:line-through;opacity:0.5;' : ''}">[${fmtSci(i.pfd)}] ${esc(i.text)}</li>`).join('') || '<li class="muted">Sin IPLs</li>'}
              </ul>
            </div>
          </div>
        </div>
      `;
    }

    const inh = evaluateRisk(item.inherentRisk, matrix);
    const res = evaluateRisk(item.residualRisk, matrix);
    const delta = (inh.assigned && res.assigned) ? (inh.rank - res.rank) : null;
    const iplCount = (item.safeguards || []).filter((g) => g.isIpl).length;

    return `
      <div class="card" style="margin:0;">
        <div class="card-header">
          <div class="row"><span class="badge mono">${esc(item.code)}</span><strong>${esc(item.kind)}</strong></div>
          <span class="risk-pill risk-${res.level}" style="cursor:default;">Res: ${esc(res.badgeText)}</span>
        </div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
          <div><strong>Escenario:</strong> ${esc(item.title)}</div>
          <div><strong>Causa:</strong> ${esc(item.cause || '—')}</div>
          <div><strong>Consecuencia:</strong> ${esc(item.consequence || '—')}</div>
          <div class="row-between" style="background:var(--bg-surface-alt);padding:10px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
            <div>
              <div class="muted">Riesgo Inherente</div>
              <span class="risk-pill risk-${inh.level}" style="cursor:default;margin-top:4px;">${esc(inh.badgeText)}</span>
            </div>
            <div style="text-align:center;">
              <div class="muted">Reducción (Δ)</div>
              <strong class="mono" style="font-size:15px;color:${delta > 0 ? 'var(--status-success)' : 'var(--text-muted)'};">
                ${delta === null ? '—' : (delta > 0 ? `↓ ${delta} nivel${delta > 1 ? 'es' : ''}` : 'Sin cambio')}
              </strong>
            </div>
            <div style="text-align:right;">
              <div class="muted">Riesgo Residual</div>
              <span class="risk-pill risk-${res.level}" style="cursor:default;margin-top:4px;">${esc(res.badgeText)}</span>
            </div>
          </div>
          <div>
            <strong>Salvaguardas (${item.safeguards.length} total · ${iplCount} IPL):</strong>
            <ul style="margin:4px 0 0;padding-left:18px;font-size:12px;">
              ${item.safeguards.map((g) => `<li>${g.isIpl ? '<strong style="color:var(--accent-primary);">[IPL]</strong> ' : ''}${esc(g.text)}</li>`).join('') || '<li class="muted">Sin salvaguardas</li>'}
            </ul>
          </div>
          <div><strong>Recomendaciones:</strong> ${esc(item.recommendations || '—')}</div>
        </div>
      </div>
    `;
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const matrix = state.riskMatrix;
    const { esc } = Pesimist.UI;
    const { evaluateRisk, evaluateLopa, fmtSci } = Pesimist.RiskEngine;
    const items = collectAllComparableItems(state);
    const snaps = state.snapshots || [];

    if (!selA && items.length > 0) selA = items[0].key;
    if (!selB && items.length > 1) selB = items[1].key;

    const itemA = items.find((x) => x.key === selA) || null;
    const itemB = items.find((x) => x.key === selB) || null;

    // LOPA side-by-side ratio summary when both are LOPA
    let lopaDiffHtml = '';
    if (itemA && itemB && itemA.kind === 'LOPA' && itemB.kind === 'LOPA') {
      const evA = evaluateLopa(itemA.lopaStudy);
      const evB = evaluateLopa(itemB.lopaStudy);
      const ratio = evB.mitigatedFreq > 0 ? evA.mitigatedFreq / evB.mitigatedFreq : 0;
      lopaDiffHtml = `
        <div class="card" style="margin-bottom:16px;border-color:var(--accent-primary);">
          <div class="card-body row-between" style="flex-wrap:wrap;gap:12px;">
            <div>
              <strong>Comparación Cuantitativa LOPA (${esc(itemA.code)} vs ${esc(itemB.code)}):</strong>
              <div class="muted">
                ${ratio > 1 ? `El Escenario B reduce la frecuencia mitigada en un factor de <strong>${fmtSci(ratio)}×</strong> respecto al Escenario A.` :
                  ratio > 0 && ratio < 1 ? `El Escenario A reduce la frecuencia mitigada en un factor de <strong>${fmtSci(1 / ratio)}×</strong> respecto al Escenario B.` :
                  'Ambos escenarios presentan la misma frecuencia mitigada.'}
              </div>
            </div>
            <div class="row">
              <span class="risk-pill risk-${evA.silClass}" style="cursor:default;">A: ${esc(evA.silCode)}</span>
              <span class="mono">→</span>
              <span class="risk-pill risk-${evB.silClass}" style="cursor:default;">B: ${esc(evB.silCode)}</span>
            </div>
          </div>
        </div>
      `;
    }

    // Snapshot / Revision comparison target
    const baseProj = externalProject || (snaps.find((s) => s.id === compareSnapId) || snaps[0] || {}).data || null;
    const baseLabel = externalProject
      ? `Archivo externo: ${externalProject.meta.name} (${externalProject.meta.revision})`
      : (snaps.find((s) => s.id === compareSnapId) || snaps[0] || {}).name || '';

    let snapCompareHtml = '';
    if (baseProj) {
      const sumBase = summarizeProject(baseProj);
      const sumCurr = summarizeProject(state);

      // Diff HAZOP scenarios by ID
      const baseScMap = Object.fromEntries((baseProj.modules.hazop.scenarios || []).map((s) => [s.id, s]));
      const currScMap = Object.fromEntries((state.modules.hazop.scenarios || []).map((s) => [s.id, s]));
      const allIds = Array.from(new Set([...Object.keys(baseScMap), ...Object.keys(currScMap)]));
      const diffRows = allIds.map((id) => {
        const b = baseScMap[id];
        const c = currScMap[id];
        const evB = b ? evaluateRisk(b.residualRisk, baseProj.riskMatrix || matrix) : null;
        const evC = c ? evaluateRisk(c.residualRisk, matrix) : null;
        let status = 'Sin cambio';
        let badgeStyle = '';
        if (!b && c) { status = '+ Nuevo'; badgeStyle = 'background:var(--accent-primary-soft);color:var(--accent-primary);'; }
        else if (b && !c) { status = '− Eliminado'; badgeStyle = 'background:var(--risk-ext-bg);color:var(--risk-ext-fg);'; }
        else if (evB && evC && evC.rank < evB.rank) { status = '↓ Riesgo Reducido'; badgeStyle = 'background:var(--risk-low-bg);color:var(--risk-low-fg);'; }
        else if (evB && evC && evC.rank > evB.rank) { status = '↑ Riesgo Aumentó'; badgeStyle = 'background:var(--risk-ext-bg);color:var(--risk-ext-fg);'; }
        return `
          <tr>
            <td><strong>${esc((c || b).deviation)}</strong><div class="muted">${esc(((c || b).cause || '').slice(0, 70))}</div></td>
            <td style="text-align:center;">${evB ? `<span class="risk-pill risk-${evB.level}" style="cursor:default;">${esc(evB.badgeText)}</span>` : '<span class="muted">—</span>'}</td>
            <td style="text-align:center;">${evC ? `<span class="risk-pill risk-${evC.level}" style="cursor:default;">${esc(evC.badgeText)}</span>` : '<span class="muted">—</span>'}</td>
            <td style="text-align:center;"><span class="badge" style="${badgeStyle}">${status}</span></td>
          </tr>
        `;
      }).join('');

      snapCompareHtml = `
        <div class="card">
          <div class="card-header">
            <h3>Comparación de Estudio: <span style="color:var(--accent-primary);">${esc(baseLabel)}</span> vs <span>Estado Actual</span></h3>
            ${externalProject ? `<button type="button" class="btn btn-sm" id="cmp-clear-ext">Cerrar archivo externo</button>` : ''}
          </div>
          <div class="card-body">
            <table class="data-table" style="margin-bottom:16px;">
              <thead><tr><th>Métrica PSM</th><th style="text-align:center;">Base (${esc(baseLabel)})</th><th style="text-align:center;">Actual (${esc(state.meta.revision)})</th><th style="text-align:center;">Delta</th></tr></thead>
              <tbody>
                <tr><td>Escenarios HAZOP</td><td class="mono" style="text-align:center;">${sumBase.hazopCount}</td><td class="mono" style="text-align:center;">${sumCurr.hazopCount}</td><td class="mono" style="text-align:center;">${sumCurr.hazopCount - sumBase.hazopCount >= 0 ? '+' : ''}${sumCurr.hazopCount - sumBase.hazopCount}</td></tr>
                <tr><td>Escenarios What-If / Checklist</td><td class="mono" style="text-align:center;">${sumBase.whatifCount}</td><td class="mono" style="text-align:center;">${sumCurr.whatifCount}</td><td class="mono" style="text-align:center;">${sumCurr.whatifCount - sumBase.whatifCount >= 0 ? '+' : ''}${sumCurr.whatifCount - sumBase.whatifCount}</td></tr>
                <tr><td>Riesgo Residual ALTO / EXTREMO</td><td class="mono" style="text-align:center;">${sumBase.counts.high + sumBase.counts.extreme}</td><td class="mono" style="text-align:center;">${sumCurr.counts.high + sumCurr.counts.extreme}</td><td class="mono" style="text-align:center;font-weight:700;color:${(sumCurr.counts.high + sumCurr.counts.extreme) <= (sumBase.counts.high + sumBase.counts.extreme) ? 'var(--status-success)' : 'var(--status-danger)'};">${(sumCurr.counts.high + sumCurr.counts.extreme) - (sumBase.counts.high + sumBase.counts.extreme)}</td></tr>
                <tr><td>Estudios LOPA con brecha SIL (RRF &gt; 1)</td><td class="mono" style="text-align:center;">${sumBase.lopaSil}</td><td class="mono" style="text-align:center;">${sumCurr.lopaSil}</td><td class="mono" style="text-align:center;">${sumCurr.lopaSil - sumBase.lopaSil}</td></tr>
                <tr><td>Acciones Abiertas / En Proceso</td><td class="mono" style="text-align:center;">${sumBase.openActions}</td><td class="mono" style="text-align:center;">${sumCurr.openActions}</td><td class="mono" style="text-align:center;">${sumCurr.openActions - sumBase.openActions}</td></tr>
              </tbody>
            </table>

            <h4 style="margin:0 0 8px;">Detalle de Evolución por Escenario HAZOP</h4>
            <table class="data-table">
              <thead><tr><th>Escenario</th><th style="width:140px;text-align:center;">Riesgo Base</th><th style="width:140px;text-align:center;">Riesgo Actual</th><th style="width:150px;text-align:center;">Evolución</th></tr></thead>
              <tbody>${diffRows || '<tr><td colspan="4" class="muted" style="text-align:center;">Sin escenarios HAZOP.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Comparador de Escenarios e Instantáneas (Snapshots)</h1>
          <p>Guarda instantáneas del estudio para versionar alternativas y compara escenarios lado a lado (HAZOP, What-If y LOPA/SIL).</p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-sm" id="cmp-help">? Guía de Comparación</button>
          <button type="button" class="btn btn-primary" id="cmp-save-snap">📸 Guardar Instantánea</button>
        </div>
      </div>

      <div class="row" style="margin-bottom:16px;flex-wrap:wrap;">
        <button type="button" class="btn ${activeTab === 'scenarios' ? 'btn-primary' : ''}" id="tab-scenarios">⚖ Comparar 2 Escenarios Lado a Lado</button>
        <button type="button" class="btn ${activeTab === 'snapshots' ? 'btn-primary' : ''}" id="tab-snapshots">📸 Instantáneas y Revisiones (${snaps.length})</button>
        <button type="button" class="btn ${activeTab === 'revalidation' ? 'btn-primary' : ''}" id="tab-reval">🔄 Revalidación 5 Años / Delta HAZOP (${(state.revalidationMocs || []).length} MOCs)</button>
      </div>

      ${activeTab === 'revalidation' ? `
        <div class="card">
          <div class="card-header">
            <h3>Revalidación Quinquenal / Delta HAZOP — Revisión de MOCs (OSHA 1910.119(e)(6))</h3>
            <button type="button" class="btn btn-sm btn-primary" id="reval-add-moc">+ Agregar MOC Revisado</button>
          </div>
          <div class="card-body" style="padding:0;overflow-x:auto;">
            ${(state.revalidationMocs || []).length ? `
              <table class="data-table" style="border:none;border-radius:0;">
                <thead>
                  <tr>
                    <th style="width:65px;text-align:center;">Revisado</th>
                    <th style="width:125px;">Código MOC</th>
                    <th style="width:115px;">Fecha</th>
                    <th style="min-width:200px;">Descripción del Cambio (MOC)</th>
                    <th style="min-width:220px;">Impacto en HAZOP / LOPA / PSI</th>
                    <th style="width:42px;"></th>
                  </tr>
                </thead>
                <tbody>
                  ${state.revalidationMocs.map((m) => `
                    <tr>
                      <td style="text-align:center;"><input type="checkbox" data-moc-chk="${m.id}" ${m.reviewed ? 'checked' : ''} /></td>
                      <td><input class="cell-input mono" style="font-weight:700;" data-moc-id="${m.id}" data-moc-f="mocCode" value="${esc(m.mocCode)}" /></td>
                      <td><input type="date" class="cell-input mono" data-moc-id="${m.id}" data-moc-f="date" value="${esc(m.date)}" /></td>
                      <td><textarea class="cell-textarea" style="min-height:40px;" data-moc-id="${m.id}" data-moc-f="title">${esc(m.title)}</textarea></td>
                      <td><textarea class="cell-textarea" style="min-height:40px;" data-moc-id="${m.id}" data-moc-f="impactOnPha">${esc(m.impactOnPha)}</textarea></td>
                      <td><button type="button" class="btn btn-ghost btn-icon" data-del-moc="${m.id}">✕</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div style="padding:24px;text-align:center;" class="muted">Sin MOCs registrados para revalidación. Documenta aquí los cambios de los últimos 5 años y compara contra la Instantánea anterior.</div>`}
          </div>
        </div>
      ` : activeTab === 'scenarios' ? `
        <div class="card">
          <div class="card-body grid-2">
            <div class="field">
              <label for="cmp-sel-a">Escenario A (Base / Referencia)</label>
              <select id="cmp-sel-a" class="select">
                ${items.map((it) => `<option value="${esc(it.key)}" ${it.key === selA ? 'selected' : ''}>[${esc(it.kind)} · ${esc(it.code)}] ${esc(it.title)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="cmp-sel-b">Escenario B (Alternativa / Comparado)</label>
              <select id="cmp-sel-b" class="select">
                ${items.map((it) => `<option value="${esc(it.key)}" ${it.key === selB ? 'selected' : ''}>[${esc(it.kind)} · ${esc(it.code)}] ${esc(it.title)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
        ${lopaDiffHtml}
        <div class="grid-2">
          ${renderScenarioCard(itemA, matrix)}
          ${renderScenarioCard(itemB, matrix)}
        </div>
      ` : `
        <div class="card">
          <div class="card-header">
            <h3>Instantáneas Guardadas en el Proyecto (${snaps.length})</h3>
            <div class="row">
              <button type="button" class="btn btn-sm" id="cmp-load-ext-btn">📂 Comparar contra archivo JSON externo</button>
              <input type="file" id="cmp-load-ext-file" accept=".json,.pesimist.json,.pesimist.json" style="display:none;" />
            </div>
          </div>
          <div class="card-body" style="padding:0;">
            ${snaps.length ? `
              <table class="data-table" style="border:none;border-radius:0;">
                <thead><tr><th>Nombre de Instantánea</th><th>Fecha</th><th>Notas</th><th style="width:270px;text-align:right;">Acciones</th></tr></thead>
                <tbody>
                  ${snaps.map((sn) => `
                    <tr>
                      <td><strong>${esc(sn.name)}</strong></td>
                      <td class="mono muted">${new Date(sn.createdAt).toLocaleString()}</td>
                      <td class="muted">${esc(sn.notes || '—')}</td>
                      <td style="text-align:right;">
                        <button type="button" class="btn btn-sm btn-primary" data-cmp-snap="${sn.id}">Comparar</button>
                        <button type="button" class="btn btn-sm" data-rest-snap="${sn.id}">Restaurar</button>
                        <button type="button" class="btn btn-sm btn-danger" data-del-snap="${sn.id}">✕</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div style="padding:24px;text-align:center;" class="muted">Aún no guardaste ninguna instantánea. Haz clic en <strong>📸 Guardar Instantánea</strong> para congelar el Caso Base antes de simular mitigaciones.</div>`}
          </div>
        </div>
        ${snapCompareHtml}
      `}
    `;

    container.querySelector('#cmp-help').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('compare'));
    container.querySelector('#tab-scenarios').addEventListener('click', () => { activeTab = 'scenarios'; render(container); });
    container.querySelector('#tab-snapshots').addEventListener('click', () => { activeTab = 'snapshots'; render(container); });
    container.querySelector('#tab-reval').addEventListener('click', () => { activeTab = 'revalidation'; render(container); });

    container.querySelector('#cmp-save-snap').addEventListener('click', () => {
      Pesimist.UI.openModal({
        title: 'Guardar Instantánea (Snapshot) del Proyecto',
        bodyHtml: `
          <div class="field">
            <label for="sn-name">Nombre de la Instantánea</label>
            <input id="sn-name" class="input" value="Caso Base — ${esc(state.meta.revision)}" placeholder="Ej. Caso Base Rev. 0 / Alternativa con SIF SIL 2" />
          </div>
          <div class="field">
            <label for="sn-notes">Notas / Supuestos</label>
            <textarea id="sn-notes" class="textarea" placeholder="Qué cambios o supuestos representa esta versión..."></textarea>
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn" id="sn-cancel">Cancelar</button>
          <button type="button" class="btn btn-primary" id="sn-save">Guardar Instantánea</button>
        `,
        onMount(backdrop, close) {
          backdrop.querySelector('#sn-cancel').addEventListener('click', close);
          backdrop.querySelector('#sn-save').addEventListener('click', () => {
            const name = backdrop.querySelector('#sn-name').value.trim() || `Instantánea ${snaps.length + 1}`;
            const notes = backdrop.querySelector('#sn-notes').value.trim();
            const saved = Pesimist.Store.saveSnapshot(name, notes);
            compareSnapId = saved.id;
            externalProject = null;
            activeTab = 'snapshots';
            close();
            Pesimist.UI.toast(`Instantánea "${name}" guardada.`);
          });
        }
      });
    });

    if (activeTab === 'revalidation') {
      const addMoc = container.querySelector('#reval-add-moc');
      if (addMoc) {
        addMoc.addEventListener('click', () => {
          Pesimist.Store.mutate((s) => {
            if (!Array.isArray(s.revalidationMocs)) s.revalidationMocs = [];
            s.revalidationMocs.push({
              id: Pesimist.Schema.uid('moc'),
              mocCode: `MOC-${new Date().getFullYear()}-${String(s.revalidationMocs.length + 1).padStart(3, '0')}`,
              title: '',
              date: new Date().toISOString().slice(0, 10),
              impactOnPha: '',
              reviewed: false
            });
          });
        });
      }
      container.querySelectorAll('[data-moc-chk]').forEach((chk) => {
        chk.addEventListener('change', () => {
          Pesimist.Store.mutate((s) => {
            const m = (s.revalidationMocs || []).find((x) => x.id === chk.dataset.mocChk);
            if (m) m.reviewed = chk.checked;
          });
        });
      });
      container.querySelectorAll('[data-moc-id]').forEach((el) => {
        el.addEventListener('change', () => {
          Pesimist.Store.mutate((s) => {
            const m = (s.revalidationMocs || []).find((x) => x.id === el.dataset.mocId);
            if (m) m[el.dataset.mocF] = el.value;
          }, { reason: 'silent_cell' });
        });
      });
      container.querySelectorAll('[data-del-moc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Pesimist.Store.mutate((s) => { s.revalidationMocs = (s.revalidationMocs || []).filter((x) => x.id !== btn.dataset.delMoc); });
        });
      });
    } else if (activeTab === 'scenarios') {
      const sA = container.querySelector('#cmp-sel-a');
      const sB = container.querySelector('#cmp-sel-b');
      if (sA) sA.addEventListener('change', () => { selA = sA.value; render(container); });
      if (sB) sB.addEventListener('change', () => { selB = sB.value; render(container); });
    } else {
      const extBtn = container.querySelector('#cmp-load-ext-btn');
      const extFile = container.querySelector('#cmp-load-ext-file');
      if (extBtn && extFile) {
        extBtn.addEventListener('click', () => extFile.click());
        extFile.addEventListener('change', async () => {
          if (!extFile.files || !extFile.files[0]) return;
          try {
            const raw = await Pesimist.ExportJson.readJsonFile(extFile.files[0]);
            const res = Pesimist.Schema.validateProject(raw);
            if (!res.ok) throw new Error(res.error);
            externalProject = res.data;
            render(container);
            Pesimist.UI.toast('Archivo externo cargado para comparación.');
          } catch (err) {
            Pesimist.UI.toast(`Error: ${err.message}`);
          }
          extFile.value = '';
        });
      }
      const clrExt = container.querySelector('#cmp-clear-ext');
      if (clrExt) clrExt.addEventListener('click', () => { externalProject = null; render(container); });

      container.querySelectorAll('[data-cmp-snap]').forEach((btn) => {
        btn.addEventListener('click', () => {
          externalProject = null;
          compareSnapId = btn.dataset.cmpSnap;
          render(container);
        });
      });
      container.querySelectorAll('[data-rest-snap]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (confirm('¿Restaurar el proyecto al estado de esta instantánea? (Puedes deshacerlo con Ctrl+Z)')) {
            Pesimist.Store.restoreSnapshot(btn.dataset.restSnap);
            Pesimist.UI.toast('Instantánea restaurada.');
          }
        });
      });
      container.querySelectorAll('[data-del-snap]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (confirm('¿Eliminar esta instantánea?')) {
            Pesimist.Store.mutate((s) => { s.snapshots = (s.snapshots || []).filter((x) => x.id !== btn.dataset.delSnap); });
          }
        });
      });
    }
  }

  Pesimist.Modules.Compare = { render };
})(window);
