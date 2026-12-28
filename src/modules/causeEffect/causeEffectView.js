/* ==========================================================================
   Pesimist — Interactive Cause & Effect (C&E) Matrix Module
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  const CYCLE = ['', 'X', 'D', 'L'];
  const CELL_META = {
    '':  { bg: 'transparent', fg: 'var(--text-muted)', title: 'Sin acción (clic para asignar X)' },
    'X': { bg: 'var(--risk-ext-bg)', fg: 'var(--risk-ext-fg)', title: 'X — Disparo inmediato (clic para D)' },
    'D': { bg: 'var(--risk-med-bg)', fg: 'var(--risk-med-fg)', title: 'D — Acción con retardo / Delay (clic para L)' },
    'L': { bg: 'var(--accent-primary-soft)', fg: 'var(--accent-primary)', title: 'L — Enclavado / Latch hasta reset manual (clic para limpiar)' }
  };

  function render(container) {
    const state = Pesimist.Store.getState();
    const ce = state.modules.causeEffect || { causes: [], effects: [], grid: {} };
    const causes = ce.causes || [];
    const effects = ce.effects || [];
    const grid = ce.grid || {};
    const { esc } = Pesimist.UI;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Matriz Causa–Efecto (C&amp;E) — Enclavamientos y ESD</h1>
          <p>Haz clic en cada intersección para rotar: <strong>X</strong> (Disparo inmediato) → <strong>D</strong> (Con retardo) → <strong>L</strong> (Enclavado / Latch).</p>
        </div>
        <div class="row" style="flex-wrap:wrap;">
          <button type="button" class="btn" id="ce-manual">📘 Manual Causa–Efecto</button>
          <button type="button" class="btn btn-primary" id="ce-add-c">+ Causa / Iniciador</button>
          <button type="button" class="btn" id="ce-add-e">+ Efecto / Elemento Final</button>
          <button type="button" class="btn" id="ce-export-csv">⬇ Exportar C&amp;E (.csv)</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Matriz C&amp;E (${causes.length} Causas × ${effects.length} Efectos)</h3>
          <div class="row" style="font-size:11.5px;">
            <span class="badge" style="background:var(--risk-ext-bg);color:var(--risk-ext-fg);border-color:transparent;">X = Disparo Inmediato</span>
            <span class="badge" style="background:var(--risk-med-bg);color:var(--risk-med-fg);border-color:transparent;">D = Con Retardo</span>
            <span class="badge" style="background:var(--accent-primary-soft);color:var(--accent-primary);border-color:transparent;">L = Latch / Reset Manual</span>
          </div>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          ${causes.length && effects.length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:110px;">Tag Causa</th>
                  <th style="min-width:210px;">Descripción / Setpoint</th>
                  <th style="width:95px;">Tipo</th>
                  ${effects.map((ef) => `
                    <th style="min-width:95px;text-align:center;">
                      <input class="cell-input mono" style="text-align:center;font-weight:700;font-size:11.5px;padding:2px;" data-ce-ef="${ef.id}" data-ce-f="tag" value="${esc(ef.tag)}" />
                      <input class="cell-input" style="text-align:center;font-size:10px;padding:1px;color:var(--text-muted);" data-ce-ef="${ef.id}" data-ce-f="desc" value="${esc(ef.desc)}" />
                      <button type="button" class="chip-remove" data-del-ef="${ef.id}" title="Eliminar columna">×</button>
                    </th>
                  `).join('')}
                  <th style="width:36px;"></th>
                </tr>
              </thead>
              <tbody>
                ${causes.map((ca) => `
                  <tr>
                    <td><input class="cell-input mono" style="font-weight:700;" data-ce-ca="${ca.id}" data-ce-f="tag" value="${esc(ca.tag)}" /></td>
                    <td><input class="cell-input" data-ce-ca="${ca.id}" data-ce-f="desc" value="${esc(ca.desc)}" /></td>
                    <td><input class="cell-input mono" style="font-size:11px;" data-ce-ca="${ca.id}" data-ce-f="type" value="${esc(ca.type)}" /></td>
                    ${effects.map((ef) => {
                      const key = `${ca.id}:${ef.id}`;
                      const val = grid[key] || '';
                      const st = CELL_META[val] || CELL_META[''];
                      return `
                        <td style="text-align:center;vertical-align:middle;cursor:pointer;background:${st.bg};color:${st.fg};font-family:var(--font-mono);font-weight:800;font-size:14px;user-select:none;"
                            data-ce-cell="${key}" title="${esc(st.title)}">
                          ${val || '·'}
                        </td>
                      `;
                    }).join('')}
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-ca="${ca.id}">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:26px;text-align:center;" class="muted">Agrega al menos una Causa y un Efecto para construir la Matriz C&amp;E.</div>`}
        </div>
      </div>
    `;

    container.querySelector('#ce-manual').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('ce'));
    container.querySelector('#ce-add-c').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!s.modules.causeEffect) s.modules.causeEffect = { causes: [], effects: [], grid: {} };
        s.modules.causeEffect.causes.push({ id: Pesimist.Schema.uid('ce_c'), tag: `I-${s.modules.causeEffect.causes.length + 1}`, desc: 'Nueva causa / enclavamiento', type: 'SIS' });
      });
    });

    container.querySelector('#ce-add-e').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!s.modules.causeEffect) s.modules.causeEffect = { causes: [], effects: [], grid: {} };
        s.modules.causeEffect.effects.push({ id: Pesimist.Schema.uid('ce_e'), tag: `XV-${s.modules.causeEffect.effects.length + 1}`, desc: 'Acción final' });
      });
    });

    container.querySelectorAll('[data-ce-cell]').forEach((td) => {
      td.addEventListener('click', () => {
        const key = td.dataset.ceCell;
        Pesimist.Store.mutate((s) => {
          if (!s.modules.causeEffect.grid) s.modules.causeEffect.grid = {};
          const cur = s.modules.causeEffect.grid[key] || '';
          const next = CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length];
          if (next) s.modules.causeEffect.grid[key] = next;
          else delete s.modules.causeEffect.grid[key];
        });
      });
    });

    container.querySelectorAll('[data-ce-ca]').forEach((inp) => {
      inp.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const c = s.modules.causeEffect.causes.find((x) => x.id === inp.dataset.ceCa);
          if (c) c[inp.dataset.ceF] = inp.value;
        }, { reason: 'silent_cell' });
      });
    });
    container.querySelectorAll('[data-ce-ef]').forEach((inp) => {
      inp.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const e = s.modules.causeEffect.effects.find((x) => x.id === inp.dataset.ceEf);
          if (e) e[inp.dataset.ceF] = inp.value;
        }, { reason: 'silent_cell' });
      });
    });
    container.querySelectorAll('[data-del-ca]').forEach((b) => {
      b.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.modules.causeEffect.causes = s.modules.causeEffect.causes.filter((x) => x.id !== b.dataset.delCa); });
      });
    });
    container.querySelectorAll('[data-del-ef]').forEach((b) => {
      b.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.modules.causeEffect.effects = s.modules.causeEffect.effects.filter((x) => x.id !== b.dataset.delEf); });
      });
    });

    container.querySelector('#ce-export-csv').addEventListener('click', () => {
      const q = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
      const header = ['Tag Causa', 'Descripción', 'Tipo', ...effects.map((e) => `${e.tag} (${e.desc})`)].map(q).join(',');
      const lines = causes.map((c) => [c.tag, c.desc, c.type, ...effects.map((e) => grid[`${c.id}:${e.id}`] || '')].map(q).join(','));
      const blob = new Blob(['\uFEFF' + [header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Matriz_Causa_Efecto_Pesimist.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      Pesimist.UI.toast('Matriz C&E exportada (.csv).');
    });
  }

  Pesimist.Modules.CauseEffect = { render };
})(window);
