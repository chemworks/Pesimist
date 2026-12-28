/* ==========================================================================
   Pesimist — Configurable 5x5 Risk Matrix Editor View
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  function render(container) {
    const state = Pesimist.Store.getState();
    const matrix = state.riskMatrix;
    const { esc } = Pesimist.UI;

    // Count scenarios per cell (residual) to show live heat overlay
    const heat = {};
    state.modules.hazop.scenarios.forEach((sc) => {
      const ev = Pesimist.RiskEngine.evaluateRisk(sc.residualRisk, matrix);
      if (ev.assigned) {
        const k = `${ev.maxSeverity}-${ev.freqIndex}`;
        heat[k] = (heat[k] || 0) + 1;
      }
    });

    const matrixRows = [...matrix.severities].reverse().map((s) => {
      const sIdx = s.level - 1;
      return `
        <tr>
          <th style="text-align:left;min-width:150px;">
            <span class="mono">S${s.level}</span> · ${esc(s.label)}
            <div class="muted" style="font-weight:400;">f_obj: ${s.targetFreq.toExponential(0)} /año</div>
          </th>
          ${matrix.frequencies.map((f, fIdx) => {
            const lvl = matrix.grid[sIdx][fIdx];
            const lvlMeta = matrix.levels[lvl] || { label: lvl };
            const cnt = heat[`${s.level}-${fIdx}`] || 0;
            return `
              <td class="matrix-cell risk-${lvl}" data-sidx="${sIdx}" data-fidx="${fIdx}" title="Clic para rotar nivel (Bajo → Medio → Alto → Extremo)">
                <div>${s.level}${f.code} · ${esc(lvlMeta.short || lvl[0].toUpperCase())}</div>
                ${cnt > 0 ? `<div style="font-size:10px;font-weight:500;margin-top:2px;">${cnt} esc.</div>` : ''}
              </td>
            `;
          }).join('')}
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Matriz de Riesgo 5×5 Configurable</h1>
          <p>Haz clic en cualquier celda de la grilla para cambiar su nivel de riesgo. Los cambios recalibran HAZOP y LOPA al instante.</p>
        </div>
        <div class="row">
          <button type="button" class="btn" id="mx-export">Exportar Plantilla</button>
          <button type="button" class="btn" id="mx-import-btn">Importar Plantilla</button>
          <input type="file" id="mx-import-file" accept=".json" style="display:none;" />
          <button type="button" class="btn btn-danger" id="mx-reset">Restaurar Estándar</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="row" style="flex:1;">
            <label for="mx-name" style="font-weight:600;font-size:13px;">Nombre de la Matriz:</label>
            <input id="mx-name" class="input" style="max-width:420px;" value="${esc(matrix.name)}" />
          </div>
          <div class="row">
            <span class="risk-pill risk-low" style="cursor:default;min-width:auto;">BAJO</span>
            <span class="risk-pill risk-medium" style="cursor:default;min-width:auto;">MEDIO</span>
            <span class="risk-pill risk-high" style="cursor:default;min-width:auto;">ALTO</span>
            <span class="risk-pill risk-extreme" style="cursor:default;min-width:auto;">EXTREMO</span>
          </div>
        </div>
        <div class="card-body">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>Severidad \\ Frecuencia</th>
                ${matrix.frequencies.map((f) => `
                  <th>
                    <span class="mono">${esc(f.code)}</span> — ${esc(f.label)}
                    <div class="muted" style="font-weight:400;font-size:10.5px;">${esc(f.desc)}</div>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Criterios de Severidad por Receptor (P / A / E / R) y Frecuencia Objetivo LOPA</h3>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          <table class="data-table" style="border:none;border-radius:0;">
            <thead>
              <tr>
                <th style="width:60px;">Nivel</th>
                <th style="width:130px;">Etiqueta</th>
                <th style="width:110px;">f_obj (/año)</th>
                <th>Personas (P)</th>
                <th>Ambiente (A)</th>
                <th>Activos / Prod. (E)</th>
                <th>Reputación (R)</th>
              </tr>
            </thead>
            <tbody>
              ${matrix.severities.map((s, idx) => `
                <tr>
                  <td class="mono" style="font-weight:700;">S${s.level}</td>
                  <td><input class="cell-input" data-sev-idx="${idx}" data-sev-field="label" value="${esc(s.label)}" /></td>
                  <td><input class="cell-input mono" data-sev-idx="${idx}" data-sev-field="targetFreq" value="${esc(s.targetFreq)}" /></td>
                  <td><input class="cell-input" data-sev-idx="${idx}" data-sev-field="P" value="${esc(s.P)}" /></td>
                  <td><input class="cell-input" data-sev-idx="${idx}" data-sev-field="A" value="${esc(s.A)}" /></td>
                  <td><input class="cell-input" data-sev-idx="${idx}" data-sev-field="E" value="${esc(s.E)}" /></td>
                  <td><input class="cell-input" data-sev-idx="${idx}" data-sev-field="R" value="${esc(s.R)}" /></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Escala de Frecuencias / Probabilidades (A–E)</h3>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          <table class="data-table" style="border:none;border-radius:0;">
            <thead>
              <tr>
                <th style="width:80px;">Código</th>
                <th style="width:160px;">Etiqueta</th>
                <th>Descripción / Rango de Frecuencia</th>
              </tr>
            </thead>
            <tbody>
              ${matrix.frequencies.map((f, idx) => `
                <tr>
                  <td class="mono" style="font-weight:700;">${esc(f.code)}</td>
                  <td><input class="cell-input" data-frq-idx="${idx}" data-frq-field="label" value="${esc(f.label)}" /></td>
                  <td><input class="cell-input" data-frq-idx="${idx}" data-frq-field="desc" value="${esc(f.desc)}" /></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Bind matrix name
    container.querySelector('#mx-name').addEventListener('change', (e) => {
      Pesimist.Store.mutate((s) => { s.riskMatrix.name = e.target.value.trim(); });
    });

    // Click cell to cycle risk level
    container.querySelectorAll('.matrix-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        const sIdx = Number(cell.dataset.sidx);
        const fIdx = Number(cell.dataset.fidx);
        Pesimist.Store.mutate((s) => {
          s.riskMatrix.grid[sIdx][fIdx] = Pesimist.RiskEngine.cycleCellLevel(s.riskMatrix.grid[sIdx][fIdx]);
        });
      });
    });

    // Severity inputs
    container.querySelectorAll('[data-sev-idx]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const idx = Number(inp.dataset.sevIdx);
        const field = inp.dataset.sevField;
        Pesimist.Store.mutate((s) => {
          if (field === 'targetFreq') {
            const num = Number(inp.value);
            if (!isNaN(num) && num > 0) s.riskMatrix.severities[idx].targetFreq = num;
          } else {
            s.riskMatrix.severities[idx][field] = inp.value;
          }
        }, { recordHistory: false });
      });
    });

    // Frequency inputs
    container.querySelectorAll('[data-frq-idx]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const idx = Number(inp.dataset.frqIdx);
        const field = inp.dataset.frqField;
        Pesimist.Store.mutate((s) => {
          s.riskMatrix.frequencies[idx][field] = inp.value;
        }, { recordHistory: false });
      });
    });

    // Export / Import / Reset
    container.querySelector('#mx-export').addEventListener('click', () => {
      const fname = Pesimist.ExportJson.exportRiskMatrix(Pesimist.Store.getState().riskMatrix);
      Pesimist.UI.toast(`Plantilla exportada: ${fname}`);
    });
    const fileInp = container.querySelector('#mx-import-file');
    container.querySelector('#mx-import-btn').addEventListener('click', () => fileInp.click());
    fileInp.addEventListener('change', async () => {
      if (!fileInp.files || !fileInp.files[0]) return;
      try {
        const json = await Pesimist.ExportJson.readJsonFile(fileInp.files[0]);
        if (!Array.isArray(json.severities) || !Array.isArray(json.frequencies) || !Array.isArray(json.grid)) {
          throw new Error('La plantilla no tiene estructura 5×5 válida.');
        }
        Pesimist.Store.mutate((s) => { s.riskMatrix = json; });
        Pesimist.UI.toast('Plantilla de matriz importada.');
      } catch (err) {
        Pesimist.UI.toast(`Error: ${err.message}`);
      }
      fileInp.value = '';
    });
    container.querySelector('#mx-reset').addEventListener('click', () => {
      if (confirm('¿Restaurar la Matriz de Riesgo 5×5 al estándar Oil & Gas de Pesimist?')) {
        Pesimist.Store.mutate((s) => { s.riskMatrix = Pesimist.RiskEngine.createDefaultRiskMatrix(); });
        Pesimist.UI.toast('Matriz restaurada al estándar.');
      }
    });
  }

  Pesimist.Modules.RiskMatrix = { render };
})(window);
