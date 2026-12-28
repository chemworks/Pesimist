/* ==========================================================================
   Pesimist — What-If / Checklist Module (CCPS PHA)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let selectedSectionId = null;
  let searchQuery = '';
  let catFilter = 'all'; // 'all' | 'What-If' | 'Checklist' | 'high_ext'

  const STATUS_LABELS = {
    pendiente: 'Pendiente',
    en_taller: 'En taller',
    completado: 'Completado'
  };

  function openSectionModal(existing) {
    const isEdit = Boolean(existing);
    const state = Pesimist.Store.getState();
    const nextNum = state.modules.whatif.sections.length + 1;
    const sec = existing || {
      code: `WI-${String(nextNum).padStart(2, '0')}`,
      name: '',
      description: '',
      pids: '',
      status: 'pendiente'
    };
    const { esc } = Pesimist.UI;

    Pesimist.UI.openModal({
      title: isEdit ? `Editar Sección ${sec.code}` : 'Nueva Sección What-If / Checklist',
      bodyHtml: `
        <div class="grid-2">
          <div class="field">
            <label for="wi-code">Código</label>
            <input id="wi-code" class="input mono" value="${esc(sec.code)}" />
          </div>
          <div class="field">
            <label for="wi-status">Estado</label>
            <select id="wi-status" class="select">
              <option value="pendiente" ${sec.status === 'pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="en_taller" ${sec.status === 'en_taller' ? 'selected' : ''}>En taller</option>
              <option value="completado" ${sec.status === 'completado' ? 'selected' : ''}>Completado</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="wi-name">Nombre del Área / Subsistema / Tema</label>
          <input id="wi-name" class="input" value="${esc(sec.name)}" placeholder="Ej. Servicios Auxiliares / Factores Humanos / Parque de Tanques" />
        </div>
        <div class="field">
          <label for="wi-desc">Alcance / Descripción</label>
          <textarea id="wi-desc" class="textarea" placeholder="Describe qué equipos, operaciones o áreas cubre esta sesión...">${esc(sec.description)}</textarea>
        </div>
        <div class="field">
          <label for="wi-pids">P&amp;IDs / Planos de Referencia</label>
          <input id="wi-pids" class="input mono" value="${esc(sec.pids)}" placeholder="PID-100-001" />
        </div>
      `,
      footerHtml: `
        ${isEdit ? `<button type="button" class="btn btn-danger" id="wi-del" style="margin-right:auto;">Eliminar Sección</button>` : ''}
        <button type="button" class="btn" id="wi-cancel">Cancelar</button>
        <button type="button" class="btn btn-primary" id="wi-save">${isEdit ? 'Guardar' : 'Crear Sección'}</button>
      `,
      onMount(backdrop, close) {
        backdrop.querySelector('#wi-cancel').addEventListener('click', close);
        const delBtn = backdrop.querySelector('#wi-del');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            if (confirm(`¿Eliminar la sección ${sec.code} y todas sus preguntas What-If?`)) {
              Pesimist.Store.mutate((s) => {
                s.modules.whatif.sections = s.modules.whatif.sections.filter((x) => x.id !== sec.id);
                s.modules.whatif.scenarios = s.modules.whatif.scenarios.filter((x) => x.sectionId !== sec.id);
              });
              selectedSectionId = null;
              close();
              Pesimist.UI.toast(`Sección ${sec.code} eliminada.`);
            }
          });
        }
        backdrop.querySelector('#wi-save').addEventListener('click', () => {
          const name = backdrop.querySelector('#wi-name').value.trim();
          const code = backdrop.querySelector('#wi-code').value.trim() || `WI-${nextNum}`;
          if (!name) { Pesimist.UI.toast('Ingresa un nombre para la sección.'); return; }
          const payload = {
            code,
            name,
            description: backdrop.querySelector('#wi-desc').value.trim(),
            pids: backdrop.querySelector('#wi-pids').value.trim(),
            status: backdrop.querySelector('#wi-status').value
          };
          Pesimist.Store.mutate((s) => {
            if (isEdit) {
              const target = s.modules.whatif.sections.find((x) => x.id === sec.id);
              if (target) Object.assign(target, payload);
            } else {
              const newId = Pesimist.Schema.uid('wi_sec');
              s.modules.whatif.sections.push({ id: newId, ...payload });
              selectedSectionId = newId;
            }
          });
          close();
          Pesimist.UI.toast(isEdit ? `Sección ${code} actualizada.` : `Sección ${code} creada.`);
        });
      }
    });
  }

  function openTemplateModal(sectionId) {
    const templates = Pesimist.Libraries.whatIfTemplates;
    const { esc } = Pesimist.UI;

    Pesimist.UI.openModal({
      title: 'Cargar Plantilla Checklist / What-If (CCPS / API / OSHA)',
      large: true,
      bodyHtml: `
        <p class="muted" style="margin:0;">Selecciona una plantilla técnica para insertar sus preguntas disparadoras en la sección activa.</p>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${templates.map((tpl) => `
            <div class="card" style="margin:0;">
              <div class="card-header">
                <strong>${esc(tpl.name)}</strong>
                <button type="button" class="btn btn-sm btn-primary" data-load-tpl="${tpl.id}">+ Insertar ${tpl.items.length} preguntas</button>
              </div>
              <div class="card-body" style="padding:10px 14px;">
                <ul style="margin:0;padding-left:18px;font-size:12.5px;display:flex;flex-direction:column;gap:4px;">
                  ${tpl.items.map((it) => `<li><span class="badge" style="font-size:10px;margin-right:4px;">${esc(it.cat)}</span> ${esc(it.q)}</li>`).join('')}
                </ul>
              </div>
            </div>
          `).join('')}
        </div>
      `,
      footerHtml: `<button type="button" class="btn" id="tpl-close">Cerrar</button>`,
      onMount(backdrop, close) {
        backdrop.querySelector('#tpl-close').addEventListener('click', close);
        backdrop.querySelectorAll('[data-load-tpl]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const tpl = templates.find((t) => t.id === btn.dataset.loadTpl);
            if (!tpl) return;
            Pesimist.Store.mutate((s) => {
              tpl.items.forEach((it) => {
                s.modules.whatif.scenarios.push({
                  id: Pesimist.Schema.uid('wi'),
                  sectionId,
                  category: it.cat,
                  question: it.q,
                  cause: '',
                  consequence: '',
                  inherentRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
                  safeguards: [],
                  residualRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
                  requireLopa: false,
                  recommendations: '',
                  notes: ''
                });
              });
            });
            close();
            Pesimist.UI.toast(`Se insertaron ${tpl.items.length} preguntas de "${tpl.name}".`);
          });
        });
      }
    });
  }

  function openAddSafeguardModal(scenarioId) {
    Pesimist.UI.openSafeguardModal({
      onAdd(sg) {
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.whatif.scenarios.find((x) => x.id === scenarioId);
          if (sc) {
            if (!Array.isArray(sc.safeguards)) sc.safeguards = [];
            sc.safeguards.push(sg);
          }
        });
      }
    });
  }

  function openLinkOtherNodeModal(scenarioId) {
    Pesimist.UI.openLinkConsequenceModal({
      excludeId: scenarioId,
      onImport(cand) {
        let added = 0;
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.whatif.scenarios.find((x) => x.id === scenarioId);
          if (!sc) return;
          if (!Array.isArray(sc.safeguards)) sc.safeguards = [];
          const existingTexts = new Set(sc.safeguards.map((g) => g.text.trim().toLowerCase()));
          cand.safeguards.forEach((g) => {
            if (!existingTexts.has(g.text.trim().toLowerCase())) {
              sc.safeguards.push({
                ...JSON.parse(JSON.stringify(g)),
                id: Pesimist.Schema.uid('wsg'),
                sharedInstrument: false,
                importedFrom: `${cand.nodeCode} (${cand.origin})`
              });
              added++;
            }
          });
          sc.linkedConsequenceRef = `${cand.nodeCode} · ${cand.title}`;
        });
        Pesimist.UI.toast(`Relacionado con ${cand.nodeCode}: ${added} salvaguarda(s) importada(s).`);
      }
    });
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const { sections, scenarios } = state.modules.whatif;
    const matrix = state.riskMatrix;
    const { esc } = Pesimist.UI;

    if (!selectedSectionId || !sections.some((s) => s.id === selectedSectionId)) {
      selectedSectionId = sections.length ? sections[0].id : null;
    }
    const activeSec = sections.find((s) => s.id === selectedSectionId) || null;
    const secScenarios = activeSec ? scenarios.filter((sc) => sc.sectionId === activeSec.id) : [];

    const filtered = secScenarios.filter((sc) => {
      if (catFilter === 'What-If' && sc.category !== 'What-If') return false;
      if (catFilter === 'Checklist' && sc.category !== 'Checklist') return false;
      if (catFilter === 'high_ext') {
        const ev = Pesimist.RiskEngine.evaluateRisk(sc.residualRisk, matrix);
        if (ev.level !== 'high' && ev.level !== 'extreme') return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [sc.question, sc.cause, sc.consequence, sc.recommendations, ...(sc.safeguards || []).map((g) => g.text)].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    container.innerHTML = `
      <div class="hazop-workspace">
        <aside class="nodes-pane">
          <div class="nodes-pane-header">
            <strong style="font-size:13px;">Secciones What-If (${sections.length})</strong>
            <button type="button" class="btn btn-sm btn-primary" id="wi-add-sec">+ Sección</button>
          </div>
          <div class="nodes-list">
            ${sections.length ? sections.map((sec) => {
              const list = scenarios.filter((x) => x.sectionId === sec.id);
              const crit = list.filter((x) => {
                const ev = Pesimist.RiskEngine.evaluateRisk(x.residualRisk, matrix);
                return ev.level === 'high' || ev.level === 'extreme';
              }).length;
              return `
                <div class="node-card ${sec.id === selectedSectionId ? 'active' : ''}" data-sel-sec="${sec.id}">
                  <div class="node-card-top">
                    <span class="node-code">${esc(sec.code)}</span>
                    <span class="badge badge-status-${esc(sec.status)}">${esc(STATUS_LABELS[sec.status] || sec.status)}</span>
                  </div>
                  <div class="node-name">${esc(sec.name)}</div>
                  <div class="node-meta">
                    <span>${list.length} ítem${list.length === 1 ? '' : 's'}</span>
                    ${crit > 0 ? `<span style="color:var(--status-danger);font-weight:700;">${crit} Alto/Ext</span>` : `<span class="mono">${esc(sec.pids || 'Sin P&ID')}</span>`}
                  </div>
                </div>
              `;
            }).join('') : `
              <div class="empty-state" style="padding:24px 12px;">
                <h3>Sin secciones What-If</h3>
                <p>Crea una sección por subsistema o tema de seguridad.</p>
                <button type="button" class="btn btn-sm btn-primary" id="wi-add-sec-empty">+ Crear Sección</button>
              </div>
            `}
          </div>
        </aside>

        <section class="worksheet-pane">
          ${activeSec ? `
            <div class="worksheet-header">
              <div class="row-between">
                <div class="row" style="min-width:0;">
                  <span class="badge mono" style="font-size:12px;color:var(--accent-primary);">${esc(activeSec.code)}</span>
                  <h2 style="margin:0;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(activeSec.name)}</h2>
                </div>
                <div class="row">
                  <button type="button" class="btn btn-sm" id="wi-help-btn">? Guía What-If</button>
                  <button type="button" class="btn btn-sm" id="wi-tpl-btn">📋 Plantillas CCPS</button>
                  <button type="button" class="btn btn-sm" id="wi-edit-sec">Editar Sección</button>
                </div>
              </div>
              <div class="muted">${esc(activeSec.description || 'Sin descripción')} ${activeSec.pids ? `· P&ID: ${esc(activeSec.pids)}` : ''}</div>
            </div>

            <div class="worksheet-toolbar">
              <div class="row">
                <button type="button" class="btn btn-sm btn-primary" id="wi-add-q">+ Pregunta What-If</button>
                <button type="button" class="btn btn-sm" id="wi-add-chk">+ Ítem Checklist</button>
              </div>
              <div class="row">
                <input type="search" id="wi-search" class="input" style="width:200px;padding:5px 9px;font-size:12.5px;" placeholder="Buscar pregunta/causa..." value="${esc(searchQuery)}" />
                <select class="select" id="wi-filter" style="width:auto;padding:5px 8px;font-size:12.5px;">
                  <option value="all" ${catFilter === 'all' ? 'selected' : ''}>Todos (${secScenarios.length})</option>
                  <option value="What-If" ${catFilter === 'What-If' ? 'selected' : ''}>Solo What-If</option>
                  <option value="Checklist" ${catFilter === 'Checklist' ? 'selected' : ''}>Solo Checklist</option>
                  <option value="high_ext" ${catFilter === 'high_ext' ? 'selected' : ''}>Residual Alto / Extremo</option>
                </select>
              </div>
            </div>

            <div class="worksheet-table-wrap">
              ${filtered.length ? `
                <table class="data-table">
                  <thead>
                    <tr>
                      <th style="width:52px;">#</th>
                      <th style="min-width:210px;">Pregunta "¿Qué pasaría si...?" / Checklist</th>
                      <th style="min-width:170px;">Causa</th>
                      <th style="min-width:180px;">Consecuencia</th>
                      <th style="width:105px;">R. Inherente</th>
                      <th style="min-width:200px;">Salvaguardas / IPL</th>
                      <th style="width:105px;">R. Residual</th>
                      <th style="width:92px;text-align:center;">LOPA</th>
                      <th style="min-width:180px;">Recomendaciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filtered.map((sc, idx) => {
                      const inh = Pesimist.RiskEngine.evaluateRisk(sc.inherentRisk, matrix);
                      const res = Pesimist.RiskEngine.evaluateRisk(sc.residualRisk, matrix);
                      const sgs = Array.isArray(sc.safeguards) ? sc.safeguards : [];
                      const guardrails = Pesimist.RiskEngine.auditScenarioGuardrails(sc, matrix);
                      const linkedLopa = state.modules.lopa.studies.find((l) => l.sourceType === 'WHATIF' && l.sourceId === sc.id);
                      return `
                        <tr>
                          <td class="mono" style="text-align:center;">
                            <div style="font-weight:700;margin-bottom:4px;">${idx + 1}</div>
                            <span class="badge" style="font-size:9.5px;margin-bottom:4px;">${esc(sc.category === 'Checklist' ? 'CHK' : 'W-I')}</span>
                            <div style="display:flex;flex-direction:column;gap:3px;">
                              <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 4px;min-height:22px;" data-dup-wi="${sc.id}" title="Duplicar">⧉</button>
                              <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 4px;min-height:22px;color:var(--status-danger);" data-del-wi="${sc.id}" title="Eliminar">✕</button>
                            </div>
                          </td>
                          <td>
                            <textarea class="cell-textarea" style="font-weight:600;" data-wi-id="${sc.id}" data-wi-field="question" placeholder="¿Qué pasaría si...?">${esc(sc.question)}</textarea>
                            ${guardrails.map((al) => `<div style="margin-top:4px;padding:3px 6px;border-radius:4px;font-size:10.5px;line-height:1.25;" class="risk-${al.level}">⚠ ${esc(al.msg)}</div>`).join('')}
                          </td>
                          <td>
                            <textarea class="cell-textarea" data-wi-id="${sc.id}" data-wi-field="cause" placeholder="Causa probable...">${esc(sc.cause)}</textarea>
                            <input class="cell-input mono" style="font-size:11px;margin-top:2px;color:var(--text-muted);" data-wi-id="${sc.id}" data-wi-field="causeInstrumentTag" value="${esc(sc.causeInstrumentTag || '')}" placeholder="Tag inst. causa" />
                          </td>
                          <td>
                            <textarea class="cell-textarea" data-wi-id="${sc.id}" data-wi-field="consequence" placeholder="Consecuencia sin salvaguardas...">${esc(sc.consequence)}</textarea>
                            ${sc.linkedConsequenceRef ? `<div class="badge" style="margin-top:3px;font-size:10px;background:var(--accent-primary-soft);color:var(--accent-primary);border-color:transparent;">🔗 Vinculado: ${esc(sc.linkedConsequenceRef.slice(0, 42))}</div>` : ''}
                          </td>
                          <td style="text-align:center;">
                            <button type="button" class="risk-pill risk-${inh.level}" data-wi-risk="${sc.id}" data-risk-kind="inherentRisk">${esc(inh.assigned ? inh.badgeText : 'Evaluar')}</button>
                          </td>
                          <td>
                            <div class="chip-list">
                              ${sgs.map((g) => `
                                <div class="chip ${g.isIpl ? 'is-ipl' : ''}" style="${g.sharedInstrument ? 'border-color:var(--risk-ext-solid);background:var(--risk-ext-bg);' : ''}">
                                  <span>
                                    ${g.isIpl ? `<span class="chip-ipl-tag">IPL</span>` : ''}
                                    ${g.instrumentTag ? `<span class="badge mono" style="font-size:9.5px;padding:1px 4px;margin-right:3px;">${esc(g.instrumentTag)}</span>` : ''}
                                    ${g.sharedInstrument ? `<strong style="color:var(--risk-ext-fg);">[MISMO INST.] </strong>` : ''}
                                    ${esc(g.text)}
                                  </span>
                                  <button type="button" class="chip-remove" data-del-wsg="${g.id}" data-wsg-sc="${sc.id}">×</button>
                                </div>
                              `).join('')}
                              <div class="row" style="gap:4px;margin-top:2px;">
                                <button type="button" class="btn btn-sm" style="border-style:dashed;flex:1;" data-add-wsg="${sc.id}">+ Salvaguarda</button>
                                <button type="button" class="btn btn-sm" style="padding:4px 7px;" data-link-wsg="${sc.id}" title="Relacionar consecuencia y copiar salvaguardas de otro Nodo/What-If">🔗 Nodo</button>
                              </div>
                            </div>
                          </td>
                          <td style="text-align:center;">
                            <button type="button" class="risk-pill risk-${res.level}" data-wi-risk="${sc.id}" data-risk-kind="residualRisk">${esc(res.assigned ? res.badgeText : 'Evaluar')}</button>
                          </td>
                          <td style="text-align:center;">
                            <button type="button" class="btn btn-sm ${linkedLopa ? 'btn-primary' : ''}" data-wi-to-lopa="${sc.id}" title="Promover / Abrir en LOPA">
                              ${linkedLopa ? esc(linkedLopa.code) : '→ LOPA'}
                            </button>
                          </td>
                          <td><textarea class="cell-textarea" data-wi-id="${sc.id}" data-wi-field="recommendations" placeholder="Acciones recomendadas...">${esc(sc.recommendations)}</textarea></td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              ` : `
                <div class="empty-state">
                  <h3>Sin preguntas en esta sección</h3>
                  <p>Agrega una pregunta <strong>What-If</strong> o carga una <strong>Plantilla Checklist CCPS</strong> arriba.</p>
                </div>
              `}
            </div>
          ` : `
            <div class="empty-state" style="margin:40px;">
              <h3>Crea una Sección What-If / Checklist</h3>
              <p>Ideal para revisiones ágiles de servicios auxiliares, factores humanos, modificaciones (MOC) y Facility Siting.</p>
            </div>
          `}
        </section>
      </div>
    `;

    const addSec = container.querySelector('#wi-add-sec');
    if (addSec) addSec.addEventListener('click', () => openSectionModal(null));
    const addSecEmpty = container.querySelector('#wi-add-sec-empty');
    if (addSecEmpty) addSecEmpty.addEventListener('click', () => openSectionModal(null));

    container.querySelectorAll('[data-sel-sec]').forEach((el) => {
      el.addEventListener('click', () => { selectedSectionId = el.dataset.selSec; render(container); });
    });

    if (!activeSec) return;

    container.querySelector('#wi-help-btn').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('whatif'));
    container.querySelector('#wi-tpl-btn').addEventListener('click', () => openTemplateModal(activeSec.id));
    container.querySelector('#wi-edit-sec').addEventListener('click', () => openSectionModal(activeSec));

    const addItem = (category) => {
      Pesimist.Store.mutate((s) => {
        s.modules.whatif.scenarios.push({
          id: Pesimist.Schema.uid('wi'),
          sectionId: activeSec.id,
          category,
          question: category === 'What-If' ? '¿Qué pasaría si ' : '',
          cause: '',
          consequence: '',
          inherentRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
          safeguards: [],
          residualRisk: { P: 0, A: 0, E: 0, R: 0, F: '' },
          requireLopa: false,
          recommendations: '',
          notes: ''
        });
      });
    };
    container.querySelector('#wi-add-q').addEventListener('click', () => addItem('What-If'));
    container.querySelector('#wi-add-chk').addEventListener('click', () => addItem('Checklist'));

    const sInp = container.querySelector('#wi-search');
    sInp.addEventListener('input', () => {
      searchQuery = sInp.value;
      const pos = sInp.selectionStart;
      render(container);
      const next = container.querySelector('#wi-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    container.querySelector('#wi-filter').addEventListener('change', (e) => { catFilter = e.target.value; render(container); });

    container.querySelectorAll('[data-wi-id]').forEach((el) => {
      el.addEventListener('change', () => {
        const field = el.dataset.wiField;
        const affectsGuardrails = (field === 'causeInstrumentTag' || field === 'recommendations');
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.whatif.scenarios.find((x) => x.id === el.dataset.wiId);
          if (sc) sc[field] = field === 'causeInstrumentTag' ? el.value.trim().toUpperCase() : el.value;
        }, { reason: affectsGuardrails ? 'update' : 'silent_cell' });
      });
    });

    container.querySelectorAll('[data-dup-wi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => {
          const idx = s.modules.whatif.scenarios.findIndex((x) => x.id === btn.dataset.dupWi);
          if (idx >= 0) {
            const clone = JSON.parse(JSON.stringify(s.modules.whatif.scenarios[idx]));
            clone.id = Pesimist.Schema.uid('wi');
            s.modules.whatif.scenarios.splice(idx + 1, 0, clone);
          }
        });
        Pesimist.UI.toast('Escenario What-If duplicado.');
      });
    });

    container.querySelectorAll('[data-del-wi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('¿Eliminar este ítem What-If?')) {
          Pesimist.Store.mutate((s) => {
            s.modules.whatif.scenarios = s.modules.whatif.scenarios.filter((x) => x.id !== btn.dataset.delWi);
          });
        }
      });
    });

    container.querySelectorAll('[data-wi-risk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scId = btn.dataset.wiRisk;
        const kind = btn.dataset.riskKind;
        const sc = state.modules.whatif.scenarios.find((x) => x.id === scId);
        if (!sc) return;
        Pesimist.UI.openRiskPickerModal({
          title: kind === 'inherentRisk' ? 'Riesgo Inherente (What-If)' : 'Riesgo Residual (What-If)',
          currentRisk: sc[kind],
          matrix,
          onSave(nextRisk) {
            Pesimist.Store.mutate((s) => {
              const target = s.modules.whatif.scenarios.find((x) => x.id === scId);
              if (target) target[kind] = nextRisk;
            });
          }
        });
      });
    });

    container.querySelectorAll('[data-add-wsg]').forEach((btn) => {
      btn.addEventListener('click', () => openAddSafeguardModal(btn.dataset.addWsg));
    });
    container.querySelectorAll('[data-link-wsg]').forEach((btn) => {
      btn.addEventListener('click', () => openLinkOtherNodeModal(btn.dataset.linkWsg));
    });
    container.querySelectorAll('[data-del-wsg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Pesimist.Store.mutate((s) => {
          const sc = s.modules.whatif.scenarios.find((x) => x.id === btn.dataset.wsgSc);
          if (sc && Array.isArray(sc.safeguards)) sc.safeguards = sc.safeguards.filter((g) => g.id !== btn.dataset.delWsg);
        });
      });
    });

    container.querySelectorAll('[data-wi-to-lopa]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Pesimist.Modules.Lopa && Pesimist.Modules.Lopa.promoteScenario) {
          Pesimist.Modules.Lopa.promoteScenario('WHATIF', btn.dataset.wiToLopa);
        }
      });
    });
  }

  Pesimist.Modules.WhatIf = { render };
})(window);
