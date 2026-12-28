/* ==========================================================================
   Pesimist — MOC (Management of Change) & PSSR (Pre-Startup Safety Review)
   CCPS RBPS Elements 13 & 14 · OSHA 1910.119(l) & (i)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let activeTab = 'moc'; // 'moc' | 'pssr'

  function render(container) {
    const state = Pesimist.Store.getState();
    const mocMod = state.modules.moc || { items: [], pssr: [] };
    const mocs = mocMod.items || [];
    const pssr = mocMod.pssr || [];
    const { esc } = Pesimist.UI;

    const pendingPssr = pssr.filter((p) => p.mandatory !== false && p.status !== 'Cumple' && p.status !== 'N/A').length;
    const readyToStart = pssr.length > 0 && pendingPssr === 0;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Gestión del Cambio (MOC) y Revisión Pre-Arranque (PSSR)</h1>
          <p>Elementos 13 y 14 de CCPS RBPS / OSHA 1910.119 — Control de modificaciones técnicas y autorización física antes de introducir hidrocarburos.</p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-primary" id="moc-add">+ Nuevo MOC</button>
          <button type="button" class="btn" id="pssr-add">+ Ítem PSSR</button>
        </div>
      </div>

      <div class="row" style="margin-bottom:16px;flex-wrap:wrap;">
        <button type="button" class="btn ${activeTab === 'moc' ? 'btn-primary' : ''}" id="tab-moc">🔁 Gestión del Cambio — MOC (${mocs.length})</button>
        <button type="button" class="btn ${activeTab === 'pssr' ? 'btn-primary' : ''}" id="tab-pssr">🚦 Checklist PSSR Pre-Arranque (${pendingPssr} bloqueantes / ${pssr.length})</button>
      </div>

      ${activeTab === 'moc' ? `
        <div class="card">
          <div class="card-header">
            <h3>Registro de Gestión del Cambio (MOC)</h3>
            <span class="badge mono">${mocs.filter((m) => m.status === 'Cerrado' || m.status === 'Implementado').length}/${mocs.length} implementados</span>
          </div>
          <div class="card-body" style="padding:0;overflow-x:auto;">
            ${mocs.length ? `
              <table class="data-table" style="border:none;border-radius:0;">
                <thead>
                  <tr>
                    <th style="width:120px;">Código MOC</th>
                    <th style="min-width:210px;">Título del Cambio</th>
                    <th style="width:130px;">Tipo</th>
                    <th style="width:130px;">Solicitante</th>
                    <th style="width:110px;">Fecha</th>
                    <th style="min-width:200px;">Impacto en PSI / HAZOP / LOPA</th>
                    <th style="width:125px;">Estado</th>
                    <th style="width:42px;"></th>
                  </tr>
                </thead>
                <tbody>
                  ${mocs.map((m) => `
                    <tr>
                      <td><input class="cell-input mono" style="font-weight:700;" data-m-id="${m.id}" data-m-f="code" value="${esc(m.code)}" /></td>
                      <td><textarea class="cell-textarea" style="min-height:40px;" data-m-id="${m.id}" data-m-f="title">${esc(m.title)}</textarea></td>
                      <td>
                        <select class="cell-select" data-m-id="${m.id}" data-m-f="type">
                          <option value="Tecnología / Proceso" ${m.type === 'Tecnología / Proceso' ? 'selected' : ''}>Tecnología / Proceso</option>
                          <option value="Equipo / SIS" ${m.type === 'Equipo / SIS' ? 'selected' : ''}>Equipo / SIS</option>
                          <option value="Instrumentación" ${m.type === 'Instrumentación' ? 'selected' : ''}>Instrumentación</option>
                          <option value="Procedimiento" ${m.type === 'Procedimiento' ? 'selected' : ''}>Procedimiento</option>
                          <option value="Temporal" ${m.type === 'Temporal' ? 'selected' : ''}>Cambio Temporal</option>
                        </select>
                      </td>
                      <td><input class="cell-input" data-m-id="${m.id}" data-m-f="requester" value="${esc(m.requester)}" /></td>
                      <td><input type="date" class="cell-input mono" data-m-id="${m.id}" data-m-f="date" value="${esc(m.date)}" /></td>
                      <td><textarea class="cell-textarea" style="min-height:40px;" data-m-id="${m.id}" data-m-f="phaImpact">${esc(m.phaImpact)}</textarea></td>
                      <td>
                        <select class="cell-select" data-m-id="${m.id}" data-m-f="status">
                          <option value="Borrador" ${m.status === 'Borrador' ? 'selected' : ''}>Borrador</option>
                          <option value="En Revisión" ${m.status === 'En Revisión' ? 'selected' : ''}>En Revisión</option>
                          <option value="Aprobado" ${m.status === 'Aprobado' ? 'selected' : ''}>Aprobado</option>
                          <option value="Implementado" ${m.status === 'Implementado' ? 'selected' : ''}>Implementado</option>
                          <option value="Cerrado" ${m.status === 'Cerrado' ? 'selected' : ''}>Cerrado</option>
                        </select>
                      </td>
                      <td><button type="button" class="btn btn-ghost btn-icon" data-del-m="${m.id}">✕</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div style="padding:26px;text-align:center;" class="muted">Sin MOCs registrados.</div>`}
          </div>
        </div>
      ` : `
        <div class="card" style="border-color:${readyToStart ? 'var(--risk-low-solid)' : 'var(--risk-ext-solid)'};background:${readyToStart ? 'var(--risk-low-bg)' : 'var(--risk-ext-bg)'};">
          <div class="card-body row-between">
            <div>
              <strong style="font-size:15px;color:${readyToStart ? 'var(--risk-low-fg)' : 'var(--risk-ext-fg)'};">
                ${readyToStart ? '✓ APTO PARA ARRANQUE (PSSR Completo — 0 ítems bloqueantes)' : `⛔ ARRANQUE BLOQUEADO — Faltan ${pendingPssr} ítem(s) obligatorio(s) por verificar`}
              </strong>
              <div class="muted" style="color:${readyToStart ? 'var(--risk-low-fg)' : 'var(--risk-ext-fg)'};opacity:0.88;">
                Regla OSHA 1910.119(i): Prohibido introducir hidrocarburos hasta cerrar todos los ítems obligatorios del PSSR.
              </div>
            </div>
            <span class="risk-pill ${readyToStart ? 'risk-low' : 'risk-extreme'}" style="cursor:default;">${readyToStart ? 'AUTORIZADO' : 'BLOQUEADO'}</span>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>Checklist de Revisión de Seguridad Previa al Arranque (PSSR)</h3></div>
          <div class="card-body" style="padding:0;overflow-x:auto;">
            ${pssr.length ? `
              <table class="data-table" style="border:none;border-radius:0;">
                <thead>
                  <tr>
                    <th style="width:140px;">Categoría</th>
                    <th style="min-width:280px;">Ítem de Verificación Física en Campo</th>
                    <th style="width:140px;">Responsable</th>
                    <th style="width:90px;text-align:center;">Obligatorio</th>
                    <th style="width:120px;">Estado</th>
                    <th style="width:42px;"></th>
                  </tr>
                </thead>
                <tbody>
                  ${pssr.map((p) => `
                    <tr>
                      <td><input class="cell-input" style="font-weight:600;" data-ps-id="${p.id}" data-ps-f="category" value="${esc(p.category)}" /></td>
                      <td><textarea class="cell-textarea" style="min-height:40px;" data-ps-id="${p.id}" data-ps-f="item">${esc(p.item)}</textarea></td>
                      <td><input class="cell-input" data-ps-id="${p.id}" data-ps-f="owner" value="${esc(p.owner)}" /></td>
                      <td style="text-align:center;"><input type="checkbox" data-ps-mand="${p.id}" ${p.mandatory !== false ? 'checked' : ''} /></td>
                      <td>
                        <select class="cell-select" data-ps-id="${p.id}" data-ps-f="status">
                          <option value="Pendiente" ${p.status === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                          <option value="Cumple" ${p.status === 'Cumple' ? 'selected' : ''}>Cumple</option>
                          <option value="No Cumple" ${p.status === 'No Cumple' ? 'selected' : ''}>No Cumple</option>
                          <option value="N/A" ${p.status === 'N/A' ? 'selected' : ''}>N/A</option>
                        </select>
                      </td>
                      <td><button type="button" class="btn btn-ghost btn-icon" data-del-ps="${p.id}">✕</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div style="padding:26px;text-align:center;" class="muted">Sin ítems PSSR cargados.</div>`}
          </div>
        </div>
      `}
    `;

    container.querySelector('#tab-moc').addEventListener('click', () => { activeTab = 'moc'; render(container); });
    container.querySelector('#tab-pssr').addEventListener('click', () => { activeTab = 'pssr'; render(container); });

    container.querySelector('#moc-add').addEventListener('click', () => {
      activeTab = 'moc';
      Pesimist.Store.mutate((s) => {
        if (!s.modules.moc) s.modules.moc = { items: [], pssr: [] };
        const n = s.modules.moc.items.length + 1;
        s.modules.moc.items.push({
          id: Pesimist.Schema.uid('m'),
          code: `MOC-${new Date().getFullYear()}-${String(n).padStart(3, '0')}`,
          title: '',
          type: 'Equipo / SIS',
          requester: '',
          date: new Date().toISOString().slice(0, 10),
          phaImpact: '',
          status: 'Borrador'
        });
      });
    });

    container.querySelector('#pssr-add').addEventListener('click', () => {
      activeTab = 'pssr';
      Pesimist.Store.mutate((s) => {
        if (!s.modules.moc) s.modules.moc = { items: [], pssr: [] };
        s.modules.moc.pssr.push({
          id: Pesimist.Schema.uid('ps'),
          category: 'Seguridad / Campo',
          item: '',
          owner: '',
          status: 'Pendiente',
          mandatory: true
        });
      });
    });

    container.querySelectorAll('[data-m-id]').forEach((el) => {
      el.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = s.modules.moc.items.find((x) => x.id === el.dataset.mId);
          if (item) item[el.dataset.mF] = el.value;
        }, { reason: el.dataset.mF === 'status' ? 'update' : 'silent_cell' });
      });
    });
    container.querySelectorAll('[data-del-m]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.modules.moc.items = s.modules.moc.items.filter((x) => x.id !== btn.dataset.delM); });
      });
    });

    container.querySelectorAll('[data-ps-id]').forEach((el) => {
      el.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = s.modules.moc.pssr.find((x) => x.id === el.dataset.psId);
          if (item) item[el.dataset.psF] = el.value;
        }, { reason: el.dataset.psF === 'status' ? 'update' : 'silent_cell' });
      });
    });
    container.querySelectorAll('[data-ps-mand]').forEach((chk) => {
      chk.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = s.modules.moc.pssr.find((x) => x.id === chk.dataset.psMand);
          if (item) item.mandatory = chk.checked;
        });
      });
    });
    container.querySelectorAll('[data-del-ps]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.modules.moc.pssr = s.modules.moc.pssr.filter((x) => x.id !== btn.dataset.delPs); });
      });
    });
  }

  Pesimist.Modules.Moc = { render };
})(window);
