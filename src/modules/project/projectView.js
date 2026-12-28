/* ==========================================================================
   Pesimist — Project, PSI (P&IDs / Equipment) & Team View
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  function render(container) {
    const state = Pesimist.Store.getState();
    const { esc } = Pesimist.UI;
    const nodes = state.modules.hazop.nodes;
    const scenarios = state.modules.hazop.scenarios;

    const highResCount = scenarios.filter((sc) => {
      const ev = Pesimist.RiskEngine.evaluateRisk(sc.residualRisk, state.riskMatrix);
      return ev.level === 'high' || ev.level === 'extreme';
    }).length;
    const lopaCount = scenarios.filter((sc) => sc.requireLopa).length;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Proyecto, PSI y Equipo de Estudio</h1>
          <p>Información de Seguridad de Procesos (PSI) compartida por todos los módulos de Pesimist.</p>
        </div>
        <div class="row" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="proj-btn-full">📦 Cargar Suite Completa (10 Nodos + Diagramas)</button>
          <button type="button" class="btn" id="proj-btn-demo">Cargar Demo Básico (2 Nodos)</button>
          <button type="button" class="btn btn-danger" id="proj-btn-new">Nuevo en Blanco</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:20px;">
        <div class="kpi-card">
          <span class="kpi-label">Nodos HAZOP</span>
          <span class="kpi-value">${nodes.length}</span>
          <span class="kpi-sub">${nodes.filter((n) => n.status === 'completado').length} completados</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Escenarios Analizados</span>
          <span class="kpi-value">${scenarios.length}</span>
          <span class="kpi-sub">${lopaCount} marcados para LOPA</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Riesgo Residual Alto / Extremo</span>
          <span class="kpi-value" style="color:${highResCount > 0 ? 'var(--status-danger)' : 'var(--status-success)'};">${highResCount}</span>
          <span class="kpi-sub">Según matriz 5×5 activa</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Activos PSI Registrados</span>
          <span class="kpi-value">${state.psi.pids.length + state.psi.equipment.length}</span>
          <span class="kpi-sub">${state.psi.pids.length} P&amp;IDs · ${state.psi.equipment.length} Equipos</span>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2>Datos Generales del Estudio</h2>
          <span class="badge mono">Schema v${esc(state.schemaVersion)}</span>
        </div>
        <div class="card-body">
          <div class="grid-3">
            <div class="field">
              <label for="meta-name">Nombre del Estudio / Proyecto</label>
              <input id="meta-name" class="input" value="${esc(state.meta.name)}" />
            </div>
            <div class="field">
              <label for="meta-facility">Instalación / Planta</label>
              <input id="meta-facility" class="input" value="${esc(state.meta.facility)}" />
            </div>
            <div class="field">
              <label for="meta-unit">Unidad / Área de Proceso</label>
              <input id="meta-unit" class="input" value="${esc(state.meta.unit)}" />
            </div>
            <div class="field">
              <label for="meta-client">Cliente / Operadora</label>
              <input id="meta-client" class="input" value="${esc(state.meta.client)}" />
            </div>
            <div class="field">
              <label for="meta-revision">Revisión</label>
              <input id="meta-revision" class="input mono" value="${esc(state.meta.revision)}" />
            </div>
            <div class="field">
              <label for="meta-standard">Normativa de Referencia</label>
              <input id="meta-standard" class="input" value="${esc(state.meta.standard)}" />
            </div>
          </div>
          <div class="row-between" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle);flex-wrap:wrap;gap:10px;">
            <div class="row">
              ${state.meta.clientLogo ? `<img src="${state.meta.clientLogo}" alt="Logo Cliente" style="height:36px;max-width:140px;object-fit:contain;border:1px solid var(--border-subtle);border-radius:4px;padding:2px;background:#fff;" />` : `<span class="badge">Sin logo de cliente</span>`}
              <span class="muted">Aparece en la portada del Dashboard y Reporte PDF.</span>
            </div>
            <div class="row">
              <button type="button" class="btn btn-sm" id="btn-logo-upload">🖼 Cargar Logo Cliente</button>
              <input type="file" id="inp-logo-file" accept="image/png,image/jpeg,image/webp,image/svg+xml" style="display:none;" />
              ${state.meta.clientLogo ? `<button type="button" class="btn btn-sm btn-danger" id="btn-logo-clear">Quitar</button>` : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <!-- P&IDs -->
        <div class="card">
          <div class="card-header">
            <h3>Planos P&amp;ID de Referencia</h3>
            <button type="button" class="btn btn-sm btn-primary" id="btn-add-pid">+ Agregar P&amp;ID</button>
          </div>
          <div class="card-body" style="padding:0;">
            ${state.psi.pids.length ? `
              <table class="data-table" style="border:none;border-radius:0;">
                <thead><tr><th>Código</th><th>Título</th><th>Rev.</th><th style="width:42px;"></th></tr></thead>
                <tbody>
                  ${state.psi.pids.map((p) => `
                    <tr>
                      <td><input class="cell-input mono" data-pid-id="${p.id}" data-pid-field="code" value="${esc(p.code)}" /></td>
                      <td><input class="cell-input" data-pid-id="${p.id}" data-pid-field="title" value="${esc(p.title)}" /></td>
                      <td><input class="cell-input mono" style="width:70px;" data-pid-id="${p.id}" data-pid-field="rev" value="${esc(p.rev)}" /></td>
                      <td><button type="button" class="btn btn-ghost btn-icon" data-del-pid="${p.id}" title="Eliminar">✕</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div style="padding:20px;text-align:center;" class="muted">Sin P&amp;IDs cargados.</div>`}
          </div>
        </div>

        <!-- Team -->
        <div class="card">
          <div class="card-header">
            <h3>Equipo Multidisciplinario</h3>
            <button type="button" class="btn btn-sm btn-primary" id="btn-add-member">+ Integrante</button>
          </div>
          <div class="card-body" style="padding:0;">
            ${state.team.length ? `
              <table class="data-table" style="border:none;border-radius:0;">
                <thead><tr><th>Nombre</th><th>Rol</th><th>Disciplina</th><th style="width:42px;"></th></tr></thead>
                <tbody>
                  ${state.team.map((m) => `
                    <tr>
                      <td><input class="cell-input" data-tm-id="${m.id}" data-tm-field="name" value="${esc(m.name)}" /></td>
                      <td><input class="cell-input" data-tm-id="${m.id}" data-tm-field="role" value="${esc(m.role)}" /></td>
                      <td><input class="cell-input" data-tm-id="${m.id}" data-tm-field="discipline" value="${esc(m.discipline)}" /></td>
                      <td><button type="button" class="btn btn-ghost btn-icon" data-del-tm="${m.id}" title="Eliminar">✕</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div style="padding:20px;text-align:center;" class="muted">Sin integrantes registrados.</div>`}
          </div>
        </div>
      </div>

      <!-- Equipment List -->
      <div class="card">
        <div class="card-header">
          <h3>Equipos Principales y Condiciones de Diseño (PSI)</h3>
          <button type="button" class="btn btn-sm btn-primary" id="btn-add-eq">+ Agregar Equipo</button>
        </div>
        <div class="card-body" style="padding:0;">
          ${state.psi.equipment.length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:120px;">Tag</th>
                  <th>Descripción</th>
                  <th>Tipo</th>
                  <th style="width:120px;">P. Diseño</th>
                  <th style="width:110px;">T. Diseño</th>
                  <th>Fluido</th>
                  <th style="width:42px;"></th>
                </tr>
              </thead>
              <tbody>
                ${state.psi.equipment.map((eq) => `
                  <tr>
                    <td><input class="cell-input mono" data-eq-id="${eq.id}" data-eq-field="tag" value="${esc(eq.tag)}" /></td>
                    <td><input class="cell-input" data-eq-id="${eq.id}" data-eq-field="name" value="${esc(eq.name)}" /></td>
                    <td><input class="cell-input" data-eq-id="${eq.id}" data-eq-field="type" value="${esc(eq.type)}" /></td>
                    <td><input class="cell-input mono" data-eq-id="${eq.id}" data-eq-field="pDesign" value="${esc(eq.pDesign)}" /></td>
                    <td><input class="cell-input mono" data-eq-id="${eq.id}" data-eq-field="tDesign" value="${esc(eq.tDesign)}" /></td>
                    <td><input class="cell-input" data-eq-id="${eq.id}" data-eq-field="fluid" value="${esc(eq.fluid)}" /></td>
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-eq="${eq.id}" title="Eliminar">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:20px;text-align:center;" class="muted">Sin equipos registrados.</div>`}
        </div>
      </div>

      <!-- Attendance / Sessions Log (OSHA 1910.119) -->
      <div class="card">
        <div class="card-header">
          <h3>Registro de Asistencia por Sesión de Taller (Attendance Log)</h3>
          <button type="button" class="btn btn-sm btn-primary" id="btn-add-ses">+ Registrar Sesión</button>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          ${(state.sessions || []).length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:120px;">Fecha</th>
                  <th style="width:70px;">Horas</th>
                  <th style="width:140px;">Nodos Cubiertos</th>
                  <th>Asistentes Presentes</th>
                  <th>Notas de Sesión</th>
                  <th style="width:42px;"></th>
                </tr>
              </thead>
              <tbody>
                ${state.sessions.map((ses) => `
                  <tr>
                    <td><input type="date" class="cell-input mono" data-ses-id="${ses.id}" data-ses-f="date" value="${esc(ses.date)}" /></td>
                    <td><input class="cell-input mono" data-ses-id="${ses.id}" data-ses-f="hours" value="${esc(ses.hours)}" placeholder="4" /></td>
                    <td><input class="cell-input mono" data-ses-id="${ses.id}" data-ses-f="nodesCovered" value="${esc(ses.nodesCovered)}" placeholder="N-01, N-02" /></td>
                    <td><input class="cell-input" data-ses-id="${ses.id}" data-ses-f="attendees" value="${esc(ses.attendees)}" placeholder="Nombres / Roles presentes..." /></td>
                    <td><input class="cell-input" data-ses-id="${ses.id}" data-ses-f="notes" value="${esc(ses.notes)}" /></td>
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-ses="${ses.id}">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:18px;text-align:center;" class="muted">Sin sesiones registradas. Documenta asistencia diaria para trazabilidad de auditoría PHA.</div>`}
        </div>
      </div>

      <!-- Previous Incidents (OSHA 1910.119(e)(3)(ii)) -->
      <div class="card">
        <div class="card-header">
          <h3>Incidentes Previos y Lecciones Aprendidas (OSHA 1910.119(e)(3)(ii))</h3>
          <button type="button" class="btn btn-sm btn-primary" id="btn-add-inc">+ Registrar Incidente</button>
        </div>
        <div class="card-body" style="padding:0;overflow-x:auto;">
          ${(state.previousIncidents || []).length ? `
            <table class="data-table" style="border:none;border-radius:0;">
              <thead>
                <tr>
                  <th style="width:115px;">Fecha</th>
                  <th style="width:140px;">Fuente</th>
                  <th style="min-width:180px;">Incidente / Near-Miss</th>
                  <th style="min-width:200px;">Lección Aprendida / Causa</th>
                  <th style="min-width:160px;">Cobertura en este Estudio</th>
                  <th style="width:42px;"></th>
                </tr>
              </thead>
              <tbody>
                ${state.previousIncidents.map((inc) => `
                  <tr>
                    <td><input type="date" class="cell-input mono" data-inc-id="${inc.id}" data-inc-f="date" value="${esc(inc.date)}" /></td>
                    <td><input class="cell-input" data-inc-id="${inc.id}" data-inc-f="source" value="${esc(inc.source)}" placeholder="Planta / CSB / CCPS" /></td>
                    <td><textarea class="cell-textarea" style="min-height:42px;" data-inc-id="${inc.id}" data-inc-f="title">${esc(inc.title)}</textarea></td>
                    <td><textarea class="cell-textarea" style="min-height:42px;" data-inc-id="${inc.id}" data-inc-f="lesson">${esc(inc.lesson)}</textarea></td>
                    <td><textarea class="cell-textarea" style="min-height:42px;" data-inc-id="${inc.id}" data-inc-f="relevance">${esc(inc.relevance)}</textarea></td>
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-inc="${inc.id}">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:18px;text-align:center;" class="muted">Sin incidentes previos cargados. Registra eventos de planta o boletines CSB relevantes.</div>`}
        </div>
      </div>
    `;

    // Bind Meta Fields
    ['name', 'facility', 'unit', 'client', 'revision', 'standard'].forEach((field) => {
      const el = container.querySelector(`#meta-${field}`);
      el.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => { s.meta[field] = el.value.trim(); }, { reason: 'meta' });
      });
    });

    // Client Logo Upload
    const logoInp = container.querySelector('#inp-logo-file');
    container.querySelector('#btn-logo-upload').addEventListener('click', () => logoInp.click());
    logoInp.addEventListener('change', () => {
      if (!logoInp.files || !logoInp.files[0]) return;
      const r = new FileReader();
      r.onload = () => {
        Pesimist.Store.mutate((s) => { s.meta.clientLogo = String(r.result || ''); });
        Pesimist.UI.toast('Logo de cliente guardado para reportes.');
      };
      r.readAsDataURL(logoInp.files[0]);
      logoInp.value = '';
    });
    const logoClr = container.querySelector('#btn-logo-clear');
    if (logoClr) {
      logoClr.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.meta.clientLogo = ''; });
      });
    }

    // Full Master / Demo / New Project buttons
    container.querySelector('#proj-btn-full').addEventListener('click', () => {
      if (confirm('¿Cargar la Suite Maestra Completa con los 10 Nodos con Diagramas P&ID + LOPA + BowTie + C&E + SIF?')) {
        Pesimist.Store.replaceProject(Pesimist.Schema.createFullBibliographyProject(), 'full_bib');
        Pesimist.UI.toast('Suite Maestra Completa (10 Nodos con Diagramas P&ID) cargada.');
      }
    });
    container.querySelector('#proj-btn-demo').addEventListener('click', () => {
      if (confirm('¿Reemplazar el proyecto actual con el Proyecto Demo de Pesimist? (Exporta tu JSON antes si deseas conservar cambios)')) {
        Pesimist.Store.replaceProject(Pesimist.Schema.createDemoProject(), 'demo');
        Pesimist.UI.toast('Proyecto Demo cargado.');
      }
    });
    container.querySelector('#proj-btn-new').addEventListener('click', () => {
      if (confirm('¿Crear un proyecto en blanco? Se perderán los datos no exportados en JSON.')) {
        Pesimist.Store.replaceProject(Pesimist.Schema.createEmptyProject(), 'new');
        Pesimist.UI.toast('Nuevo proyecto en blanco creado.');
      }
    });

    // P&IDs
    container.querySelector('#btn-add-pid').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        s.psi.pids.push({ id: Pesimist.Schema.uid('pid'), code: `PID-${s.psi.pids.length + 1}`, title: '', rev: 'Rev. 0' });
      });
    });
    container.querySelectorAll('[data-pid-id]').forEach((inp) => {
      inp.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = s.psi.pids.find((x) => x.id === inp.dataset.pidId);
          if (item) item[inp.dataset.pidField] = inp.value;
        }, { recordHistory: false });
      });
    });
    container.querySelectorAll('[data-del-pid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => {
          s.psi.pids = s.psi.pids.filter((x) => x.id !== btn.dataset.delPid);
        });
      });
    });

    // Team
    container.querySelector('#btn-add-member').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        s.team.push({ id: Pesimist.Schema.uid('tm'), name: '', role: 'Participante', discipline: '', company: '' });
      });
    });
    container.querySelectorAll('[data-tm-id]').forEach((inp) => {
      inp.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = s.team.find((x) => x.id === inp.dataset.tmId);
          if (item) item[inp.dataset.tmField] = inp.value;
        }, { recordHistory: false });
      });
    });
    container.querySelectorAll('[data-del-tm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => {
          s.team = s.team.filter((x) => x.id !== btn.dataset.delTm);
        });
      });
    });

    // Equipment
    container.querySelector('#btn-add-eq').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        s.psi.equipment.push({ id: Pesimist.Schema.uid('eq'), tag: '', name: '', type: '', pDesign: '', tDesign: '', fluid: '' });
      });
    });
    container.querySelectorAll('[data-eq-id]').forEach((inp) => {
      inp.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = s.psi.equipment.find((x) => x.id === inp.dataset.eqId);
          if (item) item[inp.dataset.eqField] = inp.value;
        }, { recordHistory: false });
      });
    });
    container.querySelectorAll('[data-del-eq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => {
          s.psi.equipment = s.psi.equipment.filter((x) => x.id !== btn.dataset.delEq);
        });
      });
    });

    // Sessions (Attendance Log)
    container.querySelector('#btn-add-ses').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!Array.isArray(s.sessions)) s.sessions = [];
        s.sessions.push({
          id: Pesimist.Schema.uid('ses'),
          date: new Date().toISOString().slice(0, 10),
          hours: '4',
          nodesCovered: '',
          attendees: (s.team || []).map((m) => m.name).filter(Boolean).join(', '),
          notes: ''
        });
      });
    });
    container.querySelectorAll('[data-ses-id]').forEach((inp) => {
      inp.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = (s.sessions || []).find((x) => x.id === inp.dataset.sesId);
          if (item) item[inp.dataset.sesF] = inp.value;
        }, { recordHistory: false, reason: 'silent_cell' });
      });
    });
    container.querySelectorAll('[data-del-ses]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.sessions = (s.sessions || []).filter((x) => x.id !== btn.dataset.delSes); });
      });
    });

    // Previous Incidents
    container.querySelector('#btn-add-inc').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!Array.isArray(s.previousIncidents)) s.previousIncidents = [];
        s.previousIncidents.push({
          id: Pesimist.Schema.uid('inc'),
          date: new Date().toISOString().slice(0, 10),
          source: 'Planta / Industria',
          title: '',
          lesson: '',
          relevance: ''
        });
      });
    });
    container.querySelectorAll('[data-inc-id]').forEach((inp) => {
      inp.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const item = (s.previousIncidents || []).find((x) => x.id === inp.dataset.incId);
          if (item) item[inp.dataset.incF] = inp.value;
        }, { recordHistory: false, reason: 'silent_cell' });
      });
    });
    container.querySelectorAll('[data-del-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => { s.previousIncidents = (s.previousIncidents || []).filter((x) => x.id !== btn.dataset.delInc); });
      });
    });
  }

  Pesimist.Modules.Project = { render };
})(window);
