/* ==========================================================================
   Pesimist — Corporate Master Library & CSV HAZOP Importer (Revalidation)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let activeTab = 'library'; // 'library' | 'csv'
  let parsedCsv = null; // { headers: [], rows: [[]] }
  let colMap = { node: 0, deviation: 1, cause: 2, consequence: 3, safeguards: 4, recommendations: 5 };

  function parseCsvText(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const firstLine = clean.split(/\r?\n/)[0] || '';
    const sep = (firstLine.split(';').length > firstLine.split(',').length) ? ';' : ',';
    const rows = [];
    let cur = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"' && clean[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { field += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === sep) { cur.push(field.trim()); field = ''; }
        else if (ch === '\n') { cur.push(field.trim()); if (cur.some(Boolean)) rows.push(cur); cur = []; field = ''; }
        else if (ch !== '\r') { field += ch; }
      }
    }
    if (field.length || cur.length) { cur.push(field.trim()); if (cur.some(Boolean)) rows.push(cur); }
    if (!rows.length) return null;
    return { headers: rows[0], rows: rows.slice(1) };
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const sgs = (state.libraries && state.libraries.safeguards) || [];
    const { esc } = Pesimist.UI;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Biblioteca Maestra Corporativa e Importador HAZOP (CSV)</h1>
          <p>Administra tu catálogo propio de salvaguardas/IPLs reutilizables o importa planillas HAZOP existentes desde Excel/CSV para revalidación.</p>
        </div>
        <div class="row">
          <button type="button" class="btn ${activeTab === 'library' ? 'btn-primary' : ''}" id="tab-lib">📚 Biblioteca Maestra (${sgs.length})</button>
          <button type="button" class="btn ${activeTab === 'csv' ? 'btn-primary' : ''}" id="tab-csv">📥 Importar HAZOP desde CSV</button>
        </div>
      </div>

      ${activeTab === 'library' ? `
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap;gap:8px;">
            <h3>Catálogo de Salvaguardas e IPLs (alimenta HAZOP y What-If)</h3>
            <div class="row">
              <button type="button" class="btn btn-sm btn-primary" id="lib-add">+ Nueva Salvaguarda</button>
              <button type="button" class="btn btn-sm" id="lib-export">⬇ Exportar .library.json</button>
              <button type="button" class="btn btn-sm" id="lib-import-btn">📂 Importar .library.json</button>
              <input type="file" id="lib-import-file" accept=".json" style="display:none;" />
            </div>
          </div>
          <div class="card-body" style="padding:0;overflow-x:auto;">
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:110px;">Categoría</th>
                  <th style="min-width:280px;">Descripción Estándar de Salvaguarda / IPL</th>
                  <th style="width:120px;">Tipo IPL</th>
                  <th style="width:85px;">PFD</th>
                  <th style="width:65px;text-align:center;">IPL</th>
                  <th style="width:42px;"></th>
                </tr>
              </thead>
              <tbody>
                ${sgs.map((g) => `
                  <tr>
                    <td><input class="cell-input" data-lib-id="${g.id}" data-lib-f="category" value="${esc(g.category || '')}" /></td>
                    <td><input class="cell-input" data-lib-id="${g.id}" data-lib-f="text" value="${esc(g.text)}" /></td>
                    <td>
                      <select class="cell-select" data-lib-id="${g.id}" data-lib-f="iplType">
                        <option value="alarm" ${g.iplType === 'alarm' ? 'selected' : ''}>Alarma</option>
                        <option value="relief" ${g.iplType === 'relief' ? 'selected' : ''}>Alivio PSV</option>
                        <option value="sis" ${g.iplType === 'sis' ? 'selected' : ''}>SIS / SIF</option>
                        <option value="bpcs" ${g.iplType === 'bpcs' ? 'selected' : ''}>BPCS</option>
                        <option value="passive" ${g.iplType === 'passive' ? 'selected' : ''}>Pasiva</option>
                        <option value="mitigation" ${g.iplType === 'mitigation' ? 'selected' : ''}>Mitigación</option>
                        <option value="admin" ${g.iplType === 'admin' ? 'selected' : ''}>Admin</option>
                      </select>
                    </td>
                    <td><input class="cell-input mono" data-lib-id="${g.id}" data-lib-f="pfd" value="${esc(g.pfd)}" /></td>
                    <td style="text-align:center;"><input type="checkbox" data-lib-chk="${g.id}" ${g.isIpl ? 'checked' : ''} /></td>
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-lib="${g.id}">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="card">
          <div class="card-header">
            <h3>Importar Planilla HAZOP existente desde Excel (guardar como CSV UTF-8)</h3>
            <div class="row">
              <button type="button" class="btn btn-sm btn-primary" id="csv-pick-btn">📂 Seleccionar archivo .csv</button>
              <input type="file" id="csv-file-inp" accept=".csv,text/csv" style="display:none;" />
            </div>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            ${parsedCsv ? `
              <div class="muted">Archivo cargado: <strong>${parsedCsv.rows.length} filas</strong> detectadas y ${parsedCsv.headers.length} columnas. Mapea cada columna y pulsa Importar:</div>
              <div class="grid-3">
                ${[
                  ['node', 'Columna Nodo'],
                  ['deviation', 'Columna Desviación'],
                  ['cause', 'Columna Causa'],
                  ['consequence', 'Columna Consecuencia'],
                  ['safeguards', 'Columna Salvaguardas'],
                  ['recommendations', 'Columna Recomendaciones']
                ].map(([k, lbl]) => `
                  <div class="field">
                    <label>${lbl}</label>
                    <select class="select" data-csv-map="${k}">
                      <option value="-1">— No importar —</option>
                      ${parsedCsv.headers.map((h, i) => `<option value="${i}" ${colMap[k] === i ? 'selected' : ''}>[${i + 1}] ${esc(h)}</option>`).join('')}
                    </select>
                  </div>
                `).join('')}
              </div>
              <div class="row-between">
                <span class="muted">Vista previa (primeras 5 filas):</span>
                <button type="button" class="btn btn-primary" id="csv-run-import">✓ Importar ${parsedCsv.rows.length} Escenarios a HAZOP</button>
              </div>
              <div style="overflow-x:auto;">
                <table class="data-table" style="font-size:12px;">
                  <thead><tr>${parsedCsv.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                  <tbody>
                    ${parsedCsv.rows.slice(0, 5).map((r) => `<tr>${parsedCsv.headers.map((_, i) => `<td>${esc((r[i] || '').slice(0, 70))}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>
              </div>
            ` : `
              <div class="empty-state">
                <h3>Sube tu planilla HAZOP en formato CSV</h3>
                <p>En Excel, ve a <em>Archivo → Guardar como → CSV UTF-8 (.csv)</em> y súbelo aquí para migrar nodos y escenarios automáticamente.</p>
              </div>
            `}
          </div>
        </div>
      `}
    `;

    container.querySelector('#tab-lib').addEventListener('click', () => { activeTab = 'library'; render(container); });
    container.querySelector('#tab-csv').addEventListener('click', () => { activeTab = 'csv'; render(container); });

    if (activeTab === 'library') {
      container.querySelector('#lib-add').addEventListener('click', () => {
        Pesimist.Store.mutate((s) => {
          s.libraries.safeguards.unshift({ id: Pesimist.Schema.uid('sg'), category: 'Personalizada', text: 'Nueva salvaguarda estándar', isIpl: true, pfd: 0.1, iplType: 'alarm' });
        });
      });
      container.querySelectorAll('[data-lib-id]').forEach((el) => {
        el.addEventListener('change', () => {
          Pesimist.Store.mutate((s) => {
            const g = s.libraries.safeguards.find((x) => x.id === el.dataset.libId);
            if (!g) return;
            g[el.dataset.libF] = el.dataset.libF === 'pfd' ? (Number(el.value.replace(',', '.')) || 0.1) : el.value;
          }, { reason: 'silent_cell' });
        });
      });
      container.querySelectorAll('[data-lib-chk]').forEach((chk) => {
        chk.addEventListener('change', () => {
          Pesimist.Store.mutate((s) => {
            const g = s.libraries.safeguards.find((x) => x.id === chk.dataset.libChk);
            if (g) g.isIpl = chk.checked;
          });
        });
      });
      container.querySelectorAll('[data-del-lib]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Pesimist.Store.mutate((s) => { s.libraries.safeguards = s.libraries.safeguards.filter((x) => x.id !== btn.dataset.delLib); });
        });
      });
      container.querySelector('#lib-export').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(state.libraries, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'Pesimist_Master.library.json';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        Pesimist.UI.toast('Biblioteca exportada (.library.json).');
      });
      const libInp = container.querySelector('#lib-import-file');
      container.querySelector('#lib-import-btn').addEventListener('click', () => libInp.click());
      libInp.addEventListener('change', async () => {
        if (!libInp.files || !libInp.files[0]) return;
        try {
          const json = await Pesimist.ExportJson.readJsonFile(libInp.files[0]);
          if (!Array.isArray(json.safeguards)) throw new Error('Falta array safeguards.');
          Pesimist.Store.mutate((s) => { s.libraries.safeguards = json.safeguards; });
          Pesimist.UI.toast(`Biblioteca importada (${json.safeguards.length} ítems).`);
        } catch (err) {
          Pesimist.UI.toast(`Error: ${err.message}`);
        }
        libInp.value = '';
      });
    } else {
      const csvInp = container.querySelector('#csv-file-inp');
      container.querySelector('#csv-pick-btn').addEventListener('click', () => csvInp.click());
      csvInp.addEventListener('change', () => {
        if (!csvInp.files || !csvInp.files[0]) return;
        const r = new FileReader();
        r.onload = () => {
          parsedCsv = parseCsvText(String(r.result || ''));
          if (parsedCsv) {
            const findCol = (re, fallback) => {
              const i = parsedCsv.headers.findIndex((h) => re.test(h));
              return i >= 0 ? i : Math.min(fallback, parsedCsv.headers.length - 1);
            };
            colMap = {
              node: findCol(/nodo|node/i, 0),
              deviation: findCol(/desv|dev/i, 1),
              cause: findCol(/caus/i, 2),
              consequence: findCol(/cons/i, 3),
              safeguards: findCol(/salv|safe|barrer|ipl/i, 4),
              recommendations: findCol(/rec|acci|action/i, 5)
            };
          }
          render(container);
        };
        r.readAsText(csvInp.files[0]);
        csvInp.value = '';
      });

      container.querySelectorAll('[data-csv-map]').forEach((sel) => {
        sel.addEventListener('change', () => { colMap[sel.dataset.csvMap] = Number(sel.value); });
      });

      const runBtn = container.querySelector('#csv-run-import');
      if (runBtn && parsedCsv) {
        runBtn.addEventListener('click', () => {
          let imported = 0;
          Pesimist.Store.mutate((s) => {
            parsedCsv.rows.forEach((row) => {
              const get = (idx) => (idx >= 0 && idx < row.length ? row[idx].trim() : '');
              const nodeName = get(colMap.node) || 'Nodo Importado CSV';
              let node = s.modules.hazop.nodes.find((n) => n.code === nodeName || n.name === nodeName);
              if (!node) {
                node = {
                  id: Pesimist.Schema.uid('node'),
                  code: `N-${String(s.modules.hazop.nodes.length + 1).padStart(2, '0')}`,
                  name: nodeName,
                  designIntent: 'Importado desde planilla CSV (completar intención de diseño).',
                  normalParams: '',
                  pids: 'CSV',
                  status: 'en_taller'
                };
                s.modules.hazop.nodes.push(node);
              }
              const sgRaw = get(colMap.safeguards);
              const safeguards = sgRaw ? sgRaw.split(/[;\n]+/).map((t) => t.trim()).filter(Boolean).map((t) => ({
                id: Pesimist.Schema.uid('sg'), text: t, isIpl: false, pfd: 1, iplType: 'other', instrumentTag: '', sharedInstrument: false
              })) : [];
              s.modules.hazop.scenarios.push({
                id: Pesimist.Schema.uid('sc'),
                nodeId: node.id,
                parameter: 'Presión',
                guideword: 'MÁS',
                deviation: get(colMap.deviation) || 'DESVIACIÓN IMPORTADA',
                cause: get(colMap.cause),
                causeInstrumentTag: '',
                causeInstrumentDetail: '',
                consequence: get(colMap.consequence),
                inherentRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
                safeguards,
                residualRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
                requireLopa: false,
                recommendations: get(colMap.recommendations),
                notes: 'Importado desde CSV.'
              });
              imported++;
            });
          });
          parsedCsv = null;
          Pesimist.UI.toast(`Se importaron ${imported} escenarios HAZOP desde CSV.`);
          Pesimist.App.navigate('hazop');
        });
      }
    }
  }

  Pesimist.Modules.Library = { render, parseCsvText };
})(window);
