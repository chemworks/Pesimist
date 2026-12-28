/* ==========================================================================
   Pesimist — LOPA / SIL Module (CCPS LOPA & IEC 61511)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let selectedLopaId = null;

  function promoteScenario(sourceType, sourceId) {
    const state = Pesimist.Store.getState();
    const existing = state.modules.lopa.studies.find((l) => l.sourceType === sourceType && l.sourceId === sourceId);
    if (existing) {
      selectedLopaId = existing.id;
      Pesimist.App.navigate('lopa');
      return;
    }

    const srcList = sourceType === 'WHATIF' ? state.modules.whatif.scenarios : state.modules.hazop.scenarios;
    const sc = srcList.find((x) => x.id === sourceId);
    if (!sc) return;

    const inh = Pesimist.RiskEngine.evaluateRisk(sc.inherentRisk, state.riskMatrix);
    const sevLevel = inh.maxSeverity || 4;
    const sevObj = state.riskMatrix.severities.find((s) => s.level === sevLevel) || state.riskMatrix.severities[3];

    const newId = Pesimist.Schema.uid('lopa');
    const code = `LOPA-${String(state.modules.lopa.studies.length + 1).padStart(2, '0')}`;
    const ipls = (sc.safeguards || [])
      .filter((g) => g.isIpl || g.sharedInstrument)
      .map((g) => ({
        id: Pesimist.Schema.uid('lipl'),
        text: g.text,
        instrumentTag: g.instrumentTag || '',
        sharedInstrument: Boolean(g.sharedInstrument),
        pfd: Number(g.pfd) || 1e-1,
        iplType: g.iplType || 'other',
        enabled: !g.sharedInstrument
      }));

    Pesimist.Store.mutate((s) => {
      sc.requireLopa = true;
      s.modules.lopa.studies.push({
        id: newId,
        code,
        sourceType,
        sourceId,
        title: sourceType === 'WHATIF' ? (sc.question || 'Escenario What-If').slice(0, 90) : `${sc.deviation} — ${(sc.cause || '').slice(0, 60)}`,
        consequence: sc.consequence || '',
        severityLevel: sevLevel,
        targetFreq: sevObj ? sevObj.targetFreq : 1e-4,
        initiatingEvent: sc.cause || 'Evento iniciador',
        initiatingFreq: 1e-1,
        ieInstrumentTag: sc.causeInstrumentTag || '',
        ieConflict: '',
        modifiers: [],
        ipls,
        notes: ''
      });
    });

    selectedLopaId = newId;
    Pesimist.UI.toast(`Estudio ${code} creado desde ${sourceType}.`);
    Pesimist.App.navigate('lopa');
  }

  function createManualLopa() {
    const state = Pesimist.Store.getState();
    const newId = Pesimist.Schema.uid('lopa');
    const code = `LOPA-${String(state.modules.lopa.studies.length + 1).padStart(2, '0')}`;
    Pesimist.Store.mutate((s) => {
      s.modules.lopa.studies.push({
        id: newId,
        code,
        sourceType: 'MANUAL',
        sourceId: '',
        title: 'Nuevo Escenario LOPA',
        consequence: '',
        severityLevel: 4,
        targetFreq: 1e-4,
        initiatingEvent: 'Falla de lazo de control BPCS',
        initiatingFreq: 1e-1,
        ieConflict: 'bpcs',
        modifiers: [],
        ipls: [],
        notes: ''
      });
    });
    selectedLopaId = newId;
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const studies = state.modules.lopa.studies;
    const matrix = state.riskMatrix;
    const { esc } = Pesimist.UI;
    const { evaluateLopa, fmtSci } = Pesimist.RiskEngine;

    if (!selectedLopaId || !studies.some((l) => l.id === selectedLopaId)) {
      selectedLopaId = studies.length ? studies[0].id : null;
    }
    const active = studies.find((l) => l.id === selectedLopaId) || null;
    const res = active ? evaluateLopa(active) : null;

    container.innerHTML = `
      <div class="hazop-workspace">
        <aside class="nodes-pane">
          <div class="nodes-pane-header">
            <strong style="font-size:13px;">Estudios LOPA (${studies.length})</strong>
            <button type="button" class="btn btn-sm btn-primary" id="lp-add-manual">+ Nuevo</button>
          </div>
          <div class="nodes-list">
            ${studies.length ? studies.map((st) => {
              const ev = evaluateLopa(st);
              return `
                <div class="node-card ${st.id === selectedLopaId ? 'active' : ''}" data-sel-lopa="${st.id}">
                  <div class="node-card-top">
                    <span class="node-code">${esc(st.code)}</span>
                    <span class="risk-pill risk-${ev.silClass}" style="min-width:auto;padding:2px 7px;font-size:10.5px;cursor:default;">${esc(ev.silCode)}</span>
                  </div>
                  <div class="node-name">${esc(st.title)}</div>
                  <div class="node-meta">
                    <span>${esc(st.sourceType)}</span>
                    <span class="mono">RRF: ${fmtSci(ev.rrf)}</span>
                  </div>
                </div>
              `;
            }).join('') : `
              <div class="empty-state" style="padding:24px 12px;">
                <h3>Sin estudios LOPA</h3>
                <p>Promueve un escenario desde HAZOP o What-If con <strong>→ LOPA</strong> o crea uno manual.</p>
                <button type="button" class="btn btn-sm btn-primary" id="lp-add-empty">+ Nuevo LOPA</button>
              </div>
            `}
          </div>
        </aside>

        <section class="worksheet-pane" style="overflow-y:auto;">
          ${active ? `
            <div style="padding:18px 22px;display:flex;flex-direction:column;gap:16px;max-width:1180px;">
              <div class="row-between" style="flex-wrap:wrap;gap:10px;">
                <div class="row">
                  <span class="badge mono" style="color:var(--accent-primary);font-size:12px;">${esc(active.code)}</span>
                  <span class="badge">${esc(active.sourceType)}</span>
                  <input id="lp-title" class="input" style="font-weight:700;font-size:15px;min-width:340px;" value="${esc(active.title)}" />
                </div>
                <div class="row">
                  <button type="button" class="btn btn-sm" id="lp-to-sif" title="Crear lazo en Verificador Hardware SIF con este objetivo SIL">→ Verificar SIF</button>
                  <button type="button" class="btn btn-sm" id="lp-to-ce" title="Enviar este enclavamiento a la Matriz Causa–Efecto">→ Enviar a C&amp;E</button>
                  <button type="button" class="btn btn-sm" id="lp-help">? Guía LOPA / SIL</button>
                  <button type="button" class="btn btn-sm" id="lp-dup" title="Duplicar para simular alternativa y comparar">⧉ Clonar Alternativa</button>
                  <button type="button" class="btn btn-sm btn-danger" id="lp-del">Eliminar</button>
                </div>
              </div>

              <!-- Live KPI Result Strip -->
              <div class="grid-4">
                <div class="kpi-card">
                  <span class="kpi-label">Frecuencia No Mitigada</span>
                  <span class="kpi-value" style="font-size:20px;">${fmtSci(res.unmitigatedFreq)}</span>
                  <span class="kpi-sub">f_i (${fmtSci(res.fi)}) × mod (${fmtSci(res.modProduct)}) /año</span>
                </div>
                <div class="kpi-card">
                  <span class="kpi-label">Frecuencia Mitigada (f_C)</span>
                  <span class="kpi-value" style="font-size:20px;">${fmtSci(res.mitigatedFreq)}</span>
                  <span class="kpi-sub">∏PFD (${fmtSci(res.pfdProduct)}) · ${res.activeIplCount} IPLs activas</span>
                </div>
                <div class="kpi-card">
                  <span class="kpi-label">RRF Requerido vs Objetivo</span>
                  <span class="kpi-value" style="font-size:20px;">${res.rrf <= 1 ? '≤ 1' : fmtSci(res.rrf)}</span>
                  <span class="kpi-sub">f_obj: ${fmtSci(res.target)} /año (S${active.severityLevel})</span>
                </div>
                <div class="kpi-card" style="border-color:var(--border-strong);">
                  <span class="kpi-label">Asignación IEC 61511</span>
                  <div style="margin-top:4px;">
                    <span class="risk-pill risk-${res.silClass}" style="cursor:default;font-size:14px;padding:6px 12px;">${esc(res.silLabel)}</span>
                  </div>
                  <span class="kpi-sub">${res.pfdTarget ? `PFD SIF ≤ ${fmtSci(res.pfdTarget)}` : 'Cumple tolerabilidad'}</span>
                </div>
              </div>

              ${res.warnings.length ? `
                <div class="card" style="margin:0;border-color:var(--risk-high-solid);background:var(--risk-high-bg);">
                  <div class="card-body" style="padding:10px 14px;color:var(--risk-high-fg);font-size:12.5px;">
                    <strong>⚠ Auditoría de Reglas CCPS / IEC 61511:</strong>
                    <ul style="margin:4px 0 0;padding-left:18px;">
                      ${res.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}
                    </ul>
                  </div>
                </div>
              ` : ''}

              <!-- Consequence & Target + Initiating Event -->
              <div class="grid-2">
                <div class="card" style="margin:0;">
                  <div class="card-header"><h3>1. Consecuencia y Criterio de Tolerabilidad</h3></div>
                  <div class="card-body" style="display:flex;flex-direction:column;gap:10px;">
                    <div class="field">
                      <label>Descripción de la Consecuencia</label>
                      <textarea id="lp-cons" class="textarea">${esc(active.consequence)}</textarea>
                    </div>
                    <div class="grid-2">
                      <div class="field">
                        <label>Severidad (Matriz 5×5)</label>
                        <select id="lp-sev" class="select">
                          ${matrix.severities.map((s) => `<option value="${s.level}" ${Number(active.severityLevel) === s.level ? 'selected' : ''}>S${s.level} — ${esc(s.label)} (${fmtSci(s.targetFreq)}/año)</option>`).join('')}
                        </select>
                      </div>
                      <div class="field">
                        <label>Frecuencia Objetivo f_obj (/año)</label>
                        <input id="lp-target" class="input mono" value="${esc(active.targetFreq)}" />
                      </div>
                    </div>
                  </div>
                </div>

                <div class="card" style="margin:0;">
                  <div class="card-header"><h3>2. Evento Iniciador (f_i) — Tabla CCPS</h3></div>
                  <div class="card-body" style="display:flex;flex-direction:column;gap:10px;">
                    <div class="field">
                      <label>Cargar Preset CCPS (opcional)</label>
                      <select id="lp-ie-preset" class="select">
                        <option value="">— Seleccionar frecuencia estándar CCPS —</option>
                        ${Pesimist.Libraries.ccpsInitiatingEvents.map((e) => `<option value="${e.id}">[${fmtSci(e.freq)}/año] ${esc(e.label)}</option>`).join('')}
                      </select>
                    </div>
                    <div class="field">
                      <label>Descripción del Evento Iniciador</label>
                      <input id="lp-ie-text" class="input" value="${esc(active.initiatingEvent)}" />
                    </div>
                    <div class="grid-3">
                      <div class="field">
                        <label>Frecuencia f_i (/año)</label>
                        <input id="lp-ie-freq" class="input mono" value="${esc(active.initiatingFreq)}" />
                      </div>
                      <div class="field">
                        <label>Tag Inst. Causa</label>
                        <input id="lp-ie-tag" class="input mono" value="${esc(active.ieInstrumentTag || '')}" placeholder="Ej. PT-101" />
                      </div>
                      <div class="field">
                        <label>Tipo de causa (CCPS)</label>
                        <select id="lp-ie-conflict" class="select">
                          <option value="" ${!active.ieConflict ? 'selected' : ''}>General / Otro</option>
                          <option value="bpcs" ${active.ieConflict === 'bpcs' ? 'selected' : ''}>Falla de BPCS</option>
                          <option value="alarm" ${active.ieConflict === 'alarm' ? 'selected' : ''}>Error Humano</option>
                          <option value="mechanical" ${active.ieConflict === 'mechanical' ? 'selected' : ''}>Falla Mecánica</option>
                          <option value="utility" ${active.ieConflict === 'utility' ? 'selected' : ''}>Servicio Auxiliar</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Conditional Modifiers -->
              <div class="card" style="margin:0;">
                <div class="card-header">
                  <h3>3. Modificadores Condicionales (P_ignición, P_ocupación, P_fatalidad)</h3>
                  <div class="row">
                    <select id="lp-mod-preset" class="select" style="width:auto;max-width:340px;padding:4px 8px;font-size:12px;">
                      <option value="">+ Agregar preset CCPS...</option>
                      ${Pesimist.Libraries.ccpsConditionalModifiers.map((m, i) => `<option value="${i}">[${m.prob}] ${esc(m.label)}</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-sm" id="lp-add-mod">+ Personalizado</button>
                  </div>
                </div>
                <div class="card-body" style="padding:0;">
                  ${(active.modifiers || []).length ? `
                    <table class="data-table" style="border:none;border-radius:0;">
                      <thead><tr><th>Modificador Condicional</th><th style="width:140px;">Probabilidad (0–1)</th><th style="width:42px;"></th></tr></thead>
                      <tbody>
                        ${active.modifiers.map((m) => `
                          <tr>
                            <td><input class="cell-input" data-mod-id="${m.id}" data-mod-f="label" value="${esc(m.label)}" /></td>
                            <td><input class="cell-input mono" data-mod-id="${m.id}" data-mod-f="prob" value="${esc(m.prob)}" /></td>
                            <td><button type="button" class="btn btn-ghost btn-icon" data-del-mod="${m.id}">✕</button></td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  ` : `<div style="padding:14px;text-align:center;" class="muted">Sin modificadores condicionales (factor = 1.0 conservador).</div>`}
                </div>
              </div>

              <!-- IPLs -->
              <div class="card" style="margin:0;">
                <div class="card-header">
                  <h3>4. Capas de Protección Independientes (IPLs) — Reglas CCPS</h3>
                  <div class="row">
                    <select id="lp-ipl-preset" class="select" style="width:auto;max-width:340px;padding:4px 8px;font-size:12px;">
                      <option value="">+ Agregar IPL de biblioteca CCPS...</option>
                      ${Pesimist.Libraries.defaultSafeguards.filter((g) => g.isIpl).map((g) => `<option value="${g.id}">[PFD ${g.pfd}] ${esc(g.text)}</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-sm btn-primary" id="lp-add-ipl">+ IPL Manual</button>
                  </div>
                </div>
                <div class="card-body" style="padding:0;">
                  ${(active.ipls || []).length ? `
                    <table class="data-table" style="border:none;border-radius:0;">
                      <thead>
                        <tr>
                          <th style="width:54px;text-align:center;">Activa</th>
                          <th>Descripción de la Capa de Protección Independiente</th>
                          <th style="width:115px;">Tag Inst.</th>
                          <th style="width:125px;">Tipo IPL</th>
                          <th style="width:110px;">PFD</th>
                          <th style="width:42px;"></th>
                        </tr>
                      </thead>
                      <tbody>
                        ${active.ipls.map((ipl) => {
                          const isExcluded = (res.excludedIds || []).includes(ipl.id);
                          return `
                          <tr style="${ipl.enabled === false ? 'opacity:0.5;' : ''}${isExcluded ? 'background:var(--risk-ext-bg);' : ''}">
                            <td style="text-align:center;"><input type="checkbox" data-ipl-en="${ipl.id}" ${ipl.enabled !== false ? 'checked' : ''} title="Activar/Desactivar para análisis de sensibilidad" /></td>
                            <td>
                              <input class="cell-input" data-ipl-id="${ipl.id}" data-ipl-f="text" value="${esc(ipl.text)}" />
                              ${isExcluded ? `<div style="font-size:10.5px;font-weight:700;color:var(--risk-ext-fg);padding:2px 6px;">⛔ EXCLUIDA DEL CÁLCULO (Causa Común · PFD efectivo = 1.0)</div>` : ''}
                            </td>
                            <td><input class="cell-input mono" data-ipl-id="${ipl.id}" data-ipl-f="instrumentTag" value="${esc(ipl.instrumentTag || '')}" placeholder="Ej. PT-102" /></td>
                            <td>
                              <select class="cell-select" data-ipl-id="${ipl.id}" data-ipl-f="iplType">
                                <option value="bpcs" ${ipl.iplType === 'bpcs' ? 'selected' : ''}>BPCS</option>
                                <option value="alarm" ${ipl.iplType === 'alarm' ? 'selected' : ''}>Alarma + Op.</option>
                                <option value="relief" ${ipl.iplType === 'relief' ? 'selected' : ''}>Alivio (PSV/RD)</option>
                                <option value="sis" ${ipl.iplType === 'sis' ? 'selected' : ''}>SIF / SIS</option>
                                <option value="passive" ${ipl.iplType === 'passive' ? 'selected' : ''}>Pasiva / Diseño</option>
                                <option value="mitigation" ${ipl.iplType === 'mitigation' ? 'selected' : ''}>Mitigación</option>
                                <option value="other" ${(!ipl.iplType || ipl.iplType === 'other') ? 'selected' : ''}>Otra</option>
                              </select>
                            </td>
                            <td><input class="cell-input mono" data-ipl-id="${ipl.id}" data-ipl-f="pfd" value="${esc(ipl.pfd)}" /></td>
                            <td><button type="button" class="btn btn-ghost btn-icon" data-del-ipl="${ipl.id}">✕</button></td>
                          </tr>
                        `; }).join('')}
                      </tbody>
                    </table>
                  ` : `<div style="padding:16px;text-align:center;" class="muted">Sin IPLs acreditadas. Agrega capas independientes desde la biblioteca CCPS.</div>`}
                </div>
              </div>

              <div class="card" style="margin:0;">
                <div class="card-header"><h3>Notas Técnicas y Conclusión LOPA</h3></div>
                <div class="card-body">
                  <textarea id="lp-notes" class="textarea" placeholder="Documenta supuestos, verificación de independencia y requerimientos de SRS/SIF...">${esc(active.notes || '')}</textarea>
                </div>
              </div>
            </div>
          ` : `
            <div class="empty-state" style="margin:40px;">
              <h3>Selecciona o crea un Estudio LOPA</h3>
              <p>Calcula frecuencias mitigadas, valida reglas de independencia CCPS y asigna niveles SIL (IEC 61511).</p>
            </div>
          `}
        </section>
      </div>
    `;

    const addManual = container.querySelector('#lp-add-manual');
    if (addManual) addManual.addEventListener('click', createManualLopa);
    const addEmpty = container.querySelector('#lp-add-empty');
    if (addEmpty) addEmpty.addEventListener('click', createManualLopa);

    container.querySelectorAll('[data-sel-lopa]').forEach((el) => {
      el.addEventListener('click', () => { selectedLopaId = el.dataset.selLopa; render(container); });
    });

    if (!active) return;

    const patchActive = (fn, silent = false) => {
      Pesimist.Store.mutate((s) => {
        const target = s.modules.lopa.studies.find((x) => x.id === active.id);
        if (target) fn(target);
      }, { reason: silent ? 'silent_cell' : 'update' });
    };

    container.querySelector('#lp-to-sif').addEventListener('click', () => {
      const targetSil = res.silCode === 'SIL 3' || res.silCode === '> SIL 3' ? 3 : res.silCode === 'SIL 2' ? 2 : 1;
      Pesimist.Store.mutate((s) => {
        if (!s.modules.sif) s.modules.sif = { loops: [] };
        s.modules.sif.loops.unshift({
          id: Pesimist.Schema.uid('sif'),
          tag: `SIF-${active.code} (${active.ieInstrumentTag || 'Lazo'})`,
          lopaRef: active.code,
          targetSil,
          testIntervalYears: 1,
          beta: 0.05,
          sensor:  { desc: `Transmisor dedicado (independiente de ${active.ieInstrumentTag || 'BPCS'})`, arch: targetSil >= 2 ? '1oo2' : '1oo1', lambdaDu: 5e-7 },
          logic:   { desc: 'PLC de Seguridad SIS (SIL 3 cert.)', arch: '1oo1', lambdaDu: 1e-7 },
          finalEl: { desc: 'Válvula de corte rápido XV + solenoide', arch: '1oo1', lambdaDu: 1.2e-6 }
        });
      });
      Pesimist.UI.toast(`Lazo SIF creado desde ${active.code} con objetivo SIL ${targetSil}.`);
      Pesimist.App.navigate('sifCalc');
    });
    container.querySelector('#lp-to-ce').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!s.modules.causeEffect) s.modules.causeEffect = { causes: [], effects: [], grid: {} };
        s.modules.causeEffect.causes.push({
          id: Pesimist.Schema.uid('ce_c'),
          tag: active.code,
          desc: active.title,
          type: `SIS (${res.silCode})`
        });
      });
      Pesimist.UI.toast(`Causa "${active.code}" enviada a Matriz Causa–Efecto.`);
      Pesimist.App.navigate('causeEffect');
    });
    container.querySelector('#lp-help').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('lopa'));
    container.querySelector('#lp-dup').addEventListener('click', () => {
      const newId = Pesimist.Schema.uid('lopa');
      Pesimist.Store.mutate((s) => {
        const clone = JSON.parse(JSON.stringify(active));
        clone.id = newId;
        clone.code = `${active.code}-ALT`;
        clone.title = `${active.title} (Alternativa)`;
        s.modules.lopa.studies.push(clone);
      });
      selectedLopaId = newId;
      Pesimist.UI.toast('Alternativa LOPA clonada. Modifica IPLs y compárala en el Comparador.');
    });
    container.querySelector('#lp-del').addEventListener('click', () => {
      if (confirm(`¿Eliminar el estudio ${active.code}?`)) {
        Pesimist.Store.mutate((s) => {
          s.modules.lopa.studies = s.modules.lopa.studies.filter((x) => x.id !== active.id);
        });
        selectedLopaId = null;
      }
    });

    container.querySelector('#lp-title').addEventListener('change', (e) => patchActive((t) => { t.title = e.target.value; }));
    container.querySelector('#lp-cons').addEventListener('change', (e) => patchActive((t) => { t.consequence = e.target.value; }, true));
    container.querySelector('#lp-notes').addEventListener('change', (e) => patchActive((t) => { t.notes = e.target.value; }, true));
    container.querySelector('#lp-sev').addEventListener('change', (e) => {
      const lvl = Number(e.target.value);
      const sevObj = matrix.severities.find((s) => s.level === lvl);
      patchActive((t) => {
        t.severityLevel = lvl;
        if (sevObj) t.targetFreq = sevObj.targetFreq;
      });
    });
    container.querySelector('#lp-target').addEventListener('change', (e) => {
      const v = Number(e.target.value);
      if (!isNaN(v) && v > 0) patchActive((t) => { t.targetFreq = v; });
    });

    container.querySelector('#lp-ie-preset').addEventListener('change', (e) => {
      const ie = Pesimist.Libraries.ccpsInitiatingEvents.find((x) => x.id === e.target.value);
      if (!ie) return;
      patchActive((t) => {
        t.initiatingEvent = ie.label;
        t.initiatingFreq = ie.freq;
        t.ieConflict = ie.iplConflict || '';
      });
    });
    container.querySelector('#lp-ie-text').addEventListener('change', (e) => patchActive((t) => { t.initiatingEvent = e.target.value; }, true));
    container.querySelector('#lp-ie-freq').addEventListener('change', (e) => {
      const v = Number(e.target.value);
      if (!isNaN(v) && v >= 0) patchActive((t) => { t.initiatingFreq = v; });
    });
    container.querySelector('#lp-ie-tag').addEventListener('change', (e) => patchActive((t) => { t.ieInstrumentTag = e.target.value.trim().toUpperCase(); }));
    container.querySelector('#lp-ie-conflict').addEventListener('change', (e) => patchActive((t) => { t.ieConflict = e.target.value; }));

    // Modifiers
    container.querySelector('#lp-mod-preset').addEventListener('change', (e) => {
      if (e.target.value === '') return;
      const preset = Pesimist.Libraries.ccpsConditionalModifiers[Number(e.target.value)];
      if (preset) {
        patchActive((t) => { t.modifiers.push({ id: Pesimist.Schema.uid('mod'), label: preset.label, prob: preset.prob }); });
      }
    });
    container.querySelector('#lp-add-mod').addEventListener('click', () => {
      patchActive((t) => { t.modifiers.push({ id: Pesimist.Schema.uid('mod'), label: 'Modificador condicional', prob: 0.5 }); });
    });
    container.querySelectorAll('[data-mod-id]').forEach((el) => {
      el.addEventListener('change', () => {
        patchActive((t) => {
          const m = t.modifiers.find((x) => x.id === el.dataset.modId);
          if (!m) return;
          if (el.dataset.modF === 'prob') {
            const v = Number(el.value);
            if (!isNaN(v) && v > 0 && v <= 1) m.prob = v;
          } else {
            m.label = el.value;
          }
        });
      });
    });
    container.querySelectorAll('[data-del-mod]').forEach((btn) => {
      btn.addEventListener('click', () => patchActive((t) => { t.modifiers = t.modifiers.filter((x) => x.id !== btn.dataset.delMod); }));
    });

    // IPLs
    container.querySelector('#lp-ipl-preset').addEventListener('change', (e) => {
      const g = Pesimist.Libraries.defaultSafeguards.find((x) => x.id === e.target.value);
      if (g) {
        patchActive((t) => {
          t.ipls.push({ id: Pesimist.Schema.uid('lipl'), text: g.text, pfd: g.pfd, iplType: g.iplType || 'other', enabled: true });
        });
      }
    });
    container.querySelector('#lp-add-ipl').addEventListener('click', () => {
      patchActive((t) => {
        t.ipls.push({ id: Pesimist.Schema.uid('lipl'), text: 'Nueva Capa de Protección Independiente', pfd: 1e-1, iplType: 'other', enabled: true });
      });
    });
    container.querySelectorAll('[data-ipl-en]').forEach((chk) => {
      chk.addEventListener('change', () => {
        patchActive((t) => {
          const ipl = t.ipls.find((x) => x.id === chk.dataset.iplEn);
          if (ipl) ipl.enabled = chk.checked;
        });
      });
    });
    container.querySelectorAll('[data-ipl-id]').forEach((el) => {
      el.addEventListener('change', () => {
        patchActive((t) => {
          const ipl = t.ipls.find((x) => x.id === el.dataset.iplId);
          if (!ipl) return;
          if (el.dataset.iplF === 'pfd') {
            const v = Number(el.value.replace(',', '.'));
            if (!isNaN(v) && v > 0 && v <= 1) ipl.pfd = v;
          } else if (el.dataset.iplF === 'instrumentTag') {
            const cleanTag = el.value.trim().toUpperCase();
            ipl.instrumentTag = cleanTag;
            // R2-02 fix: clear manual sharedInstrument lock when user assigns a different independent tag
            if (cleanTag && cleanTag !== (t.ieInstrumentTag || '').trim().toUpperCase()) {
              ipl.sharedInstrument = false;
            }
          } else {
            ipl[el.dataset.iplF] = el.value;
          }
        });
      });
    });
    container.querySelectorAll('[data-del-ipl]').forEach((btn) => {
      btn.addEventListener('click', () => patchActive((t) => { t.ipls = t.ipls.filter((x) => x.id !== btn.dataset.delIpl); }));
    });
  }

  Pesimist.Modules.Lopa = { render, promoteScenario };
})(window);
