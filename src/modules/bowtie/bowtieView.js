/* ==========================================================================
   Pesimist — Interactive BowTie SVG Module (CCPS Barrier Management)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let selectedScenarioId = '';

  function svgEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wrapLines(text, maxChars = 24, maxLines = 3) {
    const words = String(text || '').trim().split(/\s+/);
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
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, maxChars - 1) + '…';
    }
    return lines.length ? lines : ['—'];
  }

  function buildBowTieSvg({ hazard, topEvent, threats, prevBarriers, mitBarriers, consequences }) {
    const W = 1040;
    const rows = Math.max(threats.length, prevBarriers.length, mitBarriers.length, consequences.length, 2);
    const H = Math.max(360, 110 + rows * 76);
    const cy = Math.round(H / 2) + 18;
    const cx = Math.round(W / 2);

    const drawBox = (x, y, w, h, fill, stroke, titleColor, badge, text) => {
      const lines = wrapLines(text, Math.floor(w / 7.2), 3);
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        ${badge ? `<text x="${x + 8}" y="${y + 14}" fill="${titleColor}" font-size="9.5" font-family="monospace" font-weight="bold">${svgEsc(badge)}</text>` : ''}
        ${lines.map((ln, idx) => `<text x="${x + 8}" y="${y + (badge ? 29 : 20) + idx * 13}" fill="#f8fafc" font-size="11" font-family="sans-serif">${svgEsc(ln)}</text>`).join('')}
      `;
    };

    const yPos = (idx, total) => {
      const span = Math.max(1, total - 1);
      const top = 88;
      const avail = H - 140;
      if (total <= 1) return cy - 30;
      return Math.round(top + (idx / span) * (avail - 60));
    };

    let paths = '';
    let nodes = '';

    // Hazard box above center knot
    nodes += `
      <rect x="${cx - 125}" y="14" width="250" height="44" rx="6" fill="#eab308" stroke="#0f172a" stroke-width="2"/>
      <text x="${cx}" y="30" text-anchor="middle" fill="#0f172a" font-size="9.5" font-family="monospace" font-weight="bold">PELIGRO (HAZARD)</text>
      <text x="${cx}" y="46" text-anchor="middle" fill="#0f172a" font-size="11.5" font-family="sans-serif" font-weight="bold">${svgEsc(hazard.slice(0, 34))}</text>
      <line x1="${cx}" y1="58" x2="${cx}" y2="${cy - 44}" stroke="#eab308" stroke-width="2.5" stroke-dasharray="4,3"/>
    `;

    // Left: Threats -> Preventive Barriers -> Top Event
    threats.forEach((th, i) => {
      const ty = yPos(i, threats.length);
      nodes += drawBox(18, ty, 185, 62, '#1e3a5f', '#38bdf8', '#7dd3fc', `AMENAZA ${i + 1}`, th);
      const midX = 215;
      paths += `<path d="M203 ${ty + 31} C${midX + 20} ${ty + 31}, ${cx - 160} ${cy}, ${cx - 72} ${cy}" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.65"/>`;
    });

    prevBarriers.forEach((b, i) => {
      const by = yPos(i, prevBarriers.length);
      const isBad = b.sharedInstrument;
      const stroke = isBad ? '#ef4444' : (b.isIpl ? '#22c55e' : '#94a3b8');
      const fill = isBad ? '#450a0a' : '#142920';
      const tag = isBad ? '⛔ CAUSA COMÚN' : (b.isIpl ? `✓ IPL · PFD ${b.pfd}` : 'SALVAGUARDA');
      nodes += drawBox(235, by, 195, 62, fill, stroke, isBad ? '#fca5a5' : '#86efac', tag, b.text);
      paths += `<line x1="430" y1="${by + 31}" x2="${cx - 72}" y2="${cy}" stroke="${stroke}" stroke-width="2.2" opacity="0.8"/>`;
    });

    // Right: Top Event -> Mitigative Barriers -> Consequences
    mitBarriers.forEach((b, i) => {
      const by = yPos(i, mitBarriers.length);
      const stroke = b.isIpl ? '#f59e0b' : '#94a3b8';
      nodes += drawBox(cx + 95, by, 195, 62, '#2b2111', stroke, '#fde047', b.isIpl ? `MITIGACIÓN · PFD ${b.pfd}` : 'MITIGACIÓN', b.text);
      paths += `<line x1="${cx + 72}" y1="${cy}" x2="${cx + 95}" y2="${by + 31}" stroke="${stroke}" stroke-width="2.2" opacity="0.8"/>`;
    });

    consequences.forEach((co, i) => {
      const coy = yPos(i, consequences.length);
      nodes += drawBox(W - 208, coy, 190, 62, '#451212', '#ef4444', '#fca5a5', `CONSECUENCIA ${i + 1}`, co);
      paths += `<path d="M${cx + 72} ${cy} C${cx + 220} ${cy}, ${W - 240} ${coy + 31}, ${W - 208} ${coy + 31}" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.65"/>`;
    });

    // Center Knot: Top Event (LOPC)
    const topLines = wrapLines(topEvent, 19, 3);
    nodes += `
      <circle cx="${cx}" cy="${cy}" r="58" fill="#991b1b" stroke="#fca5a5" stroke-width="3.5"/>
      <text x="${cx}" y="${cy - 22}" text-anchor="middle" fill="#fecaca" font-size="9" font-family="monospace" font-weight="bold">EVENTO TOPE (LOPC)</text>
      ${topLines.map((ln, idx) => `<text x="${cx}" y="${cy - 4 + idx * 14}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-family="sans-serif" font-weight="bold">${svgEsc(ln)}</text>`).join('')}
    `;

    return `<svg id="bowtie-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#0b1118;border-radius:10px;border:1px solid #334155;">
      ${paths}
      ${nodes}
    </svg>`;
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const scenarios = (state.modules.hazop.scenarios || []).filter((s) => !s.noConsequence);
    const nodeMap = Object.fromEntries((state.modules.hazop.nodes || []).map((n) => [n.id, n]));
    const { esc } = Pesimist.UI;

    if (!selectedScenarioId || !scenarios.some((s) => s.id === selectedScenarioId)) {
      selectedScenarioId = scenarios.length ? scenarios[0].id : '';
    }
    const sc = scenarios.find((s) => s.id === selectedScenarioId) || null;
    const nd = sc ? nodeMap[sc.nodeId] : null;

    let svgHtml = '';
    if (sc) {
      const sgs = sc.safeguards || [];
      const prev = sgs.filter((g) => g.iplType !== 'passive' && g.iplType !== 'mitigation');
      const mit = sgs.filter((g) => g.iplType === 'passive' || g.iplType === 'mitigation');
      svgHtml = buildBowTieSvg({
        hazard: nd ? `${nd.code} — ${nd.name}` : 'Proceso Hidrocarburos a Presión',
        topEvent: sc.deviation || 'Pérdida de Contención (LOPC)',
        threats: [sc.cause || 'Causa iniciadora no especificada'],
        prevBarriers: prev.length ? prev : [{ text: '⚠ Sin barreras preventivas registradas', isIpl: false, sharedInstrument: true, pfd: 1 }],
        mitBarriers: mit.length ? mit : [{ text: 'Plan de Respuesta a Emergencias / Detección F&G (revisar)', isIpl: false, pfd: 1 }],
        consequences: [sc.consequence || 'Consecuencia mayor']
      });
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Diagrama BowTie Interactivo (Gestión de Barreras CCPS)</h1>
          <p>Visualiza en tiempo real Amenazas → Barreras Preventivas → Evento Tope (LOPC) → Barreras Mitigadoras → Consecuencias desde cualquier escenario HAZOP.</p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-primary" id="bt-export-svg" ${sc ? '' : 'disabled'}>⬇ Descargar BowTie (.svg)</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="row" style="flex:1;">
            <label for="bt-sel" style="font-weight:600;font-size:13px;white-space:nowrap;">Escenario HAZOP:</label>
            <select id="bt-sel" class="select" style="max-width:620px;">
              ${scenarios.map((s) => {
                const n = nodeMap[s.nodeId];
                return `<option value="${s.id}" ${s.id === selectedScenarioId ? 'selected' : ''}>[${esc(n ? n.code : 'N')}] ${esc(s.deviation)} — ${esc((s.cause || '').slice(0, 60))}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="row">
            <span class="badge" style="background:var(--risk-low-bg);color:var(--risk-low-fg);border-color:transparent;">Verde = IPL Independiente</span>
            <span class="badge" style="background:var(--risk-ext-bg);color:var(--risk-ext-fg);border-color:transparent;">Rojo = Causa Común / Sin Barrera</span>
          </div>
        </div>
        <div class="card-body">
          ${sc ? svgHtml : `<div class="empty-state"><h3>Sin escenarios HAZOP</h3><p>Crea escenarios en HAZOP para generar su diagrama BowTie automáticamente.</p></div>`}
        </div>
      </div>
    `;

    const sel = container.querySelector('#bt-sel');
    if (sel) sel.addEventListener('change', () => { selectedScenarioId = sel.value; render(container); });

    const expBtn = container.querySelector('#bt-export-svg');
    if (expBtn && sc) {
      expBtn.addEventListener('click', () => {
        const svgEl = container.querySelector('#bowtie-svg');
        if (!svgEl) return;
        const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BowTie_${(nd ? nd.code : 'HAZOP')}_${sc.id}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        Pesimist.UI.toast('Diagrama BowTie (.svg) descargado.');
      });
    }
  }

  Pesimist.Modules.BowTie = { render };
})(window);
