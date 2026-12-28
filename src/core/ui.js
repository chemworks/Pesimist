/* ==========================================================================
   Pesimist — Shared UI Utilities (Escaping, Toasts, Modal, 5x5 Risk Picker)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(message, duration = 2600) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, duration);
  }

  function openModal({ title, bodyHtml, footerHtml = '', large = false, onMount = null }) {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.remove('hidden');
    backdrop.innerHTML = `
      <div class="modal-dialog ${large ? 'modal-lg' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-header">
          <h3>${esc(title)}</h3>
          <button type="button" class="btn btn-ghost btn-icon" id="modal-close-x" aria-label="Cerrar">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    `;
    const close = () => closeModal();
    backdrop.querySelector('#modal-close-x').addEventListener('click', close);
    backdrop.onclick = (e) => { if (e.target === backdrop) close(); };
    if (typeof onMount === 'function') onMount(backdrop, close);
    if (Pesimist.I18n) Pesimist.I18n.applyDynamicTranslations(backdrop);
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) {
      backdrop.classList.add('hidden');
      backdrop.innerHTML = '';
    }
  }

  /**
   * Reusable 5x5 Risk Picker Modal (P, A, E, R + Frequency)
   */
  function openRiskPickerModal({ title, currentRisk, matrix, onSave }) {
    const draft = {
      P: Number((currentRisk && currentRisk.P) || 0),
      A: Number((currentRisk && currentRisk.A) || 0),
      E: Number((currentRisk && currentRisk.E) || 0),
      R: Number((currentRisk && currentRisk.R) || 0),
      F: (currentRisk && currentRisk.F) || ''
    };

    const renderBody = () => {
      const ev = Pesimist.RiskEngine.evaluateRisk(draft, matrix);
      const receptorRows = Pesimist.Libraries.receptors.map((rec) => {
        const val = draft[rec.key];
        const sevObj = matrix.severities.find((s) => s.level === val);
        return `
          <div class="field">
            <label>${esc(rec.full)} (${rec.key})</label>
            <select class="select" data-rec="${rec.key}">
              <option value="0">— No aplica (0) —</option>
              ${matrix.severities.map((s) => `
                <option value="${s.level}" ${val === s.level ? 'selected' : ''}>
                  ${s.level} — ${esc(s.label)}: ${esc(s[rec.key])}
                </option>
              `).join('')}
            </select>
            ${sevObj ? `<span class="muted">${esc(sevObj[rec.key])}</span>` : ''}
          </div>
        `;
      }).join('');

      // Mini visual 5x5 grid (Severity 5 at top down to 1)
      const gridRows = [...matrix.severities].reverse().map((s) => {
        const sIdx = s.level - 1;
        return `
          <tr>
            <th style="text-align:left;white-space:nowrap;">S${s.level} · ${esc(s.label)}</th>
            ${matrix.frequencies.map((f, fIdx) => {
              const lvl = matrix.grid[sIdx][fIdx];
              const isSelected = ev.assigned && ev.maxSeverity === s.level && ev.freqCode === f.code;
              return `
                <td class="matrix-cell risk-${lvl} ${isSelected ? 'selected' : ''}"
                    data-pick-s="${s.level}" data-pick-f="${f.code}"
                    title="Clic para seleccionar Severidad ${s.level} y Frecuencia ${f.code}">
                  ${s.level}${f.code}
                </td>
              `;
            }).join('')}
          </tr>
        `;
      }).join('');

      return `
        <div class="row-between" style="background:var(--bg-surface-alt);padding:10px 14px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
          <div>
            <div class="muted">Resultado calculado (receptor más crítico: <strong>${ev.receptor || '—'}</strong>)</div>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">
              ${ev.assigned ? esc(matrix.levels[ev.level].action) : 'Selecciona al menos una severidad (P/A/E/R) y una frecuencia.'}
            </div>
          </div>
          <span class="risk-pill risk-${ev.level}" style="cursor:default;min-width:118px;">${esc(ev.assigned ? ev.badgeText : 'Sin evaluar')}</span>
        </div>

        <div class="grid-2">${receptorRows}</div>

        <div class="field">
          <label>Frecuencia / Probabilidad (F)</label>
          <select class="select" id="rp-freq">
            <option value="">— Seleccionar frecuencia —</option>
            ${matrix.frequencies.map((f) => `
              <option value="${f.code}" ${draft.F === f.code ? 'selected' : ''}>
                ${f.code} — ${esc(f.label)} (${esc(f.desc)})
              </option>
            `).join('')}
          </select>
        </div>

        <div>
          <div class="muted" style="margin-bottom:6px;">Referencia rápida 5×5 (clic en una celda ajusta Frecuencia y Severidad P si no hay otra mayor):</div>
          <table class="matrix-table">
            <thead>
              <tr>
                <th>Severidad \\ Frecuencia</th>
                ${matrix.frequencies.map((f) => `<th>${f.code}<br><span style="font-weight:400;font-size:10px;">${esc(f.label)}</span></th>`).join('')}
              </tr>
            </thead>
            <tbody>${gridRows}</tbody>
          </table>
        </div>
      `;
    };

    openModal({
      title: title || 'Evaluar Riesgo (Matriz 5×5)',
      large: true,
      bodyHtml: `<div id="rp-container" style="display:flex;flex-direction:column;gap:14px;">${renderBody()}</div>`,
      footerHtml: `
        <button type="button" class="btn btn-ghost" id="rp-clear">Limpiar</button>
        <button type="button" class="btn" id="rp-cancel">Cancelar</button>
        <button type="button" class="btn btn-primary" id="rp-save">Aplicar Riesgo</button>
      `,
      onMount(backdrop, close) {
        const container = backdrop.querySelector('#rp-container');
        const rebind = () => {
          container.innerHTML = renderBody();
          container.querySelectorAll('select[data-rec]').forEach((sel) => {
            sel.addEventListener('change', () => {
              draft[sel.dataset.rec] = Number(sel.value);
              rebind();
            });
          });
          const fSel = container.querySelector('#rp-freq');
          if (fSel) {
            fSel.addEventListener('change', () => {
              draft.F = fSel.value;
              rebind();
            });
          }
          container.querySelectorAll('[data-pick-s]').forEach((cell) => {
            cell.addEventListener('click', () => {
              const s = Number(cell.dataset.pickS);
              const f = cell.dataset.pickF;
              draft.F = f;
              const currentMax = Math.max(draft.P, draft.A, draft.E, draft.R);
              if (currentMax !== s) {
                draft.P = s;
              }
              rebind();
            });
          });
        };
        rebind();

        backdrop.querySelector('#rp-clear').addEventListener('click', () => {
          draft.P = 0; draft.A = 0; draft.E = 0; draft.R = 0; draft.F = '';
          rebind();
        });
        backdrop.querySelector('#rp-cancel').addEventListener('click', close);
        backdrop.querySelector('#rp-save').addEventListener('click', () => {
          onSave({ ...draft });
          close();
        });
      }
    });
  }

  /**
   * Unified Safeguard / IPL Modal (HAZOP & What-If)
   * Includes plain-Spanish explanation of IPL, PFD, and live Risk Reduction preview.
   */
  function openSafeguardModal({ onAdd }) {
    const state = Pesimist.Store.getState();
    const lib = (state.libraries && state.libraries.safeguards) || Pesimist.Libraries.defaultSafeguards;

    const TYPE_INFO = {
      alarm:      { name: 'Alarma DCS + Operador (>10 min)', defaultPfd: '0.1',   reduces: 'Frecuencia', note: 'Requiere transmisor independiente y >10–15 min de tiempo de respuesta humana.' },
      relief:     { name: 'Válvula de Seguridad (PSV) / Disco Ruptura', defaultPfd: '0.01',  reduces: 'Frecuencia', note: 'Debe estar dimensionada para este escenario (API 520/521) y con bloqueo abierto (LO).' },
      sis:        { name: 'Shutdown / Enclavamiento SIS (SIF)', defaultPfd: '0.01',  reduces: 'Frecuencia', note: 'Sensor, PLC de seguridad y válvula de corte independientes del BPCS.' },
      bpcs:       { name: 'Lazo de Control Básico (BPCS)', defaultPfd: '0.1',   reduces: 'Frecuencia', note: 'Máximo 1 crédito BPCS por escenario y nunca si BPCS es la causa iniciadora.' },
      passive:    { name: 'Barrera Pasiva / Dique / Diseño Mecánico', defaultPfd: '0.01',  reduces: 'Frecuencia / Mitigación', note: 'No requiere energía ni acción humana; un dique puede mitigar escalamiento ambiental.' },
      mitigation: { name: 'Mitigación Activa (Diluvio / F&G + ESD)', defaultPfd: '0.1',   reduces: 'Escalamiento / Exposición', note: 'Actúa después de la fuga para limitar consecuencias o ignición.' },
      mechanical: { name: 'Protección Mecánica (Check Valve / Arrestallamas)', defaultPfd: '0.1', reduces: 'Frecuencia', note: 'Verificar inspección periódica; una check valve estándar suele no acreditarse sola como IPL.' },
      admin:      { name: 'Administrativa (Procedimiento / EPP / Cartel)', defaultPfd: '1', reduces: 'Ninguna (No IPL)', note: 'Se documenta como referencia operativa, pero NO baja columnas en la matriz ni en LOPA.' }
    };

    const describeImpact = (iplType, pfdVal, isIpl, shared) => {
      if (shared) {
        return {
          cls: 'risk-extreme',
          html: '⛔ <strong>Causa Común detectada:</strong> Al compartir transmisor, controlador o válvula, <strong>NO reduce el riesgo</strong> (PFD efectivo = 1.0) y quedará excluida en LOPA.'
        };
      }
      if (!isIpl || iplType === 'admin' || Number(pfdVal) >= 1) {
        return {
          cls: 'risk-none',
          html: 'ℹ <strong>Salvaguarda informativa (No IPL):</strong> Se registra en la planilla, pero <strong>NO reduce columnas de Frecuencia</strong> ni acredita crédito cuantitativo en LOPA.'
        };
      }
      const p = Number(pfdVal);
      if ((iplType === 'alarm' || iplType === 'bpcs') && p < 0.1) {
        return {
          cls: 'risk-high',
          html: `⚠ <strong>Límite CCPS excedido:</strong> Una <strong>${esc((TYPE_INFO[iplType] || {}).name)}</strong> no debe acreditarse con <code>PFD &lt; 0.1</code> (máximo 1 columna de frecuencia según CCPS). Ajusta PFD a <code>0.1 (1E-1)</code>.`
        };
      }
      const cols = p <= 0.001 ? 3 : p <= 0.01 ? 2 : 1;
      const denom = p <= 0.001 ? '1.000' : p <= 0.01 ? '100' : '10';
      const info = TYPE_INFO[iplType] || TYPE_INFO.alarm;
      const sevRule = (iplType === 'passive' || iplType === 'mitigation')
        ? 'Puede mitigar escalamiento/severidad si está físicamente demostrado.'
        : '<strong>NO reduce la Severidad</strong> (si la barrera falla, el accidente tiene la misma gravedad).';
      return {
        cls: 'risk-low',
        html: `✓ <strong>Impacto en Riesgo (${esc(info.name)}):</strong> Con <code>PFD = ${p}</code> (falla 1 de cada ${denom} veces que se la necesita), <strong>reduce la FRECUENCIA en ${cols} columna${cols > 1 ? 's' : ''}</strong>. ${sevRule}`
      };
    };

    openModal({
      title: 'Agregar Salvaguarda / Capa de Protección (IPL)',
      large: true,
      bodyHtml: `
        <details id="sg-guide-details" ${localStorage.getItem('pesimist_sg_guide_closed') ? '' : 'open'} style="background:var(--bg-surface-alt);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:10px 12px;font-size:12.5px;">
          <summary style="cursor:pointer;font-weight:700;color:var(--accent-primary);">📘 ¿Qué es IPL, qué es PFD y cuánto baja el riesgo cada salvaguarda? (Guía rápida)</summary>
          <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;color:var(--text-secondary);">
            <div><strong>• IPL (Capa de Protección Independiente):</strong> Barrera de ingeniería real capaz de frenar el accidente <em>por sí sola</em>, sin compartir sensor, PLC ni válvula con el equipo que falló. (Ej.: PSV, Shutdown dedicado, Alarma en transmisor separado = <strong>SÍ</strong>; cartel, EPP o "tener cuidado" = <strong>NO</strong>).</div>
            <div><strong>• PFD (Probabilidad de Falla en Demanda):</strong> Indica qué tan confiable es la barrera cuando se la necesita:
              <span class="mono">0.1 (1E-1)</span> falla 1 en 10 → <strong>baja 1 columna de Frecuencia</strong> (Alarma / BPCS / SIL 1);
              <span class="mono">0.01 (1E-2)</span> falla 1 en 100 → <strong>baja 2 columnas</strong> (PSV / Dique / SIL 2);
              <span class="mono">0.001 (1E-3)</span> falla 1 en 1.000 → <strong>baja 3 columnas</strong> (SIL 3).
            </div>
            <div><strong>• Regla de Oro:</strong> Alarmas, PSVs y Shutdowns <strong>solo bajan la Frecuencia</strong>, nunca la Severidad.</div>
          </div>
        </details>

        <div class="field">
          <label for="sg-text">Descripción de la Salvaguarda</label>
          <input id="sg-text" class="input" placeholder="Ej. PSV-101 calibrada a 18.5 barg descargando a antorcha..." />
        </div>

        <div class="grid-3">
          <div class="field">
            <label for="sg-type">Tipo de Salvaguarda</label>
            <select id="sg-type" class="select">
              ${Object.entries(TYPE_INFO).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="sg-pfd">Confiabilidad (PFD CCPS)</label>
            <select id="sg-pfd" class="select mono">
              <option value="0.1">0.1 (1E-1 · −1 col F · 1 en 10)</option>
              <option value="0.01" selected>0.01 (1E-2 · −2 col F · 1 en 100)</option>
              <option value="0.001">0.001 (1E-3 · −3 col F · 1 en 1.000)</option>
              <option value="1">1.0 (0 col · Administrativa / No IPL)</option>
            </select>
          </div>
          <div class="field">
            <label for="sg-tag">Tag de Instrumento / Equipo</label>
            <input id="sg-tag" class="input mono" placeholder="Ej. PT-102, PSV-101" />
          </div>
        </div>

        <div class="grid-2">
          <label class="row" style="font-size:12.5px;font-weight:500;cursor:pointer;">
            <input type="checkbox" id="sg-ipl" checked /> Califica como IPL independiente (acredita en LOPA)
          </label>
          <label class="row" style="font-size:12.5px;font-weight:600;cursor:pointer;color:var(--status-danger);">
            <input type="checkbox" id="sg-shared" /> ¿Comparte transmisor / PLC / válvula con la causa u otra barrera?
          </label>
        </div>

        <div id="sg-impact-preview" style="padding:10px 12px;border-radius:var(--radius-md);font-size:12.5px;border:1px solid var(--border-subtle);"></div>

        <div>
          <div class="muted" style="margin-bottom:6px;font-weight:600;">Biblioteca rápida CCPS (clic para autocompletar tipo y PFD):</div>
          <div style="display:flex;flex-direction:column;gap:4px;max-height:175px;overflow-y:auto;">
            ${lib.map((item) => `
              <button type="button" class="btn btn-sm" style="justify-content:space-between;text-align:left;"
                data-lib-text="${esc(item.text)}"
                data-lib-ipl="${item.isIpl ? '1' : '0'}"
                data-lib-pfd="${item.pfd}"
                data-lib-type="${esc(item.iplType || 'alarm')}">
                <span><strong>[${esc(item.category)}]</strong> ${esc(item.text)}</span>
                <span class="mono muted">${item.isIpl ? `IPL · PFD ${item.pfd}` : 'No IPL'}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn" id="sg-cancel">Cancelar</button>
        <button type="button" class="btn btn-primary" id="sg-add">Agregar Salvaguarda</button>
      `,
      onMount(backdrop, close) {
        const txt = backdrop.querySelector('#sg-text');
        const typeSel = backdrop.querySelector('#sg-type');
        const pfdSel = backdrop.querySelector('#sg-pfd');
        const tagInp = backdrop.querySelector('#sg-tag');
        const iplChk = backdrop.querySelector('#sg-ipl');
        const sharedChk = backdrop.querySelector('#sg-shared');
        const preview = backdrop.querySelector('#sg-impact-preview');
        const guideDet = backdrop.querySelector('#sg-guide-details');
        if (guideDet) {
          guideDet.addEventListener('toggle', () => {
            try {
              if (guideDet.open) localStorage.removeItem('pesimist_sg_guide_closed');
              else localStorage.setItem('pesimist_sg_guide_closed', '1');
            } catch (_) {}
          });
        }

        const syncPreview = () => {
          const info = describeImpact(typeSel.value, pfdSel.value, iplChk.checked, sharedChk.checked);
          preview.className = info.cls;
          preview.innerHTML = info.html;
        };

        typeSel.addEventListener('change', () => {
          const def = TYPE_INFO[typeSel.value];
          if (def) {
            pfdSel.value = def.defaultPfd;
            iplChk.checked = typeSel.value !== 'admin';
          }
          syncPreview();
        });
        [pfdSel, iplChk, sharedChk].forEach((el) => el.addEventListener('change', syncPreview));
        syncPreview();
        txt.focus();

        backdrop.querySelectorAll('[data-lib-text]').forEach((btn) => {
          btn.addEventListener('click', () => {
            txt.value = btn.dataset.libText;
            typeSel.value = btn.dataset.libType || 'alarm';
            pfdSel.value = btn.dataset.libPfd;
            iplChk.checked = btn.dataset.libIpl === '1';
            sharedChk.checked = false;
            syncPreview();
            txt.focus();
          });
        });

        backdrop.querySelector('#sg-cancel').addEventListener('click', close);
        const submit = () => {
          const val = txt.value.trim();
          if (!val) { toast('Escribe una descripción para la salvaguarda.'); return; }
          onAdd({
            id: Pesimist.Schema.uid('sg'),
            text: val,
            iplType: typeSel.value,
            instrumentTag: tagInp.value.trim().toUpperCase(),
            sharedInstrument: sharedChk.checked,
            isIpl: iplChk.checked && !sharedChk.checked && typeSel.value !== 'admin',
            pfd: Number(pfdSel.value) || 0.1
          });
          close();
        };
        backdrop.querySelector('#sg-add').addEventListener('click', submit);
        txt.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      }
    });
  }

  /**
   * Cross-Node Consequence Linker & Safeguard Importer Modal
   * Allows relating equivalent consequences evaluated in another Node/What-If
   * and importing their validated safeguards/IPLs with full traceability.
   */
  function openLinkConsequenceModal({ excludeId, onImport }) {
    const state = Pesimist.Store.getState();
    const nodeMap = Object.fromEntries((state.modules.hazop.nodes || []).map((n) => [n.id, n]));
    const secMap = Object.fromEntries((state.modules.whatif.sections || []).map((s) => [s.id, s]));

    const candidates = [];
    (state.modules.hazop.scenarios || []).forEach((sc) => {
      if (sc.id === excludeId) return;
      const nd = nodeMap[sc.nodeId];
      candidates.push({
        id: sc.id,
        origin: 'HAZOP',
        nodeCode: nd ? nd.code : 'N-?',
        nodeName: nd ? nd.name : '',
        title: sc.deviation || 'Sin desviación',
        consequence: sc.consequence || 'Sin consecuencia',
        safeguards: sc.safeguards || []
      });
    });
    (state.modules.whatif.scenarios || []).forEach((sc) => {
      if (sc.id === excludeId) return;
      const sec = secMap[sc.sectionId];
      candidates.push({
        id: sc.id,
        origin: 'What-If',
        nodeCode: sec ? sec.code : 'WI-?',
        nodeName: sec ? sec.name : '',
        title: sc.question || 'Sin pregunta',
        consequence: sc.consequence || 'Sin consecuencia',
        safeguards: sc.safeguards || []
      });
    });

    openModal({
      title: '🔗 Relacionar Consecuencia Equivalente e Importar Salvaguardas de Otro Nodo',
      large: true,
      bodyHtml: `
        <p class="muted" style="margin:0;">Si esta misma consecuencia (ej. sobrepresión en V-101, gas blow-by o fuga a antorcha) ya fue analizada en otro nodo o estudio What-If, vincúlala aquí para reutilizar sus salvaguardas/IPLs y mantener consistencia.</p>
        <input id="lnk-search" class="input" placeholder="Buscar por equipo, consecuencia, nodo o salvaguarda (ej. V-101, sobrepresión, PSV)..." />
        <div id="lnk-list" style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;"></div>
      `,
      footerHtml: `<button type="button" class="btn" id="lnk-close">Cerrar</button>`,
      onMount(backdrop, close) {
        const searchInp = backdrop.querySelector('#lnk-search');
        const listEl = backdrop.querySelector('#lnk-list');

        const draw = () => {
          const q = searchInp.value.trim().toLowerCase();
          const filtered = candidates.filter((c) => {
            if (!q) return true;
            const hay = `${c.nodeCode} ${c.nodeName} ${c.title} ${c.consequence} ${c.safeguards.map((g) => g.text).join(' ')}`.toLowerCase();
            return hay.includes(q);
          });

          listEl.innerHTML = filtered.length ? filtered.map((c) => `
            <div class="card" style="margin:0;">
              <div class="card-header" style="padding:8px 12px;">
                <div class="row">
                  <span class="badge mono" style="color:var(--accent-primary);">${esc(c.nodeCode)}</span>
                  <span class="badge">${esc(c.origin)}</span>
                  <strong style="font-size:13px;">${esc(c.title)}</strong>
                </div>
                <button type="button" class="btn btn-sm btn-primary" data-pick-cand="${c.id}" ${c.safeguards.length ? '' : 'disabled'}>
                  🔗 Relacionar y copiar ${c.safeguards.length} salv.
                </button>
              </div>
              <div class="card-body" style="padding:8px 12px;font-size:12.5px;">
                <div style="margin-bottom:6px;"><strong>Consecuencia:</strong> ${esc(c.consequence)}</div>
                <div class="muted"><strong>Salvaguardas disponibles:</strong> ${c.safeguards.length ? c.safeguards.map((g) => `${g.isIpl ? '[IPL]' : ''} ${esc(g.text)}`).join(' · ') : 'Ninguna'}</div>
              </div>
            </div>
          `).join('') : `<div class="muted" style="text-align:center;padding:24px;">No se encontraron escenarios coincidentes en otros nodos.</div>`;

          listEl.querySelectorAll('[data-pick-cand]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const cand = candidates.find((x) => x.id === btn.dataset.pickCand);
              if (!cand) return;
              onImport(cand);
              close();
            });
          });
        };

        searchInp.addEventListener('input', draw);
        backdrop.querySelector('#lnk-close').addEventListener('click', close);
        draw();
        searchInp.focus();
      }
    });
  }

  Pesimist.UI = {
    esc,
    toast,
    openModal,
    closeModal,
    openRiskPickerModal,
    openSafeguardModal,
    openLinkConsequenceModal
  };
})(window);
