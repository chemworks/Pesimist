/* ==========================================================================
   Pesimist — Visual P&ID Node Coloring & Markup Studio (HTML5 Canvas)
   Allows loading any real P&ID image (PNG/JPG/SVG) or node diagram, painting
   translucent node highlights, placing scenario pins, saving & exporting PNG.
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  let selectedNodeId = '';
  let activeTool = 'highlight'; // 'highlight' | 'pin'
  let activeColor = '#eab308';
  let brushSize = 18;

  const PALETTE = [
    { color: '#eab308', label: 'Amarillo (Nodo 1)' },
    { color: '#38bdf8', label: 'Cian (Nodo 2)' },
    { color: '#22c55e', label: 'Verde (Servicios)' },
    { color: '#ef4444', label: 'Rojo (Spec Break / Alivio)' },
    { color: '#f97316', label: 'Naranja (SIS / ESD)' },
    { color: '#a855f7', label: 'Violeta (Auxiliar)' }
  ];

  function svgToDataUrl(svgStr) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const nodes = state.modules.hazop.nodes || [];
    const { esc } = Pesimist.UI;

    if (!selectedNodeId || !nodes.some((n) => n.id === selectedNodeId)) {
      selectedNodeId = nodes.length ? nodes[0].id : '';
    }
    const activeNode = nodes.find((n) => n.id === selectedNodeId) || null;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Marcador Visual de P&amp;ID (Node Coloring &amp; Markup)</h1>
          <p>Carga un plano P&amp;ID real (PNG/JPG/SVG) o usa el diagrama del nodo para pintar límites de nodos, marcar Spec Breaks y colocar pines de escenarios.</p>
        </div>
        <div class="row" style="flex-wrap:wrap;">
          <button type="button" class="btn" id="pm-manual">📘 Manual Marcador P&amp;ID</button>
          <button type="button" class="btn btn-primary" id="pm-load-img" ${activeNode ? '' : 'disabled'}>📂 Cargar P&amp;ID (PNG/JPG/SVG)</button>
          <input type="file" id="pm-file-inp" accept="image/png,image/jpeg,image/webp,image/svg+xml" style="display:none;" />
          <button type="button" class="btn" id="pm-export-png" ${activeNode ? '' : 'disabled'}>⬇ Descargar P&amp;ID Marcado (.png)</button>
        </div>
      </div>

      ${activeNode ? `
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap;gap:10px;">
            <div class="row" style="flex-wrap:wrap;">
              <label for="pm-node-sel" style="font-weight:600;font-size:13px;">Nodo:</label>
              <select id="pm-node-sel" class="select" style="width:auto;max-width:340px;">
                ${nodes.map((n) => `<option value="${n.id}" ${n.id === selectedNodeId ? 'selected' : ''}>${esc(n.code)} — ${esc(n.name)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-sm ${activeTool === 'highlight' ? 'btn-primary' : ''}" id="pm-tool-hl">🖍 Resaltador Nodo</button>
              <button type="button" class="btn btn-sm ${activeTool === 'pin' ? 'btn-primary' : ''}" id="pm-tool-pin">📍 Colocar Pin</button>
            </div>
            <div class="row" style="flex-wrap:wrap;">
              ${PALETTE.map((p) => `
                <button type="button" data-pm-col="${p.color}" title="${esc(p.label)}"
                  style="width:24px;height:24px;border-radius:50%;border:2px solid ${activeColor === p.color ? 'var(--text-primary)' : 'transparent'};background:${p.color};cursor:pointer;"></button>
              `).join('')}
              <label class="row muted" style="font-size:11.5px;margin-left:6px;">Grosor:
                <input type="range" id="pm-size" min="6" max="42" value="${brushSize}" style="width:76px;" />
              </label>
              <button type="button" class="btn btn-sm" id="pm-undo">↶ Deshacer</button>
              <button type="button" class="btn btn-sm btn-danger" id="pm-clear">Limpiar marcas</button>
            </div>
          </div>
          <div class="card-body" style="background:#0b1118;text-align:center;overflow:auto;">
            <canvas id="pm-canvas" width="960" height="500" style="max-width:100%;border-radius:8px;border:1px solid #334155;cursor:${activeTool === 'pin' ? 'crosshair' : 'cell'};background:#0f172a;"></canvas>
            <div class="muted" style="margin-top:8px;color:#94a3b8;">
              ${activeTool === 'highlight'
                ? 'Arrastra sobre el plano para pintar/resaltar el límite del Nodo con color translúcido.'
                : 'Haz clic en cualquier equipo o válvula del plano para fijar un Pin etiquetado (ej. "Spec Break 900#→150#").'}
            </div>
          </div>
        </div>
      ` : `<div class="empty-state"><h3>Sin nodos creados</h3><p>Crea un nodo en HAZOP primero para marcar su P&amp;ID.</p></div>`}
    `;

    container.querySelector('#pm-manual').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('pidmarkup'));
    if (!activeNode) return;

    const canvas = container.querySelector('#pm-canvas');
    const ctx = canvas.getContext('2d');
    let bgImg = null;
    let drawing = false;
    let currentStroke = null;

    const getMarkup = () => {
      const fresh = Pesimist.Store.getState().modules.hazop.nodes.find((n) => n.id === activeNode.id);
      return {
        image: (fresh && fresh.pidImageData) || (fresh && fresh.diagramSvg ? svgToDataUrl(fresh.diagramSvg) : ''),
        strokes: (fresh && Array.isArray(fresh.pidStrokes)) ? fresh.pidStrokes : [],
        pins: (fresh && Array.isArray(fresh.pidPins)) ? fresh.pidPins : []
      };
    };

    const redraw = () => {
      const { strokes, pins } = getMarkup();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const scale = Math.min(canvas.width / bgImg.naturalWidth, canvas.height / bgImg.naturalHeight);
        const w = bgImg.naturalWidth * scale;
        const h = bgImg.naturalHeight * scale;
        ctx.drawImage(bgImg, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      } else {
        ctx.fillStyle = '#64748b';
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Carga un plano P&ID (PNG/JPG/SVG) con el botón superior para empezar a marcar el nodo', canvas.width / 2, canvas.height / 2);
      }

      // Draw translucent highlighter strokes
      const allStrokes = currentStroke ? [...strokes, currentStroke] : strokes;
      allStrokes.forEach((st) => {
        if (!st.points || st.points.length < 2) return;
        ctx.save();
        ctx.strokeStyle = st.color || '#eab308';
        ctx.globalAlpha = 0.36;
        ctx.lineWidth = st.size || 18;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(st.points[0].x, st.points[0].y);
        for (let i = 1; i < st.points.length; i++) ctx.lineTo(st.points[i].x, st.points[i].y);
        ctx.stroke();
        ctx.restore();
      });

      // Draw labeled pins
      pins.forEach((p, idx) => {
        ctx.save();
        ctx.fillStyle = p.color || '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), p.x, p.y);
        if (p.label) {
          ctx.font = 'bold 11px sans-serif';
          const tw = ctx.measureText(p.label).width + 12;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.fillRect(p.x + 14, p.y - 11, tw, 22);
          ctx.strokeStyle = p.color || '#ef4444';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(p.x + 14, p.y - 11, tw, 22);
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'left';
          ctx.fillText(p.label, p.x + 20, p.y);
        }
        ctx.restore();
      });
    };

    const loadBg = () => {
      const { image } = getMarkup();
      if (image) {
        bgImg = new Image();
        bgImg.onload = redraw;
        bgImg.src = image;
      } else {
        bgImg = null;
        redraw();
      }
    };
    loadBg();

    const getCanvasPos = (ev) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: Math.round(((ev.clientX - rect.left) / rect.width) * canvas.width),
        y: Math.round(((ev.clientY - rect.top) / rect.height) * canvas.height)
      };
    };

    canvas.addEventListener('mousedown', (ev) => {
      const pos = getCanvasPos(ev);
      if (activeTool === 'pin') {
        const label = prompt('Etiqueta del Pin (ej. "Spec Break 900#→150#" o "PSV-101"):', '');
        if (label === null) return;
        Pesimist.Store.mutate((s) => {
          const nd = s.modules.hazop.nodes.find((n) => n.id === activeNode.id);
          if (nd) {
            if (!Array.isArray(nd.pidPins)) nd.pidPins = [];
            nd.pidPins.push({ id: Pesimist.Schema.uid('pin'), x: pos.x, y: pos.y, color: activeColor, label: label.trim() });
          }
        }, { reason: 'silent_cell' });
        redraw();
        return;
      }
      drawing = true;
      currentStroke = { color: activeColor, size: brushSize, points: [pos] };
    });

    canvas.addEventListener('mousemove', (ev) => {
      if (!drawing || !currentStroke) return;
      currentStroke.points.push(getCanvasPos(ev));
      redraw();
    });

    const finishStroke = () => {
      if (!drawing || !currentStroke) return;
      drawing = false;
      const finished = currentStroke;
      currentStroke = null;
      if (finished.points.length >= 2) {
        Pesimist.Store.mutate((s) => {
          const nd = s.modules.hazop.nodes.find((n) => n.id === activeNode.id);
          if (nd) {
            if (!Array.isArray(nd.pidStrokes)) nd.pidStrokes = [];
            nd.pidStrokes.push(finished);
          }
        }, { reason: 'silent_cell' });
      }
      redraw();
    };
    canvas.addEventListener('mouseup', finishStroke);
    canvas.addEventListener('mouseleave', finishStroke);

    // Controls
    container.querySelector('#pm-node-sel').addEventListener('change', (e) => { selectedNodeId = e.target.value; render(container); });
    container.querySelector('#pm-tool-hl').addEventListener('click', () => { activeTool = 'highlight'; render(container); });
    container.querySelector('#pm-tool-pin').addEventListener('click', () => { activeTool = 'pin'; render(container); });
    container.querySelectorAll('[data-pm-col]').forEach((b) => {
      b.addEventListener('click', () => { activeColor = b.dataset.pmCol; render(container); });
    });
    container.querySelector('#pm-size').addEventListener('input', (e) => { brushSize = Number(e.target.value); });

    container.querySelector('#pm-undo').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        const nd = s.modules.hazop.nodes.find((n) => n.id === activeNode.id);
        if (!nd) return;
        if (activeTool === 'pin' && nd.pidPins && nd.pidPins.length) nd.pidPins.pop();
        else if (nd.pidStrokes && nd.pidStrokes.length) nd.pidStrokes.pop();
      }, { reason: 'silent_cell' });
      redraw();
    });

    container.querySelector('#pm-clear').addEventListener('click', () => {
      if (confirm('¿Limpiar todos los resaltados y pines de este P&ID?')) {
        Pesimist.Store.mutate((s) => {
          const nd = s.modules.hazop.nodes.find((n) => n.id === activeNode.id);
          if (nd) { nd.pidStrokes = []; nd.pidPins = []; }
        }, { reason: 'silent_cell' });
        redraw();
      }
    });

    const fInp = container.querySelector('#pm-file-inp');
    container.querySelector('#pm-load-img').addEventListener('click', () => fInp.click());
    fInp.addEventListener('change', () => {
      if (!fInp.files || !fInp.files[0]) return;
      const r = new FileReader();
      r.onload = () => {
        Pesimist.Store.mutate((s) => {
          const nd = s.modules.hazop.nodes.find((n) => n.id === activeNode.id);
          if (nd) nd.pidImageData = String(r.result || '');
        }, { reason: 'silent_cell' });
        loadBg();
        Pesimist.UI.toast('Plano P&ID cargado en el nodo.');
      };
      r.readAsDataURL(fInp.files[0]);
      fInp.value = '';
    });

    container.querySelector('#pm-export-png').addEventListener('click', () => {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `PID_Marcado_${activeNode.code}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      Pesimist.UI.toast(`P&ID marcado descargado: PID_Marcado_${activeNode.code}.png`);
    });
  }

  Pesimist.Modules.PidMarkup = { render };
})(window);
