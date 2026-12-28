/* ==========================================================================
   Pesimist — Global Actions & Recommendations Tracker
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let activeSubTab = 'actions'; // 'actions' | 'parking'
  let statusFilter = 'all';
  let originFilter = 'all';

  function syncRecommendationsFromPha() {
    let added = 0;
    Pesimist.Store.mutate((s) => {
      const existingKeys = new Set(s.actions.map((a) => `${a.origin}:${a.originId}`));
      const pushIfNew = (origin, sc, text) => {
        const clean = (text || '').trim();
        if (!clean) return;
        const key = `${origin}:${sc.id}`;
        if (existingKeys.has(key)) return;
        existingKeys.add(key);
        const num = s.actions.length + 1;
        s.actions.push({
          id: Pesimist.Schema.uid('act'),
          code: `REC-${String(num).padStart(3, '0')}`,
          origin,
          originId: sc.id,
          description: clean,
          owner: '',
          discipline: 'Procesos',
          priority: 'Alta',
          dueDate: '',
          status: 'Abierta',
          closureNotes: ''
        });
        added++;
      };
      s.modules.hazop.scenarios.forEach((sc) => pushIfNew('HAZOP', sc, sc.recommendations));
      s.modules.whatif.scenarios.forEach((sc) => pushIfNew('WHATIF', sc, sc.recommendations));
    });
    Pesimist.UI.toast(added > 0 ? `Se sincronizaron ${added} recomendaciones desde HAZOP / What-If.` : 'Todas las recomendaciones ya están sincronizadas.');
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const actions = state.actions || [];
    const parking = state.parkingLot || [];
    const { esc } = Pesimist.UI;

    const openCnt = actions.filter((a) => a.status === 'Abierta').length;
    const progCnt = actions.filter((a) => a.status === 'En Proceso').length;
    const closedCnt = actions.filter((a) => a.status === 'Cerrada').length;
    const pctClosed = actions.length ? Math.round((closedCnt / actions.length) * 100) : 0;
    const pendingParking = parking.filter((p) => p.status !== 'Resuelto').length;

    const filtered = actions.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (originFilter !== 'all' && a.origin !== originFilter) return false;
      return true;
    });

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Registro Global de Acciones y Parking Lot</h1>
          <p>Seguimiento centralizado de recomendaciones PHA y disposición formal de temas fuera de alcance (OSHA 1910.119(e)).</p>
        </div>
        <div class="row">
          <button type="button" class="btn" id="act-sync">↻ Sincronizar desde HAZOP / What-If</button>
          <button type="button" class="btn btn-primary" id="act-add">+ Nueva Acción</button>
          <button type="button" class="btn" id="pk-add">+ 🅿 Tema a Parking Lot</button>
        </div>
      </div>

      <div class="row" style="margin-bottom:14px;">
        <button type="button" class="btn ${activeSubTab === 'actions' ? 'btn-primary' : ''}" id="subtab-actions">✓ Acciones Formales (${actions.length})</button>
        <button type="button" class="btn ${activeSubTab === 'parking' ? 'btn-primary' : ''}" id="subtab-parking">🅿 Parking Lot (${pendingParking} pendientes / ${parking.length})</button>
      </div>

      ${activeSubTab === 'parking' ? `
        <div class="card">
          <div class="card-header">
            <h3>Parking Lot — Temas de Taller Fuera de Alcance (Mantenimiento / Operación / MOC)</h3>
            <span class="muted">Regla OSHA 1910.119: ningún tema anotado puede quedar huérfano al cerrar el informe.</span>
          </div>
          <div class="card-body" style="padding:0;overflow-x:auto;">
            ${parking.length ? `
              <table class="data-table" style="border:none;border-radius:0;">
                <thead>
                  <tr>
                    <th style="width:110px;">Fecha</th>
                    <th style="min-width:260px;">Tema / Observación de Taller</th>
                    <th style="width:165px;">Disposición Formal</th>
                    <th style="width:140px;">Responsable</th>
                    <th style="width:105px;">Estado</th>
                    <th style="width:155px;text-align:right;">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  ${parking.map((p) => `
                    <tr>
                      <td><input type="date" class="cell-input mono" data-pk-id="${p.id}" data-pk-f="date" value="${esc(p.date)}" /></td>
                      <td><textarea class="cell-textarea" style="min-height:40px;" data-pk-id="${p.id}" data-pk-f="topic">${esc(p.topic)}</textarea></td>
                      <td>
                        <select class="cell-select" data-pk-id="${p.id}" data-pk-f="disposition">
                          <option value="A Mantenimiento" ${p.disposition === 'A Mantenimiento' ? 'selected' : ''}>A Mantenimiento (OT)</option>
                          <option value="A MOC" ${p.disposition === 'A MOC' ? 'selected' : ''}>A Gestión del Cambio (MOC)</option>
                          <option value="A Procedimiento" ${p.disposition === 'A Procedimiento' ? 'selected' : ''}>A Procedimiento (SOP)</option>
                          <option value="Sin acción requerida" ${p.disposition === 'Sin acción requerida' ? 'selected' : ''}>Sin acción requerida</option>
                        </select>
                      </td>
                      <td><input class="cell-input" data-pk-id="${p.id}" data-pk-f="owner" value="${esc(p.owner)}" placeholder="Responsable..." /></td>
                      <td>
                        <select class="cell-select" data-pk-id="${p.id}" data-pk-f="status">
                          <option value="Pendiente" ${p.status === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                          <option value="Resuelto" ${p.status === 'Resuelto' ? 'selected' : ''}>Resuelto</option>
                        </select>
                      </td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="btn btn-sm" data-pk-promote="${p.id}" title="Convertir en Acción formal">→ Acción</button>
                        <button type="button" class="btn btn-ghost btn-icon" data-del-pk="${p.id}">✕</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div style="padding:26px;text-align:center;" class="muted">Parking Lot vacío. Usa <strong>+ 🅿 Tema a Parking Lot</strong> para estacionar discusiones fuera de alcance sin frenar el taller.</div>`}
          </div>
        </div>
      ` : `

      <div class="grid-4" style="margin-bottom:18px;">
        <div class="kpi-card">
          <span class="kpi-label">Total Acciones</span>
          <span class="kpi-value">${actions.length}</span>
          <span class="kpi-sub">${pctClosed}% cerradas</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Abiertas</span>
          <span class="kpi-value" style="color:var(--status-danger);">${openCnt}</span>
          <span class="kpi-sub">Pendientes de inicio</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">En Proceso</span>
          <span class="kpi-value" style="color:var(--status-warning);">${progCnt}</span>
          <span class="kpi-sub">En ejecución</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Cerradas</span>
          <span class="kpi-value" style="color:var(--status-success);">${closedCnt}</span>
          <span class="kpi-sub">Con evidencia de cierre</span>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="row">
            <select id="act-f-status" class="select" style="width:auto;padding:4px 8px;font-size:12.5px;">
              <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Todos los estados</option>
              <option value="Abierta" ${statusFilter === 'Abierta' ? 'selected' : ''}>Abierta</option>
              <option value="En Proceso" ${statusFilter === 'En Proceso' ? 'selected' : ''}>En Proceso</option>
              <option value="Cerrada" ${statusFilter === 'Cerrada' ? 'selected' : ''}>Cerrada</option>
              <option value="Rechazada" ${statusFilter === 'Rechazada' ? 'selected' : ''}>Rechazada</option>
            </select>
            <select id="act-f-origin" class="select" style="width:auto;padding:4px 8px;font-size:12.5px;">
              <option value="all" ${originFilter === 'all' ? 'selected' : ''}>Todos los orígenes</option>
              <option value="HAZOP" ${originFilter === 'HAZOP' ? 'selected' : ''}>HAZOP</option>
              <option value="WHATIF" ${originFilter === 'WHATIF' ? 'selected' : ''}>What-If</option>
              <option value="LOPA" ${originFilter === 'LOPA' ? 'selected' : ''}>LOPA</option>
              <option value="MANUAL" ${originFilter === 'MANUAL' ? 'selected' : ''}>Manual</option>
            </select>
          </div>
          <span class="muted">Mostrando ${filtered.length} de ${actions.length} acciones</span>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          ${filtered.length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:92px;">Código</th>
                  <th style="width:82px;">Origen</th>
                  <th style="min-width:240px;">Descripción de la Acción / Recomendación</th>
                  <th style="width:140px;">Responsable</th>
                  <th style="width:120px;">Disciplina</th>
                  <th style="width:95px;">Prioridad</th>
                  <th style="width:125px;">Fecha Límite</th>
                  <th style="width:115px;">Estado</th>
                  <th style="width:42px;"></th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((a) => `
                  <tr>
                    <td><input class="cell-input mono" style="font-weight:700;" data-act-id="${a.id}" data-act-f="code" value="${esc(a.code)}" /></td>
                    <td><span class="badge">${esc(a.origin)}</span></td>
                    <td><textarea class="cell-textarea" style="min-height:44px;" data-act-id="${a.id}" data-act-f="description">${esc(a.description)}</textarea></td>
                    <td><input class="cell-input" data-act-id="${a.id}" data-act-f="owner" value="${esc(a.owner)}" placeholder="Responsable..." /></td>
                    <td><input class="cell-input" data-act-id="${a.id}" data-act-f="discipline" value="${esc(a.discipline)}" placeholder="Procesos / I&C..." /></td>
                    <td>
                      <select class="cell-select" data-act-id="${a.id}" data-act-f="priority">
                        <option value="Alta" ${a.priority === 'Alta' ? 'selected' : ''}>Alta</option>
                        <option value="Media" ${a.priority === 'Media' ? 'selected' : ''}>Media</option>
                        <option value="Baja" ${a.priority === 'Baja' ? 'selected' : ''}>Baja</option>
                      </select>
                    </td>
                    <td><input type="date" class="cell-input mono" data-act-id="${a.id}" data-act-f="dueDate" value="${esc(a.dueDate)}" /></td>
                    <td>
                      <select class="cell-select" data-act-id="${a.id}" data-act-f="status">
                        <option value="Abierta" ${a.status === 'Abierta' ? 'selected' : ''}>Abierta</option>
                        <option value="En Proceso" ${a.status === 'En Proceso' ? 'selected' : ''}>En Proceso</option>
                        <option value="Cerrada" ${a.status === 'Cerrada' ? 'selected' : ''}>Cerrada</option>
                        <option value="Rechazada" ${a.status === 'Rechazada' ? 'selected' : ''}>Rechazada</option>
                      </select>
                    </td>
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-act="${a.id}" title="Eliminar">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:28px;text-align:center;" class="muted">No hay acciones en este filtro. Usa <strong>Sincronizar desde HAZOP / What-If</strong> o crea una nueva.</div>`}
        </div>
      </div>
      `}
    `;

    container.querySelector('#subtab-actions').addEventListener('click', () => { activeSubTab = 'actions'; render(container); });
    container.querySelector('#subtab-parking').addEventListener('click', () => { activeSubTab = 'parking'; render(container); });

    container.querySelector('#pk-add').addEventListener('click', () => {
      activeSubTab = 'parking';
      Pesimist.Store.mutate((s) => {
        if (!Array.isArray(s.parkingLot)) s.parkingLot = [];
        s.parkingLot.push({
          id: Pesimist.Schema.uid('pk'),
          date: new Date().toISOString().slice(0, 10),
          topic: '',
          disposition: 'A Mantenimiento',
          owner: '',
          status: 'Pendiente'
        });
      });
    });

    container.querySelector('#act-sync').addEventListener('click', syncRecommendationsFromPha);
    container.querySelector('#act-add').addEventListener('click', () => {
      activeSubTab = 'actions';
      Pesimist.Store.mutate((s) => {
        const num = s.actions.length + 1;
        s.actions.push({
          id: Pesimist.Schema.uid('act'),
          code: `REC-${String(num).padStart(3, '0')}`,
          origin: 'MANUAL',
          originId: '',
          description: '',
          owner: '',
          discipline: 'Procesos',
          priority: 'Media',
          dueDate: '',
          status: 'Abierta',
          closureNotes: ''
        });
      });
    });

    if (activeSubTab === 'parking') {
      container.querySelectorAll('[data-pk-id]').forEach((el) => {
        el.addEventListener('change', () => {
          Pesimist.Store.mutate((s) => {
            const item = (s.parkingLot || []).find((x) => x.id === el.dataset.pkId);
            if (item) item[el.dataset.pkF] = el.value;
          }, { reason: el.dataset.pkF === 'status' ? 'update' : 'silent_cell' });
        });
      });
      container.querySelectorAll('[data-pk-promote]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = (state.parkingLot || []).find((x) => x.id === btn.dataset.pkPromote);
          if (!item) return;
          Pesimist.Store.mutate((s) => {
            const num = s.actions.length + 1;
            s.actions.push({
              id: Pesimist.Schema.uid('act'),
              code: `REC-${String(num).padStart(3, '0')}`,
              origin: 'PARKING',
              originId: item.id,
              description: item.topic || 'Tema promovido desde Parking Lot',
              owner: item.owner || '',
              discipline: item.disposition || 'Operaciones',
              priority: 'Media',
              dueDate: '',
              status: 'Abierta',
              closureNotes: ''
            });
            const pk = s.parkingLot.find((x) => x.id === item.id);
            if (pk) pk.status = 'Resuelto';
          });
          Pesimist.UI.toast('Tema promovido a Acción formal y marcado como Resuelto en Parking Lot.');
        });
      });
      container.querySelectorAll('[data-del-pk]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Pesimist.Store.mutate((s) => { s.parkingLot = (s.parkingLot || []).filter((x) => x.id !== btn.dataset.delPk); });
        });
      });
      return;
    }

    container.querySelector('#act-f-status').addEventListener('change', (e) => { statusFilter = e.target.value; render(container); });
    container.querySelector('#act-f-origin').addEventListener('change', (e) => { originFilter = e.target.value; render(container); });

    container.querySelectorAll('[data-act-id]').forEach((el) => {
      el.addEventListener('change', () => {
        const isStatus = el.dataset.actF === 'status';
        Pesimist.Store.mutate((s) => {
          const item = s.actions.find((x) => x.id === el.dataset.actId);
          if (item) item[el.dataset.actF] = el.value;
        }, { reason: isStatus ? 'update' : 'silent_cell' });
      });
    });

    container.querySelectorAll('[data-del-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('¿Eliminar esta acción?')) {
          Pesimist.Store.mutate((s) => { s.actions = s.actions.filter((x) => x.id !== btn.dataset.delAct); });
        }
      });
    });
  }

  Pesimist.Modules.Actions = { render };
})(window);
