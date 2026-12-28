/* ==========================================================================
   Pesimist — Main Application Controller & Module Router (v0.2.0)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  let currentRoute = 'home';

  const ROUTES = {
    home:       { render: (el) => Pesimist.Modules.Home.render(el), fullBleed: false, helpTopic: 'hazop' },
    dashboard:  { render: (el) => Pesimist.Modules.Dashboard.render(el), fullBleed: false, helpTopic: 'rbps' },
    project:    { render: (el) => Pesimist.Modules.Project.render(el), fullBleed: false, helpTopic: 'rbps' },
    riskMatrix: { render: (el) => Pesimist.Modules.RiskMatrix.render(el), fullBleed: false, helpTopic: 'rbps' },
    hazop:      { render: (el) => Pesimist.Modules.Hazop.render(el), fullBleed: true, helpTopic: 'hazop' },
    whatif:     { render: (el) => Pesimist.Modules.WhatIf.render(el), fullBleed: true, helpTopic: 'whatif' },
    lopa:       { render: (el) => Pesimist.Modules.Lopa.render(el), fullBleed: true, helpTopic: 'lopa' },
    actions:    { render: (el) => Pesimist.Modules.Actions.render(el), fullBleed: false, helpTopic: 'rbps' },
    compare:    { render: (el) => Pesimist.Modules.Compare.render(el), fullBleed: false, helpTopic: 'compare' },
    bowtie:     { render: (el) => Pesimist.Modules.BowTie.render(el), fullBleed: false, helpTopic: 'bowtie' },
    pidMarkup:  { render: (el) => Pesimist.Modules.PidMarkup.render(el), fullBleed: false, helpTopic: 'pidmarkup' },
    causeEffect:{ render: (el) => Pesimist.Modules.CauseEffect.render(el), fullBleed: false, helpTopic: 'ce' },
    sifCalc:    { render: (el) => Pesimist.Modules.SifCalc.render(el), fullBleed: false, helpTopic: 'sif' },
    screening:  { render: (el) => Pesimist.Modules.Screening.render(el), fullBleed: false, helpTopic: 'overpressure' },
    fmea:       { render: (el) => Pesimist.Modules.Fmea.render(el), fullBleed: false, helpTopic: 'fmea' },
    library:    { render: (el) => Pesimist.Modules.Library.render(el), fullBleed: false, helpTopic: 'hazop' },
    moc:        { render: (el) => Pesimist.Modules.Moc.render(el), fullBleed: false, helpTopic: 'rbps' },
    kpi754:     { render: (el) => Pesimist.Modules.Kpi754.render(el), fullBleed: false, helpTopic: 'rbps' },
    help:       { render: (el) => Pesimist.Modules.Help.render(el), fullBleed: false, helpTopic: 'hazop' }
  };

  function updateHeader() {
    const state = Pesimist.Store.getState();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    set('top-proj-name', state.meta.name || 'Sin título');
    set('top-proj-rev', state.meta.revision || 'Rev. 0');
    const saveEl = document.getElementById('top-save-status');
    const saveStatus = Pesimist.Store.getSaveStatus ? Pesimist.Store.getSaveStatus() : { ok: true };
    if (saveEl) {
      if (!saveStatus.ok) {
        saveEl.textContent = `⚠ ${saveStatus.error}`;
        saveEl.style.color = 'var(--status-danger)';
        saveEl.style.fontWeight = '700';
      } else {
        const dt = state.meta.updatedAt ? new Date(state.meta.updatedAt) : new Date();
        const prefix = (Pesimist.I18n && Pesimist.I18n.getLang() === 'en') ? 'Saved' : 'Guardado';
        saveEl.textContent = `${prefix} ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
        saveEl.style.color = '';
        saveEl.style.fontWeight = '';
      }
    }

    set('badge-hazop-count', String((state.modules.hazop.scenarios || []).length));
    set('badge-whatif-count', String((state.modules.whatif.scenarios || []).length));
    set('badge-lopa-count', String((state.modules.lopa.studies || []).length));
    set('badge-actions-count', String((state.actions || []).filter((a) => a.status !== 'Cerrada' && a.status !== 'Rechazada').length));
    set('badge-snap-count', String((state.snapshots || []).length));

    const undoBtn = document.getElementById('btn-undo');
    const redoBtn = document.getElementById('btn-redo');
    if (undoBtn) undoBtn.disabled = !Pesimist.Store.canUndo();
    if (redoBtn) redoBtn.disabled = !Pesimist.Store.canRedo();
  }

  function renderCurrentRoute() {
    const main = document.getElementById('main-content');
    const prevWrap = main.querySelector('.worksheet-table-wrap');
    const savedScrollTop = prevWrap ? prevWrap.scrollTop : 0;
    const savedScrollLeft = prevWrap ? prevWrap.scrollLeft : 0;

    const route = ROUTES[currentRoute] || ROUTES.hazop;
    main.classList.toggle('full-bleed', Boolean(route.fullBleed));

    document.querySelectorAll('.nav-item[data-route]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === currentRoute);
    });

    route.render(main);
    if (Pesimist.I18n) Pesimist.I18n.applyDynamicTranslations(main);
    const nextWrap = main.querySelector('.worksheet-table-wrap');
    if (nextWrap && (savedScrollTop || savedScrollLeft)) {
      nextWrap.scrollTop = savedScrollTop;
      nextWrap.scrollLeft = savedScrollLeft;
    }
    updateHeader();
  }

  function navigate(routeName) {
    if (!ROUTES[routeName]) return;
    currentRoute = routeName;
    renderCurrentRoute();
  }

  function openGlobalSearch() {
    const state = Pesimist.Store.getState();
    const { esc } = Pesimist.UI;
    const nodeMap = Object.fromEntries((state.modules.hazop.nodes || []).map((n) => [n.id, n]));

    const index = [];
    (state.modules.hazop.nodes || []).forEach((n) => {
      index.push({ type: 'Nodo HAZOP', badge: n.code, title: n.name, sub: `${n.designIntent} ${n.pids}`, route: 'hazop', nodeId: n.id });
    });
    (state.modules.hazop.scenarios || []).forEach((sc) => {
      const nd = nodeMap[sc.nodeId];
      index.push({
        type: 'HAZOP',
        badge: nd ? nd.code : 'HAZOP',
        title: sc.deviation,
        sub: `${sc.cause} | ${sc.consequence} | ${sc.causeInstrumentTag || ''} ${(sc.safeguards || []).map((g) => `${g.text} ${g.instrumentTag || ''}`).join(' ')}`,
        route: 'hazop',
        nodeId: sc.nodeId
      });
    });
    (state.modules.whatif.scenarios || []).forEach((sc) => {
      index.push({ type: 'What-If', badge: sc.category || 'W-I', title: sc.question, sub: `${sc.cause} | ${sc.consequence}`, route: 'whatif' });
    });
    (state.modules.lopa.studies || []).forEach((st) => {
      index.push({ type: 'LOPA / SIL', badge: st.code, title: st.title, sub: `${st.initiatingEvent} | ${st.ieInstrumentTag || ''} ${(st.ipls || []).map((i) => `${i.text} ${i.instrumentTag || ''}`).join(' ')}`, route: 'lopa' });
    });
    (state.actions || []).forEach((a) => {
      index.push({ type: 'Acción', badge: a.code, title: a.description, sub: `${a.owner} · ${a.status}`, route: 'actions' });
    });
    (state.psi.equipment || []).forEach((eq) => {
      index.push({ type: 'Equipo PSI', badge: eq.tag, title: eq.name, sub: `${eq.type} · ${eq.pDesign} · ${eq.fluid}`, route: 'project' });
    });

    Pesimist.UI.openModal({
      title: '🔍 Búsqueda Global en Pesimist (Ctrl+K)',
      large: true,
      bodyHtml: `
        <input id="gs-input" class="input" placeholder="Buscar por Tag (PT-101, V-101, PSV-101), desvío, causa, consecuencia, acción o nodo..." />
        <div id="gs-results" style="display:flex;flex-direction:column;gap:6px;max-height:380px;overflow-y:auto;"></div>
      `,
      footerHtml: `<button type="button" class="btn" id="gs-close">Cerrar (ESC)</button>`,
      onMount(backdrop, close) {
        const inp = backdrop.querySelector('#gs-input');
        const resEl = backdrop.querySelector('#gs-results');
        const draw = () => {
          const q = inp.value.trim().toLowerCase();
          const hits = index.filter((item) => !q || `${item.type} ${item.badge} ${item.title} ${item.sub}`.toLowerCase().includes(q)).slice(0, 30);
          resEl.innerHTML = hits.length ? hits.map((h, i) => `
            <button type="button" class="btn" data-gs-idx="${i}" style="justify-content:space-between;text-align:left;padding:8px 12px;height:auto;white-space:normal;">
              <div style="min-width:0;">
                <div class="row" style="margin-bottom:2px;">
                  <span class="badge mono" style="color:var(--accent-primary);">${esc(h.badge)}</span>
                  <span class="badge">${esc(h.type)}</span>
                  <strong>${esc((h.title || '').slice(0, 90))}</strong>
                </div>
                <div class="muted" style="font-size:11.5px;">${esc((h.sub || '').slice(0, 140))}</div>
              </div>
              <span class="mono muted">→</span>
            </button>
          `).join('') : `<div class="muted" style="text-align:center;padding:24px;">Sin resultados para "${esc(q)}".</div>`;

          resEl.querySelectorAll('[data-gs-idx]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const hit = hits[Number(btn.dataset.gsIdx)];
              if (hit.nodeId && Pesimist.Modules.Hazop.focusNode) Pesimist.Modules.Hazop.focusNode(hit.nodeId);
              close();
              navigate(hit.route);
            });
          });
        };
        inp.addEventListener('input', draw);
        backdrop.querySelector('#gs-close').addEventListener('click', close);
        draw();
        inp.focus();
      }
    });
  }

  function init() {
    Pesimist.Store.init();
    if (Pesimist.I18n) Pesimist.I18n.init();

    document.querySelectorAll('.nav-item[data-route]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });

    // Sidebar collapse toggle & Global Search
    const sbBtn = document.getElementById('btn-toggle-sidebar');
    if (sbBtn) {
      sbBtn.addEventListener('click', () => {
        document.querySelector('.app-shell').classList.toggle('sidebar-collapsed');
      });
    }
    const gsBtn = document.getElementById('btn-global-search');
    if (gsBtn) gsBtn.addEventListener('click', openGlobalSearch);

    // Contextual Help button in topbar
    const helpBtn = document.getElementById('btn-quick-help');
    if (helpBtn) {
      helpBtn.addEventListener('click', () => {
        const route = ROUTES[currentRoute] || ROUTES.hazop;
        Pesimist.Modules.Help.openContextualHelp(route.helpTopic || 'hazop');
      });
    }

    // Language toggle (ES / EN)
    const langBtn = document.getElementById('btn-lang');
    if (langBtn && Pesimist.I18n) {
      langBtn.addEventListener('click', () => {
        const next = Pesimist.I18n.toggleLang();
        renderCurrentRoute();
        Pesimist.UI.toast(next === 'en' ? 'Language switched to English.' : 'Idioma cambiado a Español.');
      });
    }

    // Theme & Live Custom CSS Modal
    const themeBtn = document.getElementById('btn-theme');
    themeBtn.addEventListener('click', () => {
      const curTheme = Pesimist.Store.getTheme();
      const curCss = Pesimist.Store.getCustomCss();
      const { esc } = Pesimist.UI;
      const themes = [
        { id: 'light',    name: '☀ Técnico Claro',          desc: 'Papel limpio, ideal uso diario' },
        { id: 'dark',     name: '☾ Sala de Control Oscuro', desc: 'Grafito profundo, baja fatiga' },
        { id: 'slate',    name: '⚙ Industrial Acero',       desc: 'Azul pizarra técnico' },
        { id: 'contrast', name: '◐ Alto Contraste (AAA)',   desc: 'Proyector / salas muy luminosas' },
        { id: 'warm',     name: '📜 Papel Cálido / Sepia',  desc: 'Talleres largos de 8 horas' }
      ];

      Pesimist.UI.openModal({
        title: '🎨 Temas Visuales y CSS Personalizado en Vivo',
        large: true,
        bodyHtml: `
          <div>
            <div style="font-weight:600;margin-bottom:8px;">1. Selecciona un Tema Base (aplicación instantánea):</div>
            <div class="grid-3">
              ${themes.map((th) => `
                <button type="button" class="btn ${th.id === curTheme ? 'btn-primary' : ''}" data-set-theme="${th.id}" style="flex-direction:column;align-items:flex-start;height:auto;padding:10px 12px;text-align:left;">
                  <strong>${th.name}</strong>
                  <span style="font-size:11px;opacity:0.8;font-weight:400;">${th.desc}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="field">
            <div class="row-between">
              <label for="custom-css-area">2. CSS Personalizado en Vivo (puedes sobreescribir cualquier variable <code>--accent-primary</code>, fuente o tamaño):</label>
              <div class="row">
                <button type="button" class="btn btn-sm" id="css-load-btn">📂 Cargar .css</button>
                <input type="file" id="css-load-file" accept=".css,text/css" style="display:none;" />
                <button type="button" class="btn btn-sm" id="css-clear-btn">Limpiar CSS</button>
              </div>
            </div>
            <textarea id="custom-css-area" class="textarea mono" style="min-height:150px;font-size:12px;" placeholder="/* Ejemplo: cambia el color principal y tamaño de letra al instante */\n:root {\n  --accent-primary: #0f766e;\n}\nbody {\n  font-size: 15px;\n}">${esc(curCss)}</textarea>
          </div>
        `,
        footerHtml: `<button type="button" class="btn btn-primary" id="th-close">Listo</button>`,
        onMount(backdrop, close) {
          const area = backdrop.querySelector('#custom-css-area');
          backdrop.querySelectorAll('[data-set-theme]').forEach((btn) => {
            btn.addEventListener('click', () => {
              Pesimist.Store.setTheme(btn.dataset.setTheme, true);
              backdrop.querySelectorAll('[data-set-theme]').forEach((b) => b.classList.toggle('btn-primary', b === btn));
            });
          });
          area.addEventListener('input', () => {
            Pesimist.Store.setCustomCss(area.value, true);
          });
          backdrop.querySelector('#css-clear-btn').addEventListener('click', () => {
            area.value = '';
            Pesimist.Store.setCustomCss('', true);
            Pesimist.UI.toast('CSS personalizado limpiado.');
          });
          const fInp = backdrop.querySelector('#css-load-file');
          backdrop.querySelector('#css-load-btn').addEventListener('click', () => fInp.click());
          fInp.addEventListener('change', () => {
            if (!fInp.files || !fInp.files[0]) return;
            const r = new FileReader();
            r.onload = () => {
              area.value = String(r.result || '');
              Pesimist.Store.setCustomCss(area.value, true);
              Pesimist.UI.toast('Hoja de estilos .css aplicada en vivo.');
            };
            r.readAsText(fInp.files[0]);
            fInp.value = '';
          });
          backdrop.querySelector('#th-close').addEventListener('click', close);
        }
      });
    });

    // Undo / Redo
    document.getElementById('btn-undo').addEventListener('click', () => {
      if (Pesimist.Store.undo()) Pesimist.UI.toast('Cambio deshecho.');
    });
    document.getElementById('btn-redo').addEventListener('click', () => {
      if (Pesimist.Store.redo()) Pesimist.UI.toast('Cambio rehecho.');
    });

    // Clear / Start from 0 button
    const clearBtn = document.getElementById('btn-clear-all');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const isEn = Pesimist.I18n && Pesimist.I18n.getLang() === 'en';
        const msg = isEn
          ? 'Clear everything currently loaded and start a blank project from 0? (Save JSON first if you want to keep your work)'
          : '¿Limpiar todo lo que estás viendo y empezar un proyecto en blanco desde 0? (Guarda tu JSON antes si querés conservar cambios)';
        if (confirm(msg)) {
          Pesimist.Store.replaceProject(Pesimist.Schema.createEmptyProject(), 'clear');
          Pesimist.UI.toast(isEn ? 'Workspace cleared — blank project ready.' : 'Espacio limpio — proyecto en blanco listo desde 0.');
        }
      });
    }

    // Export / Import .pesimist.json
    document.getElementById('btn-export-json').addEventListener('click', () => {
      const fname = Pesimist.ExportJson.exportProject(Pesimist.Store.getState());
      Pesimist.UI.toast(`Proyecto exportado: ${fname}`);
    });
    const importInput = document.getElementById('input-import-json');
    document.getElementById('btn-import-json').addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', async () => {
      if (!importInput.files || !importInput.files[0]) return;
      try {
        const raw = await Pesimist.ExportJson.readJsonFile(importInput.files[0]);
        const res = Pesimist.Schema.validateProject(raw);
        if (!res.ok) throw new Error(res.error);
        Pesimist.Store.replaceProject(res.data, 'import');
        Pesimist.UI.toast(`Proyecto cargado: ${res.data.meta.name}`);
      } catch (err) {
        Pesimist.UI.toast(`Error al importar: ${err.message}`, 4000);
      }
      importInput.value = '';
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { Pesimist.UI.closeModal(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openGlobalSearch();
        return;
      }
      if (e.key === 'F1') {
        e.preventDefault();
        const route = ROUTES[currentRoute] || ROUTES.hazop;
        Pesimist.Modules.Help.openContextualHelp(route.helpTopic || 'hazop');
        return;
      }
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName);
      if (!inInput && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) Pesimist.Store.redo(); else Pesimist.Store.undo();
      } else if (!inInput && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        Pesimist.Store.redo();
      }
    });

    Pesimist.Store.subscribe((_state, reason) => {
      if (reason === 'silent_cell' || reason === 'save_status') {
        updateHeader();
      } else {
        renderCurrentRoute();
      }
    });

    renderCurrentRoute();
  }

  Pesimist.App = { init, navigate };
  document.addEventListener('DOMContentLoaded', init);
})(window);
