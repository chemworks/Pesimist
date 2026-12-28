/* ==========================================================================
   Pesimist — API RP 754 Process Safety Indicators (Tier 1–4 + Pyramid SVG)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  function render(container) {
    const state = Pesimist.Store.getState();
    const mod = state.modules.api754 || { manHours: 200000, events: [] };
    const events = mod.events || [];
    const manHours = Math.max(1, Number(mod.manHours) || 200000);
    const { esc } = Pesimist.UI;

    const t1 = events.filter((e) => e.tier === 'Tier 1').length;
    const t2 = events.filter((e) => e.tier === 'Tier 2').length;
    const t3 = events.filter((e) => e.tier === 'Tier 3').length;
    const t1Rate = ((t1 * 200000) / manHours).toFixed(2);
    const t2Rate = ((t2 * 200000) / manHours).toFixed(2);

    // Tier 4 Leading Indicator connected live to Actions & MOC closure
    const actions = state.actions || [];
    const pctActions = actions.length ? Math.round((actions.filter((a) => a.status === 'Cerrada').length / actions.length) * 100) : 100;
    const mocs = (state.modules.moc && state.modules.moc.items) || [];
    const pctMocs = mocs.length ? Math.round((mocs.filter((m) => m.status === 'Implementado' || m.status === 'Cerrado').length / mocs.length) * 100) : 100;

    const pyramidSvg = `
      <svg viewBox="0 0 480 230" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:480px;">
        <polygon points="240,12 290,62 190,62" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
        <text x="240" y="47" text-anchor="middle" fill="#fff" font-size="13" font-family="monospace" font-weight="bold">T1: ${t1}</text>
        <text x="305" y="44" fill="var(--text-primary)" font-size="11" font-family="sans-serif" font-weight="bold">Tier 1 — LOPC Mayor (Rate: ${t1Rate})</text>

        <polygon points="186,68 294,68 340,116 140,116" fill="#f97316" stroke="#0f172a" stroke-width="2"/>
        <text x="240" y="98" text-anchor="middle" fill="#fff" font-size="13" font-family="monospace" font-weight="bold">T2: ${t2}</text>
        <text x="352" y="98" fill="var(--text-primary)" font-size="11" font-family="sans-serif" font-weight="bold">Tier 2 — LOPC Menor (Rate: ${t2Rate})</text>

        <polygon points="136,122 344,122 390,170 90,170" fill="#eab308" stroke="#0f172a" stroke-width="2"/>
        <text x="240" y="152" text-anchor="middle" fill="#0f172a" font-size="13" font-family="monospace" font-weight="bold">T3: ${t3} demandas SIS/PSV</text>

        <polygon points="86,176 394,176 440,222 40,222" fill="#0284c7" stroke="#0f172a" stroke-width="2"/>
        <text x="240" y="204" text-anchor="middle" fill="#fff" font-size="12" font-family="monospace" font-weight="bold">T4 Leading: Acciones ${pctActions}% · MOCs ${pctMocs}%</text>
      </svg>
    `;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Indicadores de Seguridad de Procesos — API RP 754 (Tier 1–4)</h1>
          <p>Seguimiento de eventos Lagging (Tier 1/2), demandas a barreras de seguridad (Tier 3) y disciplina operativa Leading (Tier 4).</p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-primary" id="kpi-add-ev">+ Registrar Evento Tier 1–3</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:18px;">
        <div class="card" style="margin:0;">
          <div class="card-header"><h3>Pirámide de Seguridad de Procesos (API RP 754)</h3></div>
          <div class="card-body" style="text-align:center;">${pyramidSvg}</div>
        </div>
        <div class="card" style="margin:0;">
          <div class="card-header"><h3>Parámetros y Tasas PSE (por 200,000 Horas-Hombre)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <div class="field">
              <label for="kpi-mh">Horas-Hombre Trabajadas en el Período</label>
              <input id="kpi-mh" class="input mono" value="${esc(manHours)}" />
            </div>
            <div class="grid-2">
              <div class="kpi-card">
                <span class="kpi-label">Tasa PSE Tier 1</span>
                <span class="kpi-value" style="color:${t1 > 0 ? 'var(--status-danger)' : 'var(--status-success)'};">${t1Rate}</span>
                <span class="kpi-sub">${t1} evento(s) LOPC mayor</span>
              </div>
              <div class="kpi-card">
                <span class="kpi-label">Tasa PSE Tier 2</span>
                <span class="kpi-value" style="color:${t2 > 0 ? 'var(--status-warning)' : 'var(--status-success)'};">${t2Rate}</span>
                <span class="kpi-sub">${t2} evento(s) LOPC menor</span>
              </div>
            </div>
            <div class="muted" style="font-size:12px;">
              <strong>Umbrales API RP 754:</strong> Tier 1 (≥500 kg inflamable / ≥USD 100k / LTI-Fatalidad) · Tier 2 (≥50 kg / USD 2.5k–100k / MTC) · Tier 3 (demandas SIS, apertura PSV, excursión SOL).
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Registro de Eventos API RP 754 (${events.length})</h3></div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          ${events.length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:115px;">Fecha</th>
                  <th style="width:100px;">Tier</th>
                  <th style="min-width:260px;">Descripción del Evento / Demanda a Barrera</th>
                  <th style="width:100px;">Fuga (kg)</th>
                  <th style="width:110px;">Daño (USD)</th>
                  <th style="width:130px;">Estado</th>
                  <th style="width:42px;"></th>
                </tr>
              </thead>
              <tbody>
                ${events.map((e) => `
                  <tr>
                    <td><input type="date" class="cell-input mono" data-ev-id="${e.id}" data-ev-f="date" value="${esc(e.date)}" /></td>
                    <td>
                      <select class="cell-select mono" data-ev-id="${e.id}" data-ev-f="tier">
                        <option value="Tier 1" ${e.tier === 'Tier 1' ? 'selected' : ''}>Tier 1</option>
                        <option value="Tier 2" ${e.tier === 'Tier 2' ? 'selected' : ''}>Tier 2</option>
                        <option value="Tier 3" ${e.tier === 'Tier 3' ? 'selected' : ''}>Tier 3</option>
                      </select>
                    </td>
                    <td><textarea class="cell-textarea" style="min-height:40px;" data-ev-id="${e.id}" data-ev-f="title">${esc(e.title)}</textarea></td>
                    <td><input class="cell-input mono" data-ev-id="${e.id}" data-ev-f="releaseKg" value="${esc(e.releaseKg)}" /></td>
                    <td><input class="cell-input mono" data-ev-id="${e.id}" data-ev-f="costUsd" value="${esc(e.costUsd)}" /></td>
                    <td>
                      <select class="cell-select" data-ev-id="${e.id}" data-ev-f="status">
                        <option value="En Investigación" ${e.status === 'En Investigación' ? 'selected' : ''}>En Investigación</option>
                        <option value="Investigado" ${e.status === 'Investigado' ? 'selected' : ''}>Investigado</option>
                        <option value="Cerrado" ${e.status === 'Cerrado' ? 'selected' : ''}>Cerrado</option>
                      </select>
                    </td>
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-ev="${e.id}">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:24px;text-align:center;" class="muted">Sin eventos registrados.</div>`}
        </div>
      </div>
    `;

    container.querySelector('#kpi-mh').addEventListener('change', (e) => {
      const v = Number(e.target.value);
      if (!isNaN(v) && v > 0) {
        Pesimist.Store.mutate((s) => {
          if (!s.modules.api754) s.modules.api754 = { manHours: 200000, events: [] };
          s.modules.api754.manHours = v;
        });
      }
    });

    container.querySelector('#kpi-add-ev').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!s.modules.api754) s.modules.api754 = { manHours: 200000, events: [] };
        s.modules.api754.events.unshift({
          id: Pesimist.Schema.uid('ev'),
          date: new Date().toISOString().slice(0, 10),
          tier: 'Tier 3',
          title: '',
          releaseKg: 0,
          costUsd: 0,
          status: 'En Investigación'
        });
      });
    });

    container.querySelectorAll('[data-ev-id]').forEach((el) => {
      el.addEventListener('change', () => {
        const isTier = el.dataset.evF === 'tier';
        Pesimist.Store.mutate((s) => {
          const item = s.modules.api754.events.find((x) => x.id === el.dataset.evId);
          if (item) item[el.dataset.evF] = el.value;
        }, { reason: isTier ? 'update' : 'silent_cell' });
      });
    });

    container.querySelectorAll('[data-del-ev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.modules.api754.events = s.modules.api754.events.filter((x) => x.id !== btn.dataset.delEv); });
      });
    });
  }

  Pesimist.Modules.Kpi754 = { render };
})(window);
