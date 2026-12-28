/* ==========================================================================
   Pesimist — HAZOP Module (Nodes Pane + Live-Workshop Worksheet)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let selectedNodeId = null;
  let searchQuery = '';
  let paramFilter = 'all';
  let riskFilter = 'all'; // 'all' | 'high_ext' | 'lopa' | 'hide_nc'
  let quickParam = 'Presión';
  let quickGuide = 'MÁS';
  let nodesCollapsed = false;
  let compactMode = false;
  let visibleCols = {
    deviation: true,
    cause: true,
    consequence: true,
    inherent: true,
    safeguards: true,
    residual: true,
    lopa: true,
    recommendations: true
  };
  let colWidths = {}; // colKey -> px width set by user drag

  function bindColumnResizers(tableEl) {
    if (!tableEl) return;
    tableEl.querySelectorAll('.col-resizer').forEach((handle) => {
      handle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const th = handle.parentElement;
        const colKey = th.dataset.colKey;
        const startX = e.clientX;
        const startW = th.getBoundingClientRect().width;
        handle.classList.add('resizing');

        const onMove = (ev) => {
          const nextW = Math.max(80, Math.round(startW + (ev.clientX - startX)));
          th.style.width = `${nextW}px`;
          th.style.minWidth = `${nextW}px`;
          if (colKey) colWidths[colKey] = nextW;
        };
        const onUp = () => {
          handle.classList.remove('resizing');
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    });
  }

  function openColumnsModal(container) {
    const labels = [
      ['deviation', 'Desviación'],
      ['cause', 'Causa Raíz y Tag/Detalle Instrumento'],
      ['consequence', 'Consecuencia'],
      ['inherent', 'Riesgo Inherente'],
      ['safeguards', 'Salvaguardas / IPL'],
      ['residual', 'Riesgo Residual'],
      ['lopa', 'LOPA'],
      ['recommendations', 'Recomendaciones']
    ];
    Pesimist.UI.openModal({
      title: '⚙ Mostrar / Ocultar Columnas (Modo Lectura Amplia)',
      bodyHtml: `
        <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px;">
          <button type="button" class="btn btn-sm" id="col-preset-all">Todas las columnas</button>
          <button type="button" class="btn btn-sm" id="col-preset-read">Lectura Amplia (Causa / Consecuencia / Salvaguardas)</button>
          <button type="button" class="btn btn-sm" id="col-preset-resetw">Restaurar anchos</button>
        </div>
        <div class="grid-2">
          ${labels.map(([k, lbl]) => `
            <label class="row" style="cursor:pointer;padding:6px;background:var(--bg-surface-alt);border-radius:var(--radius-sm);">
              <input type="checkbox" data-col-chk="${k}" ${visibleCols[k] ? 'checked' : ''} /> ${lbl}
            </label>
          `).join('')}
        </div>
      `,
      footerHtml: `<button type="button" class="btn btn-primary" id="col-ok">Aplicar</button>`,
      onMount(backdrop, close) {
        backdrop.querySelector('#col-preset-all').addEventListener('click', () => {
          Object.keys(visibleCols).forEach((k) => { visibleCols[k] = true; });
          close(); render(container);
        });
        backdrop.querySelector('#col-preset-read').addEventListener('click', () => {
          visibleCols = { deviation: true, cause: true, consequence: true, inherent: false, safeguards: true, residual: true, lopa: false, recommendations: true };
          close(); render(container);
        });
        backdrop.querySelector('#col-preset-resetw').addEventListener('click', () => {
          colWidths = {};
          close(); render(container);
        });
        backdrop.querySelector('#col-ok').addEventListener('click', () => {
          backdrop.querySelectorAll('[data-col-chk]').forEach((c) => { visibleCols[c.dataset.colChk] = c.checked; });
          close(); render(container);
        });
      }
    });
  }

  function computeNodeCoverage(nodeScenarios) {
    const std = Pesimist.Libraries.standardNodeDeviations || [];
    const covered = [];
    const missing = [];
    std.forEach((d) => {
      const found = nodeScenarios.some((sc) =>
        (sc.parameter === d.parameter && sc.guideword === d.guideword) ||
        (sc.deviation || '').toUpperCase().includes(d.label.toUpperCase())
      );
      if (found) covered.push(d); else missing.push(d);
    });
    return { total: std.length, covered, missing };
  }

  function addScenarioForNode(nodeId, guideword, parameter, noConsequence = false) {
    Pesimist.Store.mutate((s) => {
      s.modules.hazop.scenarios.push({
        id: Pesimist.Schema.uid('sc'),
        nodeId,
        parameter,
        guideword,
        deviation: `${guideword} ${parameter.toUpperCase()}`,
        noConsequence: Boolean(noConsequence),
        cause: noConsequence ? 'Evaluado en taller: sin causa creíble en este nodo.' : '',
        causeInstrumentTag: '',
        consequence: noConsequence ? 'Sin consecuencias de seguridad, ambiente ni operabilidad.' : '',
        inherentRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
        safeguards: [],
        residualRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
        requireLopa: false,
        recommendations: '',
        notes: ''
      });
    });
  }

  function openCoverageModal(node, nodeScenarios) {
    const { esc } = Pesimist.UI;
    const renderBody = () => {
      const state = Pesimist.Store.getState();
      const freshSc = state.modules.hazop.scenarios.filter((sc) => sc.nodeId === node.id);
      const cov = computeNodeCoverage(freshSc);
      return `
        <div class="row-between" style="background:var(--bg-surface-alt);padding:10px 14px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
          <div>
            <strong>Cobertura IEC 61882 — ${esc(node.code)}: ${cov.covered.length} / ${cov.total} desvíos corridos</strong>
            <div class="muted">${cov.missing.length === 0 ? '¡Todos los desvíos estándar fueron evaluados en este nodo!' : `Faltan ${cov.missing.length} desvíos por correr o declarar "Sin consecuencias".`}</div>
          </div>
          ${cov.missing.length > 0 ? `<button type="button" class="btn btn-sm" id="cov-mark-all-nc">✓ Marcar ${cov.missing.length} faltantes como "Sin consecuencias"</button>` : `<span class="risk-pill risk-low" style="cursor:default;">100% Cubierto</span>`}
        </div>
        <table class="data-table">
          <thead><tr><th>Desvío Estándar (IEC 61882)</th><th style="width:120px;text-align:center;">Estado</th><th style="width:240px;text-align:right;">Acción Rápida</th></tr></thead>
          <tbody>
            ${Pesimist.Libraries.standardNodeDeviations.map((d) => {
              const isCov = cov.covered.some((x) => x.key === d.key);
              return `
                <tr>
                  <td><strong>${esc(d.label)}</strong></td>
                  <td style="text-align:center;">
                    ${isCov
                      ? `<span class="badge" style="background:var(--risk-low-bg);color:var(--risk-low-fg);border-color:transparent;">✓ Corrido</span>`
                      : `<span class="badge" style="background:var(--risk-med-bg);color:var(--risk-med-fg);border-color:transparent;">⚠ Falta correr</span>`}
                  </td>
                  <td style="text-align:right;">
                    <button type="button" class="btn btn-sm btn-primary" data-cov-add="${d.key}">+ Analizar</button>
                    ${!isCov ? `<button type="button" class="btn btn-sm" data-cov-nc="${d.key}">✓ Sin consecuencias</button>` : ''}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    };

    Pesimist.UI.openModal({
      title: `Checklist de Cobertura de Desvíos — ${node.code}`,
      large: true,
      bodyHtml: `<div id="cov-root" style="display:flex;flex-direction:column;gap:12px;">${renderBody()}</div>`,
      footerHtml: `<button type="button" class="btn" id="cov-close">Cerrar</button>`,
      onMount(backdrop, close) {
        const root = backdrop.querySelector('#cov-root');
        const rebind = () => {
          root.innerHTML = renderBody();
          const allNc = root.querySelector('#cov-mark-all-nc');
          if (allNc) {
            allNc.addEventListener('click', () => {
              const st = Pesimist.Store.getState();
              const freshSc = st.modules.hazop.scenarios.filter((sc) => sc.nodeId === node.id);
              const cov = computeNodeCoverage(freshSc);
              cov.missing.forEach((d) => addScenarioForNode(node.id, d.guideword, d.parameter, true));
              Pesimist.UI.toast(`${cov.missing.length} desvíos registrados como "Sin consecuencias".`);
              rebind();
            });
          }
          root.querySelectorAll('[data-cov-add]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const d = Pesimist.Libraries.standardNodeDeviations.find((x) => x.key === btn.dataset.covAdd);
              if (d) { addScenarioForNode(node.id, d.guideword, d.parameter, false); close(); }
            });
          });
          root.querySelectorAll('[data-cov-nc]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const d = Pesimist.Libraries.standardNodeDeviations.find((x) => x.key === btn.dataset.covNc);
              if (d) { addScenarioForNode(node.id, d.guideword, d.parameter, true); rebind(); }
            });
          });
        };
        rebind();
        backdrop.querySelector('#cov-close').addEventListener('click', close);
      }
    });
  }

  const STATUS_LABELS = {
    pendiente: 'Pendiente',
    en_taller: 'En taller',
    completado: 'Completado'
  };

  function openNodeModal(existingNode) {
    const isEdit = Boolean(existingNode);
    const state = Pesimist.Store.getState();
    const nextNum = state.modules.hazop.nodes.length + 1;
    const node = existingNode || {
      code: `N-${String(nextNum).padStart(2, '0')}`,
      name: '',
      designIntent: '',
      normalParams: '',
      pids: '',
      status: 'pendiente'
    };
    const { esc } = Pesimist.UI;

    Pesimist.UI.openModal({
      title: isEdit ? `Editar Nodo ${node.code}` : 'Nuevo Nodo HAZOP',
      bodyHtml: `
        <div class="grid-2">
          <div class="field">
            <label for="nd-code">Código de Nodo</label>
            <input id="nd-code" class="input mono" value="${esc(node.code)}" placeholder="Ej. N-01" />
          </div>
          <div class="field">
            <label for="nd-status">Estado</label>
            <select id="nd-status" class="select">
              <option value="pendiente" ${node.status === 'pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="en_taller" ${node.status === 'en_taller' ? 'selected' : ''}>En taller</option>
              <option value="completado" ${node.status === 'completado' ? 'selected' : ''}>Completado</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="nd-name">Nombre / Descripción del Nodo</label>
          <input id="nd-name" class="input" value="${esc(node.name)}" placeholder="Ej. Línea de succión bomba P-101A/B desde V-101" />
        </div>
        <div class="field">
          <label for="nd-intent">Intención de Diseño</label>
          <textarea id="nd-intent" class="textarea" placeholder="Describe función normal del nodo, caudales y condiciones esperadas...">${esc(node.designIntent)}</textarea>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="nd-params">Parámetros Normales (P, T, F, L)</label>
            <input id="nd-params" class="input mono" value="${esc(node.normalParams)}" placeholder="P = 16 barg | T = 45 °C | F = 180 m3/d" />
          </div>
          <div class="field">
            <label for="nd-pids">P&amp;IDs Asociados</label>
            <input id="nd-pids" class="input mono" value="${esc(node.pids)}" placeholder="PID-100-001, PID-100-002" />
          </div>
        </div>
      `,
      footerHtml: `
        ${isEdit ? `<button type="button" class="btn btn-danger" id="nd-delete" style="margin-right:auto;">Eliminar Nodo</button>` : ''}
        <button type="button" class="btn" id="nd-cancel">Cancelar</button>
        <button type="button" class="btn btn-primary" id="nd-save">${isEdit ? 'Guardar Cambios' : 'Crear Nodo'}</button>
      `,
      onMount(backdrop, close) {
        backdrop.querySelector('#nd-cancel').addEventListener('click', close);
        const delBtn = backdrop.querySelector('#nd-delete');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            if (confirm(`¿Eliminar el nodo ${node.code} y todos sus escenarios HAZOP?`)) {
              Pesimist.Store.mutate((s) => {
                s.modules.hazop.nodes = s.modules.hazop.nodes.filter((n) => n.id !== node.id);
                s.modules.hazop.scenarios = s.modules.hazop.scenarios.filter((sc) => sc.nodeId !== node.id);
              });
              selectedNodeId = null;
              close();
              Pesimist.UI.toast(`Nodo ${node.code} eliminado.`);
            }
          });
        }
        backdrop.querySelector('#nd-save').addEventListener('click', () => {
          const name = backdrop.querySelector('#nd-name').value.trim();
          const code = backdrop.querySelector('#nd-code').value.trim() || `N-${nextNum}`;
          if (!name) {
            Pesimist.UI.toast('Ingresa un nombre para el nodo.');
            return;
          }
          const payload = {
            code,
            name,
            designIntent: backdrop.querySelector('#nd-intent').value.trim(),
            normalParams: backdrop.querySelector('#nd-params').value.trim(),
            pids: backdrop.querySelector('#nd-pids').value.trim(),
            status: backdrop.querySelector('#nd-status').value
          };
          Pesimist.Store.mutate((s) => {
            if (isEdit) {
              const target = s.modules.hazop.nodes.find((n) => n.id === node.id);
              if (target) Object.assign(target, payload);
            } else {
              const newId = Pesimist.Schema.uid('node');
              s.modules.hazop.nodes.push({ id: newId, ...payload });
              selectedNodeId = newId;
            }
          });
          close();
          Pesimist.UI.toast(isEdit ? `Nodo ${code} actualizado.` : `Nodo ${code} creado.`);
        });
      }
    });
  }

  function openAddSafeguardModal(scenarioId) {
    Pesimist.UI.openSafeguardModal({
      onAdd(sg) {
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.hazop.scenarios.find((x) => x.id === scenarioId);
          if (sc) {
            if (!Array.isArray(sc.safeguards)) sc.safeguards = [];
            sc.safeguards.push(sg);
          }
        });
      }
    });
  }

  function openLinkOtherNodeModal(scenarioId) {
    Pesimist.UI.openLinkConsequenceModal({
      excludeId: scenarioId,
      onImport(cand) {
        let added = 0;
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.hazop.scenarios.find((x) => x.id === scenarioId);
          if (!sc) return;
          if (!Array.isArray(sc.safeguards)) sc.safeguards = [];
          const existingTexts = new Set(sc.safeguards.map((g) => g.text.trim().toLowerCase()));
          cand.safeguards.forEach((g) => {
            if (!existingTexts.has(g.text.trim().toLowerCase())) {
              sc.safeguards.push({
                ...JSON.parse(JSON.stringify(g)),
                id: Pesimist.Schema.uid('sg'),
                sharedInstrument: false,
                importedFrom: `${cand.nodeCode} (${cand.origin})`
              });
              added++;
            }
          });
          sc.linkedConsequenceRef = `${cand.nodeCode} · ${cand.title}`;
        });
        Pesimist.UI.toast(`Relacionado con ${cand.nodeCode}: ${added} salvaguarda(s) importada(s).`);
      }
    });
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const { nodes, scenarios } = state.modules.hazop;
    const matrix = state.riskMatrix;
    const { esc } = Pesimist.UI;

    if (!selectedNodeId || !nodes.some((n) => n.id === selectedNodeId)) {
      selectedNodeId = nodes.length ? nodes[0].id : null;
    }
    const activeNode = nodes.find((n) => n.id === selectedNodeId) || null;

    // Filter scenarios for active node
    const nodeScenarios = activeNode
      ? scenarios.filter((sc) => sc.nodeId === activeNode.id)
      : [];
    const coverage = activeNode ? computeNodeCoverage(nodeScenarios) : { total: 12, covered: [], missing: [] };

    const filteredScenarios = nodeScenarios.filter((sc) => {
      if (paramFilter !== 'all' && sc.parameter !== paramFilter) return false;
      if (riskFilter === 'hide_nc' && sc.noConsequence) return false;
      if (riskFilter === 'lopa' && !sc.requireLopa) return false;
      if (riskFilter === 'high_ext') {
        const ev = Pesimist.RiskEngine.evaluateRisk(sc.residualRisk, matrix);
        if (ev.level !== 'high' && ev.level !== 'extreme') return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          sc.deviation, sc.cause, sc.consequence, sc.recommendations, sc.notes, sc.causeInstrumentTag, sc.causeInstrumentDetail,
          ...(sc.safeguards || []).map((g) => `${g.text} ${g.instrumentTag || ''}`)
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Global progress across ALL nodes (based on IEC 61882 deviation coverage)
    const stdTotalPerNode = (Pesimist.Libraries.standardNodeDeviations || []).length || 12;
    let totalCoveredAll = 0;
    const nodeCovMap = {};
    nodes.forEach((n) => {
      const list = scenarios.filter((s) => s.nodeId === n.id);
      const cov = computeNodeCoverage(list);
      nodeCovMap[n.id] = cov;
      totalCoveredAll += cov.covered.length;
    });
    const globalMaxDev = nodes.length * stdTotalPerNode;
    const globalPct = globalMaxDev > 0 ? Math.round((totalCoveredAll / globalMaxDev) * 100) : 0;
    const completedNodes = nodes.filter((n) => n.status === 'completado').length;
    const colStyle = (k, defMin) => colWidths[k] ? `width:${colWidths[k]}px;min-width:${colWidths[k]}px;` : `min-width:${defMin}px;`;
    const activeColCount = 1 + Object.values(visibleCols).filter(Boolean).length;

    container.innerHTML = `
      <div class="hazop-workspace ${nodesCollapsed ? 'nodes-collapsed' : ''} ${compactMode ? 'compact-mode' : ''}">
        <!-- Left Pane: Nodes -->
        <aside class="nodes-pane">
          <div class="nodes-pane-header">
            <strong style="font-size:13px;">Nodos (${nodes.length})</strong>
            <div class="row" style="gap:4px;">
              <button type="button" class="btn btn-sm" id="hz-add-global" title="Crear Nodo Global N-00 (Servicios Auxiliares, Antorcha, Facility Siting y Eventos Externos)">+ 🌐 Global</button>
              <button type="button" class="btn btn-sm btn-primary" id="hz-add-node">+ Nodo</button>
            </div>
          </div>
          <div style="padding:8px 12px;border-bottom:1px solid var(--border-subtle);background:var(--bg-surface-alt);">
            <div class="row-between" style="font-size:11.5px;margin-bottom:4px;">
              <strong>Avance Global Nodos</strong>
              <span class="mono" style="font-weight:700;color:var(--accent-primary);">${globalPct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill ${globalPct === 100 ? 'done' : ''}" style="width:${globalPct}%;"></div></div>
            <div class="muted" style="font-size:10.5px;margin-top:4px;">${totalCoveredAll}/${globalMaxDev} desvíos IEC · ${completedNodes}/${nodes.length} nodos cerrados</div>
          </div>
          <div class="nodes-list">
            ${nodes.length ? nodes.map((n) => {
              const scList = scenarios.filter((s) => s.nodeId === n.id);
              const nCov = nodeCovMap[n.id] || { covered: [], total: stdTotalPerNode };
              const nPct = Math.round((nCov.covered.length / nCov.total) * 100);
              const critCount = scList.filter((s) => {
                const ev = Pesimist.RiskEngine.evaluateRisk(s.residualRisk, matrix);
                return ev.level === 'high' || ev.level === 'extreme';
              }).length;
              return `
                <div class="node-card ${n.id === selectedNodeId ? 'active' : ''}" data-select-node="${n.id}">
                  <div class="node-card-top">
                    <span class="node-code">${esc(n.code)}</span>
                    <span class="badge badge-status-${esc(n.status)}">${esc(STATUS_LABELS[n.status] || n.status)}</span>
                  </div>
                  <div class="node-name">${esc(n.name)}</div>
                  <div class="progress-track" style="height:5px;"><div class="progress-fill ${nPct === 100 ? 'done' : ''}" style="width:${nPct}%;"></div></div>
                  <div class="node-meta">
                    <span>${nCov.covered.length}/${nCov.total} desvíos (${nPct}%)</span>
                    ${critCount > 0 ? `<span style="color:var(--status-danger);font-weight:700;">${critCount} Alto/Ext</span>` : `<span class="mono">${scList.length} esc.</span>`}
                  </div>
                </div>
              `;
            }).join('') : `
              <div class="empty-state" style="padding:24px 12px;">
                <h3>Sin nodos aún</h3>
                <p>Crea el primer nodo de proceso para iniciar el taller HAZOP.</p>
                <button type="button" class="btn btn-sm btn-primary" id="hz-add-node-empty">+ Crear Primer Nodo</button>
              </div>
            `}
          </div>
        </aside>

        <!-- Right Pane: Worksheet -->
        <section class="worksheet-pane">
          ${activeNode ? `
            <div class="worksheet-header">
              <div class="row-between">
                <div class="row" style="min-width:0;">
                  <button type="button" class="btn btn-sm" id="hz-toggle-nodes" title="Colapsar / Mostrar panel de Nodos para ganar ancho de pantalla">${nodesCollapsed ? '◧ Mostrar Nodos' : '◧'}</button>
                  <span class="badge mono" style="font-size:12px;color:var(--accent-primary);">${esc(activeNode.code)}</span>
                  <h2 style="margin:0;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(activeNode.name)}</h2>
                </div>
                <div class="row">
                  ${activeNode.diagramSvg ? `<button type="button" class="btn btn-sm" id="hz-view-pid" title="Ver diagrama P&ID y límites físicos del nodo">📐 Ver P&amp;ID</button>` : ''}
                  <button type="button" class="btn btn-sm ${coverage.missing.length > 0 ? '' : 'btn-primary'}" id="hz-coverage-btn" style="${coverage.missing.length > 0 ? 'border-color:var(--risk-med-solid);background:var(--risk-med-bg);color:var(--risk-med-fg);font-weight:600;' : ''}" title="Ver qué desvíos estándar IEC 61882 faltan correr en este nodo">
                    ${coverage.missing.length > 0 ? `⚠ Faltan ${coverage.missing.length} desvíos (${coverage.covered.length}/${coverage.total})` : `✓ Cobertura ${coverage.covered.length}/${coverage.total}`}
                  </button>
                  <button type="button" class="btn btn-sm ${compactMode ? 'btn-primary' : ''}" id="hz-toggle-compact" title="Alternar vista compacta para mayor densidad en pantalla">⇅ Compacto</button>
                  <button type="button" class="btn btn-sm" id="hz-help-btn">? Guía</button>
                  <select class="select" id="hz-node-status" style="width:auto;min-height:28px;padding:4px 8px;font-size:12px;">
                    <option value="pendiente" ${activeNode.status === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                    <option value="en_taller" ${activeNode.status === 'en_taller' ? 'selected' : ''}>En taller</option>
                    <option value="completado" ${activeNode.status === 'completado' ? 'selected' : ''}>Completado</option>
                  </select>
                  <button type="button" class="btn btn-sm" id="hz-edit-node">Editar</button>
                </div>
              </div>
              <div class="row-between" style="flex-wrap:wrap;gap:8px;font-size:12.5px;color:var(--text-secondary);">
                <div><strong>Intención:</strong> ${esc(activeNode.designIntent || '—')}${activeNode.nodeLimits ? ` <span class="muted">· <strong>Límites:</strong> ${esc(activeNode.nodeLimits)}</span>` : ''}</div>
                <div class="mono" style="font-size:11.5px;color:var(--text-muted);">${esc(activeNode.normalParams || '')} ${activeNode.pids ? `· P&ID: ${esc(activeNode.pids)}` : ''}</div>
              </div>
            </div>

            <div class="worksheet-toolbar">
              <div class="row" style="flex-wrap:wrap;">
                <select class="select" id="hz-quick-guide" style="width:auto;padding:5px 8px;font-size:12.5px;">
                  ${Pesimist.Libraries.hazopGuidewords.map((g) => `<option value="${esc(g)}" ${g === quickGuide ? 'selected' : ''}>${esc(g)}</option>`).join('')}
                </select>
                <select class="select" id="hz-quick-param" style="width:auto;padding:5px 8px;font-size:12.5px;">
                  ${Pesimist.Libraries.hazopParameters.map((p) => `<option value="${esc(p)}" ${p === quickParam ? 'selected' : ''}>${esc(p)}</option>`).join('')}
                </select>
                <button type="button" class="btn btn-sm btn-primary" id="hz-add-scenario">+ Agregar Escenario</button>
                <button type="button" class="btn btn-sm" id="hz-add-nc" title="Registrar este desvío como evaluado sin consecuencias creíbles (auditoría IEC 61882)">✓ Sin consecuencias</button>
              </div>
              <div class="row">
                <input type="search" id="hz-search" class="input" style="width:170px;padding:5px 9px;font-size:12.5px;" placeholder="Filtrar texto / Tag..." value="${esc(searchQuery)}" />
                <select class="select" id="hz-param-filter" style="width:auto;padding:5px 8px;font-size:12.5px;" title="Filtrar por Parámetro">
                  <option value="all" ${paramFilter === 'all' ? 'selected' : ''}>Parámetro: Todos</option>
                  ${Pesimist.Libraries.hazopParameters.map((p) => `<option value="${esc(p)}" ${paramFilter === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
                </select>
                <select class="select" id="hz-filter" style="width:auto;padding:5px 8px;font-size:12.5px;">
                  <option value="all" ${riskFilter === 'all' ? 'selected' : ''}>Todos (${nodeScenarios.length})</option>
                  <option value="hide_nc" ${riskFilter === 'hide_nc' ? 'selected' : ''}>Ocultar "Sin consecuencias"</option>
                  <option value="high_ext" ${riskFilter === 'high_ext' ? 'selected' : ''}>Residual Alto / Extremo</option>
                  <option value="lopa" ${riskFilter === 'lopa' ? 'selected' : ''}>Marcados para LOPA</option>
                </select>
                <button type="button" class="btn btn-sm" id="hz-cols-btn" title="Mostrar/Ocultar columnas para lectura amplia">⚙ Columnas</button>
              </div>
            </div>

            <div class="worksheet-table-wrap">
              ${filteredScenarios.length ? `
                <table class="data-table" id="hz-table">
                  <thead>
                    <tr>
                      <th style="width:52px;">#</th>
                      ${visibleCols.deviation ? `<th data-col-key="deviation" style="${colStyle('deviation', 150)}">Desviación<div class="col-resizer"></div></th>` : ''}
                      ${visibleCols.cause ? `<th data-col-key="cause" style="${colStyle('cause', 220)}">Causa Raíz e Instrumento<div class="col-resizer"></div></th>` : ''}
                      ${visibleCols.consequence ? `<th data-col-key="consequence" style="${colStyle('consequence', 210)}">Consecuencia<div class="col-resizer"></div></th>` : ''}
                      ${visibleCols.inherent ? `<th data-col-key="inherent" style="${colStyle('inherent', 105)}">R. Inherente<div class="col-resizer"></div></th>` : ''}
                      ${visibleCols.safeguards ? `<th data-col-key="safeguards" style="${colStyle('safeguards', 230)}">Salvaguardas / IPL<div class="col-resizer"></div></th>` : ''}
                      ${visibleCols.residual ? `<th data-col-key="residual" style="${colStyle('residual', 105)}">R. Residual<div class="col-resizer"></div></th>` : ''}
                      ${visibleCols.lopa ? `<th data-col-key="lopa" style="width:76px;text-align:center;">LOPA</th>` : ''}
                      ${visibleCols.recommendations ? `<th data-col-key="recommendations" style="${colStyle('recommendations', 195)}">Recomendaciones<div class="col-resizer"></div></th>` : ''}
                    </tr>
                  </thead>
                  <tbody>
                    ${filteredScenarios.map((sc, idx) => {
                      if (sc.noConsequence) {
                        return `
                          <tr class="row-no-consequence" data-sc-row="${sc.id}">
                            <td class="mono" style="text-align:center;font-weight:700;">${idx + 1}</td>
                            <td colspan="${Math.max(1, activeColCount - 2)}">
                              <strong style="margin-right:8px;">${esc(sc.deviation)}</strong>
                              <span class="badge" style="background:var(--risk-low-bg);color:var(--risk-low-fg);border-color:transparent;margin-right:8px;">✓ Evaluado — Sin consecuencias</span>
                              <span class="muted">${esc(sc.cause || 'Sin causa creíble / sin impacto en este nodo.')}</span>
                            </td>
                            <td style="text-align:right;white-space:nowrap;">
                              <button type="button" class="btn btn-sm" data-expand-nc="${sc.id}" title="Convertir en escenario completo">Editar completo</button>
                              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--status-danger);" data-del-sc="${sc.id}" title="Eliminar">✕</button>
                            </td>
                          </tr>
                        `;
                      }
                      const inh = Pesimist.RiskEngine.evaluateRisk(sc.inherentRisk, matrix);
                      const res = Pesimist.RiskEngine.evaluateRisk(sc.residualRisk, matrix);
                      const sgs = Array.isArray(sc.safeguards) ? sc.safeguards : [];
                      const guardrails = Pesimist.RiskEngine.auditScenarioGuardrails(sc, matrix);
                      return `
                        <tr data-sc-row="${sc.id}">
                          <td class="mono" style="text-align:center;">
                            <div style="font-weight:700;margin-bottom:6px;">${idx + 1}</div>
                            <div style="display:flex;flex-direction:column;gap:3px;">
                              <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 4px;min-height:22px;" data-dup-sc="${sc.id}" title="Duplicar escenario">⧉</button>
                              <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 4px;min-height:22px;color:var(--status-danger);" data-del-sc="${sc.id}" title="Eliminar escenario">✕</button>
                            </div>
                          </td>
                          ${visibleCols.deviation ? `<td>
                            <input class="cell-input" style="font-weight:700;" data-sc-id="${sc.id}" data-sc-field="deviation" value="${esc(sc.deviation)}" />
                            <div class="muted" style="padding:2px 6px;font-size:11px;">${esc(sc.guideword)} · ${esc(sc.parameter)}</div>
                            ${guardrails.map((al) => `<div style="margin-top:4px;padding:3px 6px;border-radius:4px;font-size:10.5px;line-height:1.25;" class="risk-${al.level}">⚠ ${esc(al.msg)}</div>`).join('')}
                          </td>` : ''}
                          ${visibleCols.cause ? `<td>
                            <textarea class="cell-textarea" data-sc-id="${sc.id}" data-sc-field="cause" placeholder="Describe la causa iniciadora...">${esc(sc.cause)}</textarea>
                            <div style="margin-top:4px;padding:4px 6px;background:var(--bg-surface-alt);border-radius:var(--radius-sm);border:1px solid var(--border-subtle);">
                              <input class="cell-input mono" style="font-size:11px;padding:2px 4px;font-weight:600;" data-sc-id="${sc.id}" data-sc-field="causeInstrumentTag" value="${esc(sc.causeInstrumentTag || '')}" placeholder="Tag(s) inst. causa (ej. PT-101, PIC-101)" title="Separa varios tags con coma para detectar causa común" />
                              <input class="cell-input" style="font-size:11px;padding:2px 4px;color:var(--text-secondary);" data-sc-id="${sc.id}" data-sc-field="causeInstrumentDetail" value="${esc(sc.causeInstrumentDetail || '')}" placeholder="Detalle modo de falla (ej. transmisor deriva baja 4 mA, posición FO)..." />
                            </div>
                          </td>` : ''}
                          ${visibleCols.consequence ? `<td>
                            <textarea class="cell-textarea" data-sc-id="${sc.id}" data-sc-field="consequence" placeholder="Consecuencia sin salvaguardas...">${esc(sc.consequence)}</textarea>
                            ${sc.linkedConsequenceRef ? `<div class="badge" style="margin-top:3px;font-size:10px;background:var(--accent-primary-soft);color:var(--accent-primary);border-color:transparent;">🔗 Vinculado: ${esc(sc.linkedConsequenceRef.slice(0, 42))}</div>` : ''}
                          </td>` : ''}
                          ${visibleCols.inherent ? `<td style="text-align:center;">
                            <button type="button" class="risk-pill risk-${inh.level}" data-pick-risk="${sc.id}" data-risk-kind="inherentRisk" title="Clic para evaluar Riesgo Inherente">
                              ${esc(inh.assigned ? inh.badgeText : 'Evaluar')}
                            </button>
                            ${inh.assigned ? `<div class="muted" style="margin-top:4px;font-size:10.5px;">Rec: ${esc(inh.receptor)}</div>` : ''}
                          </td>` : ''}
                          ${visibleCols.safeguards ? `<td>
                            <div class="chip-list">
                              ${sgs.map((g) => `
                                <div class="chip ${g.isIpl ? 'is-ipl' : ''}" style="${g.sharedInstrument ? 'border-color:var(--risk-ext-solid);background:var(--risk-ext-bg);' : ''}">
                                  <span>
                                    ${g.isIpl ? `<span class="chip-ipl-tag">IPL</span>` : ''}
                                    ${g.instrumentTag ? `<span class="badge mono" style="font-size:9.5px;padding:1px 4px;margin-right:3px;">${esc(g.instrumentTag)}</span>` : ''}
                                    ${g.sharedInstrument ? `<strong style="color:var(--risk-ext-fg);">[MISMO INST.] </strong>` : ''}
                                    ${esc(g.text)}
                                  </span>
                                  <button type="button" class="chip-remove" data-del-sg="${g.id}" data-sg-sc="${sc.id}" title="Quitar salvaguarda">×</button>
                                </div>
                              `).join('')}
                              <div class="row" style="gap:4px;margin-top:2px;">
                                <button type="button" class="btn btn-sm" style="border-style:dashed;flex:1;" data-add-sg="${sc.id}">+ Salvaguarda / IPL</button>
                                <button type="button" class="btn btn-sm" style="padding:4px 7px;" data-link-sg="${sc.id}" title="Relacionar consecuencia equivalente y copiar salvaguardas de otro Nodo o What-If">🔗 Nodo</button>
                              </div>
                            </div>
                          </td>` : ''}
                          ${visibleCols.residual ? `<td style="text-align:center;">
                            <button type="button" class="risk-pill risk-${res.level}" data-pick-risk="${sc.id}" data-risk-kind="residualRisk" title="Clic para evaluar Riesgo Residual">
                              ${esc(res.assigned ? res.badgeText : 'Evaluar')}
                            </button>
                            ${res.assigned ? `<div class="muted" style="margin-top:4px;font-size:10.5px;">Rec: ${esc(res.receptor)}</div>` : ''}
                          </td>` : ''}
                          ${visibleCols.lopa ? `<td style="text-align:center;">
                            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
                              <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;font-size:11px;">
                                <input type="checkbox" data-sc-lopa="${sc.id}" ${sc.requireLopa ? 'checked' : ''} />
                                <span>LOPA</span>
                              </label>
                              <button type="button" class="btn btn-sm ${state.modules.lopa.studies.some((l) => l.sourceType === 'HAZOP' && l.sourceId === sc.id) ? 'btn-primary' : ''}" data-hz-to-lopa="${sc.id}" title="Promover / Abrir estudio LOPA">
                                ${(() => { const lk = state.modules.lopa.studies.find((l) => l.sourceType === 'HAZOP' && l.sourceId === sc.id); return lk ? esc(lk.code) : '→ LOPA'; })()}
                              </button>
                            </div>
                          </td>` : ''}
                          ${visibleCols.recommendations ? `<td>
                            <textarea class="cell-textarea" data-sc-id="${sc.id}" data-sc-field="recommendations" placeholder="Acciones o recomendaciones...">${esc(sc.recommendations)}</textarea>
                          </td>` : ''}
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              ` : `
                <div class="empty-state">
                  <h3>Sin escenarios en esta vista</h3>
                  <p>Selecciona una Palabra Guía + Parámetro arriba y haz clic en <strong>+ Agregar Escenario</strong>.</p>
                </div>
              `}
            </div>
          ` : `
            <div class="empty-state" style="margin:40px;">
              <h3>Selecciona o crea un Nodo HAZOP</h3>
              <p>Los nodos estructuran tu estudio por sección de proceso, intención de diseño y P&amp;IDs.</p>
            </div>
          `}
        </section>
      </div>
    `;

    // Bind Node Pane actions
    const addGlobalBtn = container.querySelector('#hz-add-global');
    if (addGlobalBtn) addGlobalBtn.addEventListener('click', createGlobalNodeTemplate);
    const addNodeBtn = container.querySelector('#hz-add-node');
    if (addNodeBtn) addNodeBtn.addEventListener('click', () => openNodeModal(null));
    const addNodeEmpty = container.querySelector('#hz-add-node-empty');
    if (addNodeEmpty) addNodeEmpty.addEventListener('click', () => openNodeModal(null));

    container.querySelectorAll('[data-select-node]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedNodeId = el.dataset.selectNode;
        render(container);
      });
    });

    if (!activeNode) return;

    const pidBtn = container.querySelector('#hz-view-pid');
    if (pidBtn) {
      pidBtn.addEventListener('click', () => {
        Pesimist.UI.openModal({
          title: `📐 Esquema P&ID y Límites — ${activeNode.code}: ${activeNode.name}`,
          large: true,
          bodyHtml: `
            <div style="text-align:center;">${activeNode.diagramSvg}</div>
            <div style="background:var(--bg-surface-alt);padding:10px 14px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:12.5px;">
              <div><strong>Límites del Nodo:</strong> ${esc(activeNode.nodeLimits || '—')}</div>
              <div style="margin-top:4px;"><strong>Intención de Diseño:</strong> ${esc(activeNode.designIntent || '—')}</div>
              <div class="mono muted" style="margin-top:4px;">${esc(activeNode.normalParams || '')}</div>
            </div>
          `,
          footerHtml: `<button type="button" class="btn btn-primary" id="pid-ok">Cerrar</button>`,
          onMount(backdrop, close) {
            backdrop.querySelector('#pid-ok').addEventListener('click', close);
          }
        });
      });
    }
    container.querySelector('#hz-toggle-nodes').addEventListener('click', () => { nodesCollapsed = !nodesCollapsed; render(container); });
    container.querySelector('#hz-toggle-compact').addEventListener('click', () => { compactMode = !compactMode; render(container); });
    container.querySelector('#hz-coverage-btn').addEventListener('click', () => openCoverageModal(activeNode, nodeScenarios));
    container.querySelector('#hz-help-btn').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('hazop'));
    container.querySelector('#hz-edit-node').addEventListener('click', () => openNodeModal(activeNode));
    container.querySelector('#hz-node-status').addEventListener('change', (e) => {
      Pesimist.Store.mutate((s) => {
        const nd = s.modules.hazop.nodes.find((n) => n.id === activeNode.id);
        if (nd) nd.status = e.target.value;
      });
    });

    // Quick deviation controls
    const gSel = container.querySelector('#hz-quick-guide');
    const pSel = container.querySelector('#hz-quick-param');
    gSel.addEventListener('change', () => { quickGuide = gSel.value; });
    pSel.addEventListener('change', () => { quickParam = pSel.value; });

    container.querySelector('#hz-add-scenario').addEventListener('click', () => addScenarioForNode(activeNode.id, quickGuide, quickParam, false));
    container.querySelector('#hz-add-nc').addEventListener('click', () => {
      addScenarioForNode(activeNode.id, quickGuide, quickParam, true);
      Pesimist.UI.toast(`Desvío "${quickGuide} ${quickParam}" registrado como Sin consecuencias.`);
    });

    container.querySelectorAll('[data-expand-nc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.hazop.scenarios.find((x) => x.id === btn.dataset.expandNc);
          if (sc) { sc.noConsequence = false; sc.cause = ''; sc.consequence = ''; }
        });
      });
    });

    // Search & filter
    const searchInp = container.querySelector('#hz-search');
    searchInp.addEventListener('input', () => {
      searchQuery = searchInp.value;
      const pos = searchInp.selectionStart;
      render(container);
      const nextInp = container.querySelector('#hz-search');
      if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(pos, pos); }
    });
    container.querySelector('#hz-param-filter').addEventListener('change', (e) => {
      paramFilter = e.target.value;
      render(container);
    });
    container.querySelector('#hz-filter').addEventListener('change', (e) => {
      riskFilter = e.target.value;
      render(container);
    });
    container.querySelector('#hz-cols-btn').addEventListener('click', () => openColumnsModal(container));
    bindColumnResizers(container.querySelector('#hz-table'));

    // Inline scenario text edits (re-render when guardrail-relevant fields change!)
    container.querySelectorAll('[data-sc-id]').forEach((el) => {
      el.addEventListener('change', () => {
        const scId = el.dataset.scId;
        const field = el.dataset.scField;
        const affectsGuardrails = (field === 'causeInstrumentTag' || field === 'recommendations');
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.hazop.scenarios.find((x) => x.id === scId);
          if (sc) sc[field] = field === 'causeInstrumentTag' ? el.value.trim().toUpperCase() : el.value;
        }, { recordHistory: true, reason: affectsGuardrails ? 'update' : 'silent_cell' });
      });
    });

    // Duplicate & Delete scenario
    container.querySelectorAll('[data-dup-sc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scId = btn.dataset.dupSc;
        Pesimist.Store.mutate((s) => {
          const idx = s.modules.hazop.scenarios.findIndex((x) => x.id === scId);
          if (idx >= 0) {
            const clone = JSON.parse(JSON.stringify(s.modules.hazop.scenarios[idx]));
            clone.id = Pesimist.Schema.uid('sc');
            s.modules.hazop.scenarios.splice(idx + 1, 0, clone);
          }
        });
        Pesimist.UI.toast('Escenario duplicado.');
      });
    });

    container.querySelectorAll('[data-del-sc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('¿Eliminar este escenario HAZOP?')) {
          const scId = btn.dataset.delSc;
          Pesimist.Store.mutate((s) => {
            s.modules.hazop.scenarios = s.modules.hazop.scenarios.filter((x) => x.id !== scId);
          });
        }
      });
    });

    // Risk Picker triggers
    container.querySelectorAll('[data-pick-risk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scId = btn.dataset.pickRisk;
        const kind = btn.dataset.riskKind;
        const sc = state.modules.hazop.scenarios.find((x) => x.id === scId);
        if (!sc) return;
        Pesimist.UI.openRiskPickerModal({
          title: kind === 'inherentRisk' ? `Riesgo Inherente — ${sc.deviation}` : `Riesgo Residual — ${sc.deviation}`,
          currentRisk: sc[kind],
          matrix,
          onSave(nextRisk) {
            Pesimist.Store.mutate((s) => {
              const target = s.modules.hazop.scenarios.find((x) => x.id === scId);
              if (target) target[kind] = nextRisk;
            });
          }
        });
      });
    });

    // Safeguards Add / Link from Other Node / Remove
    container.querySelectorAll('[data-add-sg]').forEach((btn) => {
      btn.addEventListener('click', () => openAddSafeguardModal(btn.dataset.addSg));
    });
    container.querySelectorAll('[data-link-sg]').forEach((btn) => {
      btn.addEventListener('click', () => openLinkOtherNodeModal(btn.dataset.linkSg));
    });
    container.querySelectorAll('[data-del-sg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sgId = btn.dataset.delSg;
        const scId = btn.dataset.sgSc;
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.hazop.scenarios.find((x) => x.id === scId);
          if (sc && Array.isArray(sc.safeguards)) {
            sc.safeguards = sc.safeguards.filter((g) => g.id !== sgId);
          }
        });
      });
    });

    // LOPA flag toggle & Promote to LOPA
    container.querySelectorAll('[data-sc-lopa]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const scId = chk.dataset.scLopa;
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.hazop.scenarios.find((x) => x.id === scId);
          if (sc) sc.requireLopa = chk.checked;
        });
      });
    });
    container.querySelectorAll('[data-hz-to-lopa]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Pesimist.Modules.Lopa && Pesimist.Modules.Lopa.promoteScenario) {
          Pesimist.Modules.Lopa.promoteScenario('HAZOP', btn.dataset.hzToLopa);
        }
      });
    });
  }

  function createGlobalNodeTemplate() {
    const state = Pesimist.Store.getState();
    const existing = state.modules.hazop.nodes.find((n) => n.code === 'N-00');
    if (existing) {
      selectedNodeId = existing.id;
      Pesimist.UI.toast('El Nodo Global N-00 ya existe en este proyecto.');
      Pesimist.App.navigate('hazop');
      return;
    }
    const gId = Pesimist.Schema.uid('node');
    Pesimist.Store.mutate((s) => {
      s.modules.hazop.nodes.unshift({
        id: gId,
        code: 'N-00',
        name: 'Nodo Global (Plant-Wide: Servicios Aux., Antorcha, Siting y Externos)',
        designIntent: 'Evaluar fallas de causa común de planta completa sobre Plot Plan y Matriz Causa-Efecto (evitando repetir en cada nodo individual).',
        normalParams: 'Planta completa · Servicios Auxiliares + Facility Siting (API 752/753)',
        pids: 'PLOT-PLAN / C&E',
        status: 'en_taller'
      });
      const templates = [
        { p: 'Servicio Auxiliar', g: 'NO / NINGUNO', dev: 'PÉRDIDA TOTAL DE ENERGÍA ELÉCTRICA (Plant-Wide)', cause: 'Corte general de alimentación eléctrica en planta.', cons: 'Detención simultánea de bombas y aeroenfriadores; múltiple descarga a colector de antorcha y posible sobrepresión.' },
        { p: 'Servicio Auxiliar', g: 'NO / NINGUNO', dev: 'PÉRDIDA DE AIRE DE INSTRUMENTOS (Plant-Wide)', cause: 'Falla de compresor de aire de instrumentos sin respaldo.', cons: 'Todas las válvulas neumáticas pasan a posición de falla (FO/FC); riesgo de desbalance o sobrepresión si alguna falla en posición insegura.' },
        { p: 'Presión', g: 'MÁS', dev: 'SOBRECARGA DE COLECTOR DE ANTORCHA (Flare Header)', cause: 'Alivio simultáneo de múltiples PSVs o blowdown masivo por fuego/falla eléctrica.', cons: 'Contrapresión excesiva (>10% PSV convencional / >30-50% fuelle) impidiendo apertura correcta de PSVs.' },
        { p: 'Contención / Integridad', g: 'OTRO QUE', dev: 'FACILITY SITING — Exposición de Edificios / Trailers (API 752/753)', cause: 'Fuga mayor inflamable (VCE) o nube tóxica (H₂S) alcanzando sala de control, talleres o trailers temporales.', cons: 'Colapso estructural de edificios no resistentes a explosión o intoxicación de personal ocupado (S5).' },
        { p: 'Temperatura', g: 'MÁS', dev: 'EVENTOS EXTERNOS — Fuego en Unidad Vecina / Efecto Dominó (API 521)', cause: 'Incendio de charco (pool fire) o jet fire adyacente, tormenta eléctrica o impacto vehicular en pipe rack.', cons: 'Calentamiento de recipientes a presión por encima de temperatura de falla de pared caliente (BLEVE / ruptura).' }
      ];
      templates.forEach((t) => {
        s.modules.hazop.scenarios.push({
          id: Pesimist.Schema.uid('sc'),
          nodeId: gId,
          parameter: t.p,
          guideword: t.g,
          deviation: t.dev,
          cause: t.cause,
          causeInstrumentTag: '',
          causeInstrumentDetail: '',
          consequence: t.cons,
          inherentRisk: { P: 4, A: 3, E: 4, R: 4, F: 'C' },
          safeguards: [],
          residualRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
          requireLopa: false,
          recommendations: '',
          notes: 'Escenario Plant-Wide (Nodo Global N-00).'
        });
      });
    });
    selectedNodeId = gId;
    Pesimist.UI.toast('Nodo Global N-00 creado con 5 escenarios Plant-Wide (Servicios Aux., Antorcha, Siting).');
  }
  function focusNode(nodeId) {
    selectedNodeId = nodeId;
  }

  Pesimist.Modules.Hazop = { render, focusNode, computeNodeCoverage };
})(window);
