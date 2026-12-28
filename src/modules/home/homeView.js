/* ==========================================================================
   Pesimist — Home / Start View: Node Best Practices & Node-by-Node Auditor
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  /**
   * Audits a single HAZOP node against 6 IEC 61882 / Crawley & Tyler / CCPS criteria
   */
  function auditNodeQuality(node, nodeScenarios, matrix) {
    const checks = [];
    const nameOk = (node.name || '').trim().length >= 8;
    checks.push({ ok: nameOk, label: 'Nombre y alcance claros', hint: 'Nombra equipo/línea con límites claros (ej. "Succión P-101A/B desde V-101").' });

    const intentOk = (node.designIntent || '').trim().length >= 25;
    checks.push({ ok: intentOk, label: 'Intención de diseño definida', hint: 'Describe función, fluido y objetivo de proceso (≥ 25 caracteres).' });

    const paramsOk = (node.normalParams || '').trim().length >= 8;
    checks.push({ ok: paramsOk, label: 'Parámetros normales / MAWP', hint: 'Incluye P, T, F, L y MAWP para detectar Spec Breaks (ej. 900#→150#).' });

    const pidOk = (node.pids || '').trim().length >= 3;
    checks.push({ ok: pidOk, label: 'P&ID(s) vinculados', hint: 'Indica código de plano P&ID con revisión vigente.' });

    const scCount = nodeScenarios.length;
    const sizeOk = scCount >= 1 && scCount <= 25;
    const sizeHint = scCount === 0
      ? 'Nodo sin escenarios aún.'
      : scCount > 25
        ? `Posible "Súper-Nodo" (${scCount} escenarios): considera dividirlo en 2 nodos (CCPS).`
        : `${scCount} escenarios (tamaño saludable).`;
    checks.push({ ok: sizeOk, label: 'Tamaño de nodo adecuado', hint: sizeHint });

    let guardrailCount = 0;
    nodeScenarios.forEach((sc) => {
      if (!sc.noConsequence) {
        guardrailCount += Pesimist.RiskEngine.auditScenarioGuardrails(sc, matrix).length;
      }
    });
    const cov = Pesimist.Modules.Hazop && Pesimist.Modules.Hazop.computeNodeCoverage
      ? Pesimist.Modules.Hazop.computeNodeCoverage(nodeScenarios)
      : { covered: [], total: 12 };
    const qualityOk = guardrailCount === 0 && cov.covered.length >= 3;
    checks.push({
      ok: qualityOk,
      label: 'Sin alertas críticas / cobertura',
      hint: guardrailCount > 0
        ? `${guardrailCount} alerta(s) de guardrail activas (Causa Común / Severidad).`
        : `${cov.covered.length}/${cov.total} desvíos IEC 61882 corridos.`
    });

    const passed = checks.filter((c) => c.ok).length;
    const score = Math.round((passed / checks.length) * 100);
    let badge = { cls: 'risk-low', text: 'Bien definido' };
    if (score < 60) badge = { cls: 'risk-extreme', text: 'Incompleto' };
    else if (score < 95) badge = { cls: 'risk-medium', text: 'Mejorar' };

    return { checks, passed, total: checks.length, score, badge, scCount, cov, guardrailCount };
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const nodes = state.modules.hazop.nodes || [];
    const scenarios = state.modules.hazop.scenarios || [];
    const matrix = state.riskMatrix;
    const { esc } = Pesimist.UI;

    const audits = nodes.map((n) => {
      const list = scenarios.filter((s) => s.nodeId === n.id);
      return { node: n, audit: auditNodeQuality(n, list, matrix) };
    });
    const avgScore = audits.length
      ? Math.round(audits.reduce((acc, a) => acc + a.audit.score, 0) / audits.length)
      : 0;

    container.innerHTML = `
      <div class="page-header">
        <div class="row" style="gap:14px;">
          <svg viewBox="0 0 128 128" width="48" height="48" aria-hidden="true" style="flex-shrink:0;">
            <path d="M64 10 L108 26 V64 C108 93 88 111 64 120 C40 111 20 93 20 64 V26 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="5" stroke-linejoin="round"/>
            <rect x="59" y="18" width="10" height="8" rx="1.5" fill="#94a3b8"/>
            <path d="M55 18 H73 L70 13 H58 Z" fill="#cbd5e1"/>
            <circle cx="78" cy="14" r="3" fill="#f8fafc" opacity="0.85"/>
            <circle cx="64" cy="64" r="31" fill="#0b1118" stroke="#475569" stroke-width="3"/>
            <path d="M40 74 A26 26 0 0 1 56 39" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/>
            <path d="M59 38.5 A26 26 0 0 1 78 42" fill="none" stroke="#eab308" stroke-width="6" stroke-linecap="round"/>
            <path d="M81 45 A26 26 0 0 1 88 74" fill="none" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>
            <line x1="64" y1="68" x2="86" y2="59" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
            <circle cx="64" cy="68" r="5" fill="#f8fafc" stroke="#0284c7" stroke-width="2"/>
            <path d="M50 82 Q64 78 78 83" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
          <div>
            <h1>Inicio — Buenas Prácticas y Auditoría de Nodos HAZOP</h1>
            <p>Verifica nodo por nodo si tu partición en P&amp;IDs, intención de diseño y cobertura cumplen IEC 61882 / CCPS / Crawley &amp; Tyler.</p>
          </div>
        </div>
        <div class="row" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="hm-go-hazop">⚡ Ir al Taller HAZOP</button>
          <button type="button" class="btn" id="hm-load-full">📦 Cargar 15 Nodos con Diagramas</button>
          <button type="button" class="btn" id="hm-go-dash">◔ Dashboard &amp; Reportes</button>
          <button type="button" class="btn" id="hm-go-bib">📚 Casos de Bibliografía</button>
        </div>
      </div>

      <!-- Node-by-Node Live Quality Audit -->
      <div class="card">
        <div class="card-header">
          <div class="row">
            <h2>Diagnóstico Automático Nodo por Nodo (${nodes.length} nodos)</h2>
            <span class="badge mono" style="color:var(--accent-primary);">Calidad Promedio: ${avgScore}%</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="hm-new-hazop">Gestionar Nodos en HAZOP →</button>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          ${audits.length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:75px;">Nodo</th>
                  <th style="min-width:200px;">Nombre y P&amp;ID</th>
                  <th style="width:125px;text-align:center;">Calidad</th>
                  <th>Checklist de Validación del Nodo (6 Criterios CCPS / IEC 61882)</th>
                  <th style="width:125px;text-align:right;">Acción</th>
                </tr>
              </thead>
              <tbody>
                ${audits.map(({ node, audit }) => `
                  <tr>
                    <td class="mono" style="font-weight:700;color:var(--accent-primary);">${esc(node.code)}</td>
                    <td>
                      <strong>${esc(node.name)}</strong>
                      <div class="muted mono" style="margin-top:2px;">${esc(node.pids || '⚠ Sin P&ID')}</div>
                    </td>
                    <td style="text-align:center;">
                      <span class="risk-pill ${audit.badge.cls}" style="cursor:default;min-width:96px;">${audit.score}% · ${esc(audit.badge.text)}</span>
                      <div class="progress-track" style="margin-top:6px;"><div class="progress-fill ${audit.score >= 95 ? 'done' : ''}" style="width:${audit.score}%;"></div></div>
                    </td>
                    <td>
                      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px;font-size:12px;">
                        ${audit.checks.map((ck) => `
                          <div title="${esc(ck.hint)}" style="color:${ck.ok ? 'var(--text-secondary)' : 'var(--status-danger)'};">
                            <strong>${ck.ok ? '✓' : '✕'}</strong> ${esc(ck.label)}
                            ${!ck.ok ? `<div class="muted" style="font-size:10.5px;padding-left:14px;">${esc(ck.hint)}</div>` : ''}
                          </div>
                        `).join('')}
                      </div>
                    </td>
                    <td style="text-align:right;">
                      <button type="button" class="btn btn-sm btn-primary" data-open-node="${node.id}">Abrir Nodo →</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:26px;text-align:center;" class="muted">No hay nodos creados todavía. Ve a <strong>HAZOP</strong> y crea tu primer nodo o el <strong>Nodo Global N-00</strong>.</div>`}
        </div>
      </div>

      <!-- Best Practices Base Guide for Node Definition -->
      <div class="grid-2">
        <div class="card" style="margin:0;">
          <div class="card-header"><h3>Los 5 Principios de un Nodo Bien Definido (IEC 61882 / Crawley &amp; Tyler)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:8px;font-size:13px;">
            <div><strong>1. Límites Físicos Inequívocos en P&amp;ID:</strong> Marca el inicio y fin del nodo sobre el P&amp;ID vigente (ej. desde brida de salida de V-101 hasta brida de entrada de E-101), siempre cortando en cambios de clase de presión (<em>Spec Breaks</em>).</div>
            <div><strong>2. Intención de Diseño Medible:</strong> Explica qué debe lograr el nodo (separar, bombear, enfriar, reaccionar) con caudales, fase y condiciones normales. Sin intención clara no existen desvíos claros.</div>
            <div><strong>3. Parámetros y MAWP Visibles:</strong> Documenta $P_{op}, T_{op}, F, L$ y la <strong>MAWP</strong> del equipo receptor para aplicar al instante el criterio de sobrepresión (≤10% MAWP vs &gt;150% Spec Break).</div>
            <div><strong>4. Evitar "Súper-Nodos" y Micro-Nodos:</strong> Un nodo ideal se analiza en <strong>2 a 4 horas</strong> (típicamente 5–20 escenarios). Si supera 25 escenarios o mezcla dos presiones de diseño distintas, divídelo.</div>
            <div><strong>5. Cobertura Auditada (Sin Omisiones):</strong> Cada desvío estándar IEC 61882 debe quedar analizado o registrado explícitamente como <strong>"✓ Sin consecuencias"</strong>.</div>
          </div>
        </div>

        <div class="card" style="margin:0;">
          <div class="card-header"><h3>Guía Rápida: Cómo Dividir Equipos Típicos en Nodos</h3></div>
          <div class="card-body" style="padding:0;">
            <table class="data-table" style="border:none;border-radius:0;">
              <thead><tr><th>Equipo / Sistema</th><th>Partición Recomendada en Nodos</th></tr></thead>
              <tbody>
                <tr><td><strong>Separador / Recipiente</strong></td><td>1 Nodo: línea de entrada + recipiente + lazos de nivel/presión hasta válvulas de control de salida.</td></tr>
                <tr><td><strong>Bombas (A/B)</strong></td><td>1 Nodo: succión + bombas A/B + línea de mínimo flujo + descarga hasta primer recipiente/intercambiador.</td></tr>
                <tr><td><strong>Intercambiador Casco/Tubos</strong></td><td><strong>2 Nodos separados</strong> (lado proceso y lado servicio) para evaluar rotura de tubo (API 521) en ambos sentidos.</td></tr>
                <tr><td><strong>Columna Destilación</strong></td><td>2 a 3 Nodos: (1) Alimentación + Cuerpo/Reboiler, (2) Tope + Condensador + Acumulador/Reflujo.</td></tr>
                <tr><td><strong>Compresor de Gas</strong></td><td>1 Nodo por etapa (o scrubber succión + compresor + descarga/antisurge + enfriador).</td></tr>
                <tr><td><strong>Servicios / Siting / Antorcha</strong></td><td><strong>Nodo Global (<code>N-00</code>)</strong> único sobre Plot Plan y Matriz C&amp;E para no repetir fallas Plant-Wide en cada nodo.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#hm-go-hazop').addEventListener('click', () => Pesimist.App.navigate('hazop'));
    container.querySelector('#hm-load-full').addEventListener('click', () => {
      if (confirm('¿Cargar la Suite Maestra Completa con los 10 Nodos con Diagramas P&ID + LOPA + BowTie + C&E + SIF?')) {
        Pesimist.Store.replaceProject(Pesimist.Schema.createFullBibliographyProject(), 'full_bib');
        Pesimist.UI.toast('Suite Maestra Completa (10 Nodos con Diagramas P&ID) cargada.');
      }
    });
    container.querySelector('#hm-new-hazop').addEventListener('click', () => Pesimist.App.navigate('hazop'));
    container.querySelector('#hm-go-dash').addEventListener('click', () => Pesimist.App.navigate('dashboard'));
    container.querySelector('#hm-go-bib').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('biblio'));

    container.querySelectorAll('[data-open-node]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Pesimist.Modules.Hazop && Pesimist.Modules.Hazop.focusNode) {
          Pesimist.Modules.Hazop.focusNode(btn.dataset.openNode);
        }
        Pesimist.App.navigate('hazop');
      });
    });
  }

  Pesimist.Modules.Home = { render, auditNodeQuality };
})(window);
