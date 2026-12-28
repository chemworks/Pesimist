/* ==========================================================================
   Pesimist — FMEA / FMECA Module (Rotating Equipment & Packages — RPN = S×O×D)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  function rpnBadge(rpn) {
    if (rpn >= 150) return { cls: 'risk-extreme', label: 'CRÍTICO' };
    if (rpn >= 80)  return { cls: 'risk-high',    label: 'ALTO' };
    if (rpn >= 40)  return { cls: 'risk-medium',  label: 'MEDIO' };
    return { cls: 'risk-low', label: 'BAJO' };
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const rows = (state.modules.fmea && state.modules.fmea.rows) || [];
    const { esc } = Pesimist.UI;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Análisis FMEA / FMECA (Equipos Rotativos y Packages)</h1>
          <p>Evaluación de Modos de Falla y Efectos (<strong>RPN = Severidad × Ocurrencia × Detección</strong>, escala 1–10) para compresores, bombas, turbinas y skids.</p>
        </div>
        <div class="row">
          <button type="button" class="btn" id="fm-manual">📘 Manual FMEA / RPN</button>
          <button type="button" class="btn btn-primary" id="fm-add">+ Agregar Modo de Falla</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Planilla FMEA (${rows.length} modos de falla)</h3>
          <div class="row" style="font-size:11px;">
            <span class="risk-pill risk-low" style="cursor:default;min-width:auto;">RPN &lt; 40</span>
            <span class="risk-pill risk-medium" style="cursor:default;min-width:auto;">40–79</span>
            <span class="risk-pill risk-high" style="cursor:default;min-width:auto;">80–149</span>
            <span class="risk-pill risk-extreme" style="cursor:default;min-width:auto;">≥ 150 Crítico</span>
          </div>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          ${rows.length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:105px;">Equipo</th>
                  <th style="width:140px;">Componente</th>
                  <th style="min-width:170px;">Modo de Falla</th>
                  <th style="min-width:190px;">Efecto en el Sistema</th>
                  <th style="width:58px;text-align:center;">S (1-10)</th>
                  <th style="width:58px;text-align:center;">O (1-10)</th>
                  <th style="width:58px;text-align:center;">D (1-10)</th>
                  <th style="width:92px;text-align:center;">RPN</th>
                  <th style="min-width:170px;">Controles Actuales</th>
                  <th style="min-width:170px;">Acción Recomendada</th>
                  <th style="width:38px;"></th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((r) => {
                  const rpn = (Number(r.sev) || 1) * (Number(r.occ) || 1) * (Number(r.det) || 1);
                  const b = rpnBadge(rpn);
                  return `
                    <tr>
                      <td><input class="cell-input mono" style="font-weight:700;" data-fm="${r.id}" data-f="equipment" value="${esc(r.equipment)}" /></td>
                      <td><input class="cell-input" data-fm="${r.id}" data-f="component" value="${esc(r.component)}" /></td>
                      <td><textarea class="cell-textarea" style="min-height:42px;" data-fm="${r.id}" data-f="failureMode">${esc(r.failureMode)}</textarea></td>
                      <td><textarea class="cell-textarea" style="min-height:42px;" data-fm="${r.id}" data-f="effect">${esc(r.effect)}</textarea></td>
                      <td><input type="number" min="1" max="10" class="cell-input mono" style="text-align:center;" data-fm="${r.id}" data-f="sev" value="${esc(r.sev)}" /></td>
                      <td><input type="number" min="1" max="10" class="cell-input mono" style="text-align:center;" data-fm="${r.id}" data-f="occ" value="${esc(r.occ)}" /></td>
                      <td><input type="number" min="1" max="10" class="cell-input mono" style="text-align:center;" data-fm="${r.id}" data-f="det" value="${esc(r.det)}" /></td>
                      <td style="text-align:center;"><span class="risk-pill ${b.cls}" style="cursor:default;min-width:74px;">${rpn} · ${b.label}</span></td>
                      <td><textarea class="cell-textarea" style="min-height:42px;" data-fm="${r.id}" data-f="controls">${esc(r.controls)}</textarea></td>
                      <td><textarea class="cell-textarea" style="min-height:42px;" data-fm="${r.id}" data-f="action">${esc(r.action)}</textarea></td>
                      <td><button type="button" class="btn btn-ghost btn-icon" data-del-fm="${r.id}">✕</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:26px;text-align:center;" class="muted">Sin modos de falla FMEA cargados.</div>`}
        </div>
      </div>
    `;

    container.querySelector('#fm-manual').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('fmea'));
    container.querySelector('#fm-add').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!s.modules.fmea) s.modules.fmea = { rows: [] };
        s.modules.fmea.rows.push({
          id: Pesimist.Schema.uid('fm'),
          equipment: 'P-101A/B',
          component: '',
          failureMode: '',
          effect: '',
          sev: 5,
          occ: 3,
          det: 4,
          controls: '',
          action: ''
        });
      });
    });

    container.querySelectorAll('[data-fm]').forEach((el) => {
      el.addEventListener('change', () => {
        const isNum = ['sev', 'occ', 'det'].includes(el.dataset.f);
        Pesimist.Store.mutate((s) => {
          const r = s.modules.fmea.rows.find((x) => x.id === el.dataset.fm);
          if (!r) return;
          r[el.dataset.f] = isNum ? Math.min(10, Math.max(1, Number(el.value) || 1)) : el.value;
        }, { reason: isNum ? 'update' : 'silent_cell' });
      });
    });

    container.querySelectorAll('[data-del-fm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.modules.fmea.rows = s.modules.fmea.rows.filter((x) => x.id !== btn.dataset.delFm); });
      });
    });
  }

  Pesimist.Modules.Fmea = { render };
})(window);
