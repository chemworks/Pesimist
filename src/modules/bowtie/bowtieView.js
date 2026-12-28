/* ==========================================================================
   Pesimist — Editable Interactive BowTie Module (CCPS / Energy Institute)
   Clean horizontal Threat -> [Prev Barriers] -> (Top Event) -> [Mit Barriers] -> Consequence
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let selectedDiagramId = '';

  function svgEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wrapLines(text, maxChars = 22, maxLines = 3) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return ['—'];
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length <= maxChars) {
        cur = (cur + ' ' + w).trim();
      } else {
        if (cur) lines.push(cur);
        cur = w;
        if (lines.length >= maxLines - 1) break;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, Math.max(1, maxChars - 1)) + '…';
    }
    return lines;
  }

  function barrierStyle(status) {
    if (status === 'Fallida / Causa Común') return { fill: '#450a0a', stroke: '#ef4444', head: '#fca5a5', icon: '⛔' };
    if (status === 'Degradada') return { fill: '#3b2608', stroke: '#f59e0b', head: '#fde047', icon: '⚠' };
    return { fill: '#0f291e', stroke: '#22c55e', head: '#86efac', icon: '✓' };
  }

  /**
   * Renders a clean, non-overlapping CCPS / BowTieXP-style SVG diagram.
   * Each Threat row has its own inline Preventive Barriers feeding smoothly into the Top Event.
   * Each Consequence row branches out smoothly from the Top Event through its inline Mitigative Barriers.
   */
  function buildBowTieSvg(bt) {
    const threats = (bt.threats || []).length ? bt.threats : [{ id: 't0', text: 'Sin amenazas cargadas', barriers: [] }];
    const consequences = (bt.consequences || []).length ? bt.consequences : [{ id: 'c0', text: 'Sin consecuencias cargadas', barriers: [] }];

    const maxPrev = Math.max(1, ...threats.map((t) => (t.barriers || []).length));
    const maxMit = Math.max(1, ...consequences.map((c) => (c.barriers || []).length));

    const boxW = 162;
    const barW = 148;
    const gapX = 24;
    const rowH = 88;
    const topOffset = 104;

    const leftWingW = boxW + gapX + maxPrev * (barW + gapX) + 34;
    const centerW = 156;
    const rightWingW = 34 + maxMit * (barW + gapX) + gapX + boxW;
    const W = Math.max(1060, 24 + leftWingW + centerW + rightWingW + 24);

    const maxRows = Math.max(threats.length, consequences.length, 1);
    const H = Math.max(340, topOffset + maxRows * rowH + 34);

    const cx = 24 + leftWingW + Math.round(centerW / 2);
    const cy = topOffset + Math.round((maxRows * rowH) / 2) - 8;

    const drawCard = (x, y, w, h, fill, stroke, headerColor, header, body, sub = '') => {
      const lines = wrapLines(body, Math.floor((w - 14) / 6.7), sub ? 2 : 3);
      return `
        <g>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <rect x="${x}" y="${y}" width="${w}" height="18" rx="6" fill="${stroke}" opacity="0.22"/>
          <text x="${x + 8}" y="${y + 13}" fill="${headerColor}" font-size="9" font-family="monospace" font-weight="bold">${svgEsc(header)}</text>
          ${lines.map((ln, idx) => `<text x="${x + 8}" y="${y + 32 + idx * 13}" fill="#f8fafc" font-size="10.5" font-family="sans-serif">${svgEsc(ln)}</text>`).join('')}
          ${sub ? `<text x="${x + 8}" y="${y + h - 7}" fill="#94a3b8" font-size="8.5" font-family="monospace">${svgEsc(sub.slice(0, 24))}</text>` : ''}
        </g>
      `;
    };

    const rowY = (idx, count) => {
      const totalH = count * rowH;
      const startY = topOffset + Math.round((maxRows * rowH - totalH) / 2);
      return startY + idx * rowH + 6;
    };

    let connectors = '';
    let cards = '';

    // 1. Hazard (Top Center — yellow/black industrial stripe header)
    const hazW = 290;
    cards += `
      <g>
        <rect x="${cx - hazW / 2}" y="14" width="${hazW}" height="52" rx="7" fill="#fef08a" stroke="#0f172a" stroke-width="2.5"/>
        <rect x="${cx - hazW / 2}" y="14" width="${hazW}" height="16" rx="5" fill="#0f172a"/>
        <text x="${cx}" y="25" text-anchor="middle" fill="#fde047" font-size="9.5" font-family="monospace" font-weight="bold">⚠ PELIGRO (HAZARD)</text>
        ${wrapLines(bt.hazard, 38, 2).map((ln, i) => `<text x="${cx}" y="${43 + i * 13}" text-anchor="middle" fill="#0f172a" font-size="11.5" font-family="sans-serif" font-weight="bold">${svgEsc(ln)}</text>`).join('')}
      </g>
    `;
    connectors += `<line x1="${cx}" y1="66" x2="${cx}" y2="${cy - 54}" stroke="#eab308" stroke-width="3" stroke-dasharray="5,4"/>`;

    // 2. Left Wing: Threats -> Inline Preventive Barriers -> Top Event
    threats.forEach((th, i) => {
      const y = rowY(i, threats.length);
      const midY = y + 34;
      const xThreat = 24;
      cards += drawCard(xThreat, y, boxW, 68, '#172554', '#38bdf8', '#7dd3fc', `AMENAZA ${i + 1}`, th.text);

      let prevEndX = xThreat + boxW;
      const bars = th.barriers || [];
      bars.forEach((b, bi) => {
        const bx = xThreat + boxW + gapX + bi * (barW + gapX);
        const st = barrierStyle(b.status);
        connectors += `<line x1="${prevEndX}" y1="${midY}" x2="${bx}" y2="${midY}" stroke="#38bdf8" stroke-width="2.2"/>`;
        const headTxt = `${st.icon} ${b.type || 'IPL'} · ${b.pfd || ''}`;
        const subTxt = b.degradation ? `Deg: ${b.degradation}` : (b.tag || '');
        cards += drawCard(bx, y, barW, 68, st.fill, st.stroke, st.head, headTxt, b.text, subTxt);
        prevEndX = bx + barW;
      });

      const targetX = cx - 58;
      const ctrlX = Math.round((prevEndX + targetX) / 2);
      connectors += `<path d="M${prevEndX} ${midY} C${ctrlX} ${midY}, ${ctrlX} ${cy}, ${targetX} ${cy}" fill="none" stroke="#38bdf8" stroke-width="2.4" opacity="0.85"/>`;
    });

    // 3. Right Wing: Top Event -> Inline Mitigative Barriers -> Consequences
    const xCons = W - 24 - boxW;
    consequences.forEach((co, i) => {
      const y = rowY(i, consequences.length);
      const midY = y + 34;
      const bars = co.barriers || [];
      const startX = cx + 58;
      const firstBarX = startX + 36;

      if (bars.length > 0) {
        const ctrlX = Math.round((startX + firstBarX) / 2);
        connectors += `<path d="M${startX} ${cy} C${ctrlX} ${cy}, ${ctrlX} ${midY}, ${firstBarX} ${midY}" fill="none" stroke="#f97316" stroke-width="2.4" opacity="0.85"/>`;
        let prevEndX = firstBarX;
        bars.forEach((b, bi) => {
          const bx = firstBarX + bi * (barW + gapX);
          if (bi > 0) connectors += `<line x1="${prevEndX}" y1="${midY}" x2="${bx}" y2="${midY}" stroke="#f97316" stroke-width="2.2"/>`;
          const st = barrierStyle(b.status);
          const headTxt = `${st.icon} ${b.type || 'Mitig.'} · ${b.pfd || ''}`;
          const subTxt = b.degradation ? `Deg: ${b.degradation}` : (b.tag || '');
          cards += drawCard(bx, y, barW, 68, st.fill, st.stroke, st.head, headTxt, b.text, subTxt);
          prevEndX = bx + barW;
        });
        connectors += `<line x1="${prevEndX}" y1="${midY}" x2="${xCons}" y2="${midY}" stroke="#ef4444" stroke-width="2.4"/>`;
      } else {
        const ctrlX = Math.round((startX + xCons) / 2);
        connectors += `<path d="M${startX} ${cy} C${ctrlX} ${cy}, ${ctrlX} ${midY}, ${xCons} ${midY}" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-dasharray="5,4"/>`;
      }

      cards += drawCard(xCons, y, boxW, 68, '#450a0a', '#ef4444', '#fca5a5', `CONSECUENCIA ${i + 1}`, co.text, co.severity ? `Sev: S${co.severity}` : '');
    });

    // 4. Center Knot: Top Event (LOPC)
    const topLines = wrapLines(bt.topEvent, 17, 3);
    cards += `
      <g>
        <circle cx="${cx}" cy="${cy}" r="58" fill="#991b1b" stroke="#fecaca" stroke-width="3.5"/>
        <text x="${cx}" y="${cy - 24}" text-anchor="middle" fill="#fecaca" font-size="8.5" font-family="monospace" font-weight="bold">EVENTO TOPE (LOPC)</text>
        ${topLines.map((ln, idx) => `<text x="${cx}" y="${cy - 5 + idx * 14}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-family="sans-serif" font-weight="bold">${svgEsc(ln)}</text>`).join('')}
      </g>
    `;

    return `<svg id="bowtie-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#0b1118;border-radius:10px;border:1px solid #334155;display:block;">
      ${connectors}
      ${cards}
    </svg>`;
  }

  function createFromHazopModal(container) {
    const state = Pesimist.Store.getState();
    const scenarios = (state.modules.hazop.scenarios || []).filter((s) => !s.noConsequence);
    const nodeMap = Object.fromEntries((state.modules.hazop.nodes || []).map((n) => [n.id, n]));
    const { esc } = Pesimist.UI;

    Pesimist.UI.openModal({
      title: '⚡ Generar BowTie Editable desde Escenario HAZOP',
      bodyHtml: `
        <div class="field">
          <label for="bt-hz-pick">Selecciona un escenario HAZOP como base:</label>
          <select id="bt-hz-pick" class="select">
            ${scenarios.map((s) => {
              const n = nodeMap[s.nodeId];
              return `<option value="${s.id}">[${esc(n ? n.code : 'N')}] ${esc(s.deviation)} — ${esc((s.cause || '').slice(0, 65))}</option>`;
            }).join('')}
          </select>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn" id="bt-hz-cancel">Cancelar</button>
        <button type="button" class="btn btn-primary" id="bt-hz-ok" ${scenarios.length ? '' : 'disabled'}>Crear BowTie</button>
      `,
      onMount(backdrop, close) {
        backdrop.querySelector('#bt-hz-cancel').addEventListener('click', close);
        backdrop.querySelector('#bt-hz-ok').addEventListener('click', () => {
          const scId = backdrop.querySelector('#bt-hz-pick').value;
          const sc = scenarios.find((x) => x.id === scId);
          if (!sc) return;
          const nd = nodeMap[sc.nodeId];
          const prev = (sc.safeguards || []).filter((g) => g.iplType !== 'passive' && g.iplType !== 'mitigation');
          const mit = (sc.safeguards || []).filter((g) => g.iplType === 'passive' || g.iplType === 'mitigation');
          const newId = Pesimist.Schema.uid('bt');
          Pesimist.Store.mutate((s) => {
            if (!s.modules.bowtie) s.modules.bowtie = { diagrams: [] };
            s.modules.bowtie.diagrams.unshift({
              id: newId,
              code: `BT-${String(s.modules.bowtie.diagrams.length + 1).padStart(2, '0')}`,
              hazard: nd ? `${nd.code}: ${nd.name}` : 'Hidrocarburos a presión',
              topEvent: sc.deviation || 'Pérdida de Contención (LOPC)',
              threats: [
                {
                  id: Pesimist.Schema.uid('th'),
                  text: sc.cause || 'Causa iniciadora',
                  barriers: prev.map((g) => ({
                    id: Pesimist.Schema.uid('br'),
                    text: g.text,
                    type: g.isIpl ? 'IPL' : 'Salvaguarda',
                    pfd: String(g.pfd || '0.1'),
                    tag: g.instrumentTag || '',
                    status: g.sharedInstrument ? 'Fallida / Causa Común' : 'Efectiva',
                    degradation: g.sharedInstrument ? 'Mismo instrumento que causa' : ''
                  }))
                }
              ],
              consequences: [
                {
                  id: Pesimist.Schema.uid('co'),
                  text: sc.consequence || 'Consecuencia mayor',
                  severity: Math.max(sc.inherentRisk.P || 0, sc.inherentRisk.A || 0, sc.inherentRisk.E || 0, sc.inherentRisk.R || 0) || 4,
                  barriers: mit.map((g) => ({
                    id: Pesimist.Schema.uid('br'),
                    text: g.text,
                    type: 'Mitigación',
                    pfd: String(g.pfd || '0.01'),
                    tag: g.instrumentTag || '',
                    status: 'Efectiva',
                    degradation: ''
                  }))
                }
              ]
            });
          });
          selectedDiagramId = newId;
          close();
          Pesimist.UI.toast('BowTie editable generado desde HAZOP.');
          render(container);
        });
      }
    });
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const diagrams = (state.modules.bowtie && state.modules.bowtie.diagrams) || [];
    const { esc } = Pesimist.UI;

    if (!selectedDiagramId || !diagrams.some((d) => d.id === selectedDiagramId)) {
      selectedDiagramId = diagrams.length ? diagrams[0].id : '';
    }
    const bt = diagrams.find((d) => d.id === selectedDiagramId) || null;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Editor BowTie Interactivo (CCPS / Energy Institute)</h1>
          <p>Arma y edita Amenazas, Barreras Preventivas, Evento Tope (LOPC), Barreras Mitigadoras y Consecuencias con actualización SVG en vivo.</p>
        </div>
        <div class="row" style="flex-wrap:wrap;">
          <button type="button" class="btn" id="bt-manual">📘 Manual BowTie</button>
          <button type="button" class="btn" id="bt-from-hazop">⚡ Importar desde HAZOP</button>
          <button type="button" class="btn btn-primary" id="bt-new">+ Nuevo BowTie</button>
          <button type="button" class="btn" id="bt-export-svg" ${bt ? '' : 'disabled'}>⬇ Descargar SVG</button>
        </div>
      </div>

      ${diagrams.length ? `
        <div class="card">
          <div class="card-header">
            <div class="row" style="flex:1;flex-wrap:wrap;">
              <label for="bt-sel" style="font-weight:600;font-size:13px;">Diagrama:</label>
              <select id="bt-sel" class="select" style="max-width:460px;">
                ${diagrams.map((d) => `<option value="${d.id}" ${d.id === selectedDiagramId ? 'selected' : ''}>[${esc(d.code)}] ${esc(d.topEvent)} — ${esc((d.hazard || '').slice(0, 45))}</option>`).join('')}
              </select>
              ${bt ? `<button type="button" class="btn btn-sm btn-danger" id="bt-del">Eliminar</button>` : ''}
            </div>
            <div class="row" style="font-size:11px;">
              <span class="badge" style="background:var(--risk-low-bg);color:var(--risk-low-fg);border-color:transparent;">✓ Efectiva</span>
              <span class="badge" style="background:var(--risk-med-bg);color:var(--risk-med-fg);border-color:transparent;">⚠ Degradada</span>
              <span class="badge" style="background:var(--risk-ext-bg);color:var(--risk-ext-fg);border-color:transparent;">⛔ Fallida / Causa Común</span>
            </div>
          </div>
          <div class="card-body" style="overflow-x:auto;">
            ${bt ? buildBowTieSvg(bt) : ''}
          </div>
        </div>

        ${bt ? `
          <!-- Interactive Editor Panels -->
          <div class="card">
            <div class="card-header"><h3>1. Centro del BowTie — Peligro (Hazard) y Evento Tope (Top Event / LOPC)</h3></div>
            <div class="card-body grid-3">
              <div class="field">
                <label>Código</label>
                <input class="input mono" id="bt-code" value="${esc(bt.code)}" />
              </div>
              <div class="field">
                <label>Peligro (Fuente de energía / sustancia)</label>
                <input class="input" id="bt-hazard" value="${esc(bt.hazard)}" placeholder="Ej. Gas HC a 110 barg en Unidad U-100" />
              </div>
              <div class="field">
                <label>Evento Tope (Instante de pérdida de control / LOPC)</label>
                <input class="input" id="bt-top" value="${esc(bt.topEvent)}" placeholder="Ej. Pérdida de contención primaria en V-101" />
              </div>
            </div>
          </div>

          <div class="grid-2">
            <!-- Left Editor: Threats & Preventive Barriers -->
            <div class="card" style="margin:0;">
              <div class="card-header">
                <h3>2. Lado Izquierdo — Amenazas y Barreras Preventivas</h3>
                <button type="button" class="btn btn-sm btn-primary" id="bt-add-threat">+ Amenaza</button>
              </div>
              <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
                ${(bt.threats || []).map((th, ti) => `
                  <div style="border:1px solid var(--border-default);border-radius:var(--radius-md);padding:10px;background:var(--bg-surface-alt);">
                    <div class="row-between" style="margin-bottom:6px;">
                      <strong class="mono" style="font-size:11.5px;color:var(--accent-primary);">AMENAZA ${ti + 1}</strong>
                      <div class="row">
                        <button type="button" class="btn btn-sm" data-add-pbar="${th.id}">+ Barrera Preventiva</button>
                        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--status-danger);" data-del-threat="${th.id}">✕</button>
                      </div>
                    </div>
                    <input class="input" style="margin-bottom:8px;font-weight:600;" data-th-id="${th.id}" value="${esc(th.text)}" placeholder="Describe la causa iniciadora..." />
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      ${(th.barriers || []).map((b) => `
                        <div style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:6px 8px;display:flex;flex-direction:column;gap:5px;">
                          <div class="row">
                            <input class="input" style="font-size:12px;padding:4px 7px;" data-pb-th="${th.id}" data-pb-id="${b.id}" data-pb-f="text" value="${esc(b.text)}" placeholder="Descripción barrera preventiva..." />
                            <button type="button" class="btn btn-ghost btn-icon" data-del-pbar="${b.id}" data-del-pbar-th="${th.id}">✕</button>
                          </div>
                          <div class="grid-3" style="gap:6px;">
                            <select class="select" style="font-size:11.5px;padding:4px 6px;" data-pb-th="${th.id}" data-pb-id="${b.id}" data-pb-f="status">
                              <option value="Efectiva" ${b.status === 'Efectiva' ? 'selected' : ''}>✓ Efectiva</option>
                              <option value="Degradada" ${b.status === 'Degradada' ? 'selected' : ''}>⚠ Degradada</option>
                              <option value="Fallida / Causa Común" ${b.status === 'Fallida / Causa Común' ? 'selected' : ''}>⛔ Fallida / Causa Común</option>
                            </select>
                            <input class="input mono" style="font-size:11.5px;padding:4px 6px;" data-pb-th="${th.id}" data-pb-id="${b.id}" data-pb-f="pfd" value="${esc(b.pfd || '')}" placeholder="PFD (ej. 1E-2)" />
                            <input class="input" style="font-size:11.5px;padding:4px 6px;" data-pb-th="${th.id}" data-pb-id="${b.id}" data-pb-f="degradation" value="${esc(b.degradation || '')}" placeholder="Factor degradación..." />
                          </div>
                        </div>
                      `).join('') || `<div class="muted" style="font-size:11.5px;">Sin barreras preventivas en esta amenaza.</div>`}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Right Editor: Consequences & Mitigative Barriers -->
            <div class="card" style="margin:0;">
              <div class="card-header">
                <h3>3. Lado Derecho — Barreras Mitigadoras y Consecuencias</h3>
                <button type="button" class="btn btn-sm btn-primary" id="bt-add-cons">+ Consecuencia</button>
              </div>
              <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
                ${(bt.consequences || []).map((co, ci) => `
                  <div style="border:1px solid var(--border-default);border-radius:var(--radius-md);padding:10px;background:var(--bg-surface-alt);">
                    <div class="row-between" style="margin-bottom:6px;">
                      <strong class="mono" style="font-size:11.5px;color:var(--status-danger);">CONSECUENCIA ${ci + 1}</strong>
                      <div class="row">
                        <button type="button" class="btn btn-sm" data-add-mbar="${co.id}">+ Barrera Mitigadora</button>
                        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--status-danger);" data-del-cons="${co.id}">✕</button>
                      </div>
                    </div>
                    <input class="input" style="margin-bottom:8px;font-weight:600;" data-co-id="${co.id}" value="${esc(co.text)}" placeholder="Describe la consecuencia final (VCE, Jet Fire, Derrame)..." />
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      ${(co.barriers || []).map((b) => `
                        <div style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:6px 8px;display:flex;flex-direction:column;gap:5px;">
                          <div class="row">
                            <input class="input" style="font-size:12px;padding:4px 7px;" data-mb-co="${co.id}" data-mb-id="${b.id}" data-mb-f="text" value="${esc(b.text)}" placeholder="Descripción barrera mitigadora..." />
                            <button type="button" class="btn btn-ghost btn-icon" data-del-mbar="${b.id}" data-del-mbar-co="${co.id}">✕</button>
                          </div>
                          <div class="grid-3" style="gap:6px;">
                            <select class="select" style="font-size:11.5px;padding:4px 6px;" data-mb-co="${co.id}" data-mb-id="${b.id}" data-mb-f="status">
                              <option value="Efectiva" ${b.status === 'Efectiva' ? 'selected' : ''}>✓ Efectiva</option>
                              <option value="Degradada" ${b.status === 'Degradada' ? 'selected' : ''}>⚠ Degradada</option>
                              <option value="Fallida / Causa Común" ${b.status === 'Fallida / Causa Común' ? 'selected' : ''}>⛔ Fallida / Causa Común</option>
                            </select>
                            <input class="input mono" style="font-size:11.5px;padding:4px 6px;" data-mb-co="${co.id}" data-mb-id="${b.id}" data-mb-f="pfd" value="${esc(b.pfd || '')}" placeholder="PFD (ej. 1E-2)" />
                            <input class="input" style="font-size:11.5px;padding:4px 6px;" data-mb-co="${co.id}" data-mb-id="${b.id}" data-mb-f="degradation" value="${esc(b.degradation || '')}" placeholder="Factor degradación..." />
                          </div>
                        </div>
                      `).join('') || `<div class="muted" style="font-size:11.5px;">Sin barreras mitigadoras en esta consecuencia.</div>`}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        ` : ''}
      ` : `
        <div class="empty-state">
          <h3>Sin diagramas BowTie todavía</h3>
          <p>Crea un BowTie nuevo o importa un escenario HAZOP con un clic para editarlo visualmente.</p>
        </div>
      `}
    `;

    // Bind top actions
    container.querySelector('#bt-manual').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('bowtie'));
    container.querySelector('#bt-from-hazop').addEventListener('click', () => createFromHazopModal(container));
    container.querySelector('#bt-new').addEventListener('click', () => {
      const newId = Pesimist.Schema.uid('bt');
      Pesimist.Store.mutate((s) => {
        if (!s.modules.bowtie) s.modules.bowtie = { diagrams: [] };
        s.modules.bowtie.diagrams.unshift({
          id: newId,
          code: `BT-${String(s.modules.bowtie.diagrams.length + 1).padStart(2, '0')}`,
          hazard: 'Hidrocarburos inflamables a alta presión',
          topEvent: 'Pérdida de Contención Primaria (LOPC)',
          threats: [{ id: Pesimist.Schema.uid('th'), text: 'Sobrepresión por falla de control', barriers: [{ id: Pesimist.Schema.uid('br'), text: 'PSV calibrada a MAWP', type: 'Alivio', pfd: '1E-2', status: 'Efectiva', degradation: '' }] }],
          consequences: [{ id: Pesimist.Schema.uid('co'), text: 'Incendio / Explosión de nube de vapor (VCE)', severity: 5, barriers: [{ id: Pesimist.Schema.uid('br'), text: 'Detección F&G + Corte ESD', type: 'Mitigación', pfd: '1E-1', status: 'Efectiva', degradation: '' }] }]
        });
      });
      selectedDiagramId = newId;
    });

    const expBtn = container.querySelector('#bt-export-svg');
    if (expBtn && bt) {
      expBtn.addEventListener('click', () => {
        const svgEl = container.querySelector('#bowtie-svg');
        if (!svgEl) return;
        const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BowTie_${bt.code || 'Pesimist'}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        Pesimist.UI.toast('Diagrama BowTie (.svg) descargado.');
      });
    }

    if (!bt) return;

    const patchBt = (fn) => {
      Pesimist.Store.mutate((s) => {
        const target = s.modules.bowtie.diagrams.find((d) => d.id === bt.id);
        if (target) fn(target);
      });
    };

    container.querySelector('#bt-sel').addEventListener('change', (e) => { selectedDiagramId = e.target.value; render(container); });
    container.querySelector('#bt-del').addEventListener('click', () => {
      if (confirm(`¿Eliminar diagrama ${bt.code}?`)) {
        Pesimist.Store.mutate((s) => { s.modules.bowtie.diagrams = s.modules.bowtie.diagrams.filter((d) => d.id !== bt.id); });
        selectedDiagramId = '';
      }
    });

    container.querySelector('#bt-code').addEventListener('change', (e) => patchBt((d) => { d.code = e.target.value.trim(); }));
    container.querySelector('#bt-hazard').addEventListener('change', (e) => patchBt((d) => { d.hazard = e.target.value; }));
    container.querySelector('#bt-top').addEventListener('change', (e) => patchBt((d) => { d.topEvent = e.target.value; }));

    // Threats
    container.querySelector('#bt-add-threat').addEventListener('click', () => {
      patchBt((d) => { d.threats.push({ id: Pesimist.Schema.uid('th'), text: 'Nueva amenaza / causa iniciadora', barriers: [] }); });
    });
    container.querySelectorAll('[data-th-id]').forEach((inp) => {
      inp.addEventListener('change', () => patchBt((d) => {
        const t = d.threats.find((x) => x.id === inp.dataset.thId);
        if (t) t.text = inp.value;
      }));
    });
    container.querySelectorAll('[data-del-threat]').forEach((btn) => {
      btn.addEventListener('click', () => patchBt((d) => { d.threats = d.threats.filter((x) => x.id !== btn.dataset.delThreat); }));
    });
    container.querySelectorAll('[data-add-pbar]').forEach((btn) => {
      btn.addEventListener('click', () => patchBt((d) => {
        const t = d.threats.find((x) => x.id === btn.dataset.addPbar);
        if (t) t.barriers.push({ id: Pesimist.Schema.uid('br'), text: 'Nueva barrera preventiva', type: 'IPL', pfd: '1E-1', status: 'Efectiva', degradation: '' });
      }));
    });
    container.querySelectorAll('[data-pb-id]').forEach((el) => {
      el.addEventListener('change', () => patchBt((d) => {
        const t = d.threats.find((x) => x.id === el.dataset.pbTh);
        const b = t && t.barriers.find((x) => x.id === el.dataset.pbId);
        if (b) b[el.dataset.pbF] = el.value;
      }));
    });
    container.querySelectorAll('[data-del-pbar]').forEach((btn) => {
      btn.addEventListener('click', () => patchBt((d) => {
        const t = d.threats.find((x) => x.id === btn.dataset.delPbarTh);
        if (t) t.barriers = t.barriers.filter((x) => x.id !== btn.dataset.delPbar);
      }));
    });

    // Consequences
    container.querySelector('#bt-add-cons').addEventListener('click', () => {
      patchBt((d) => { d.consequences.push({ id: Pesimist.Schema.uid('co'), text: 'Nueva consecuencia final', severity: 4, barriers: [] }); });
    });
    container.querySelectorAll('[data-co-id]').forEach((inp) => {
      inp.addEventListener('change', () => patchBt((d) => {
        const c = d.consequences.find((x) => x.id === inp.dataset.coId);
        if (c) c.text = inp.value;
      }));
    });
    container.querySelectorAll('[data-del-cons]').forEach((btn) => {
      btn.addEventListener('click', () => patchBt((d) => { d.consequences = d.consequences.filter((x) => x.id !== btn.dataset.delCons); }));
    });
    container.querySelectorAll('[data-add-mbar]').forEach((btn) => {
      btn.addEventListener('click', () => patchBt((d) => {
        const c = d.consequences.find((x) => x.id === btn.dataset.addMbar);
        if (c) c.barriers.push({ id: Pesimist.Schema.uid('br'), text: 'Nueva barrera mitigadora', type: 'Mitigación', pfd: '1E-2', status: 'Efectiva', degradation: '' });
      }));
    });
    container.querySelectorAll('[data-mb-id]').forEach((el) => {
      el.addEventListener('change', () => patchBt((d) => {
        const c = d.consequences.find((x) => x.id === el.dataset.mbCo);
        const b = c && c.barriers.find((x) => x.id === el.dataset.mbId);
        if (b) b[el.dataset.mbF] = el.value;
      }));
    });
    container.querySelectorAll('[data-del-mbar]').forEach((btn) => {
      btn.addEventListener('click', () => patchBt((d) => {
        const c = d.consequences.find((x) => x.id === btn.dataset.delMbarCo);
        if (c) c.barriers = c.barriers.filter((x) => x.id !== btn.dataset.delMbar);
      }));
    });
  }

  Pesimist.Modules.BowTie = { render };
})(window);
