/* ==========================================================================
   Pesimist — Engineering Screening Calculators (Chevron Overpressure, PST, BLEVE)
   Fast, 100% offline phenomenological calculators for PHA / LOPA workshops
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  // Persisted UI state during session
  const calc = {
    pMax: 110,
    mawp: 19,
    pstMode: 'liquid', // 'liquid' | 'gas'
    pstVol: 6.5,       // m3
    pstFlow: 30,       // m3/h (liquid) or Sm3/h (gas)
    pstDeltaP: 5,      // bar (gas mode)
    bleveMass: 5000    // kg
  };

  function evalOverpressure(pMax, mawp) {
    const ratio = mawp > 0 ? (pMax / mawp) * 100 : 0;
    if (ratio <= 110) {
      return { ratio, cls: 'risk-low', badge: '≤ 110% MAWP (S1–S2)', lopa: 'No requerido', desc: 'Dentro del +10% de acumulación ASME VIII / criterio Chevron. LOPC improbable salvo corrosión severa.' };
    }
    if (ratio <= 133) {
      return { ratio, cls: 'risk-medium', badge: '110–133% MAWP (S2–S3)', lopa: 'Opcional (evaluar fluido)', desc: 'Debajo de prueba hidrostática (1.3× MAWP). Fuga posible por bridas/juntas; ruptura catastrófica improbable.' };
    }
    if (ratio <= 150) {
      return { ratio, cls: 'risk-high', badge: '133–150% MAWP (S3–S4)', lopa: 'Recomendado', desc: 'Supera prueba hidrostática; fluencia incipiente y fuga significativa creíble. Verificar PSV.' };
    }
    return { ratio, cls: 'risk-extreme', badge: '> 150% MAWP / SPEC BREAK (S4–S5)', lopa: 'OBLIGATORIO', desc: 'Ruptura catastrófica creíble (LOPC Mayor / VCE / Jet Fire). Exige PSV dimensionada + HIPPS / SIF SIL 2–3.' };
  }

  function evalPst(mode, vol, flow, deltaP) {
    let minutes = 0;
    if (flow > 0 && vol > 0) {
      if (mode === 'liquid') {
        minutes = (vol / flow) * 60;
      } else {
        // Isothermal approximation: V_std_needed ≈ V * ΔP(bar) / 1.01325
        const vStd = vol * (Math.max(0.1, deltaP) / 1.01325);
        minutes = (vStd / flow) * 60;
      }
    }
    if (minutes >= 15) {
      return { minutes, cls: 'risk-low', verdict: '✓ VÁLIDO para Alarma + Operador (≥ 15 min)', note: 'Cumple criterio CCPS de tiempo disponible para diagnóstico y acción humana independiente (PFD = 1E-1).' };
    }
    if (minutes >= 10) {
      return { minutes, cls: 'risk-medium', verdict: '⚠ MARGEN AJUSTADO (10–15 min)', note: 'Solo acreditar alarma humana si la acción es simple en sala de control (sin salida a campo) y con procedimiento dedicado.' };
    }
    return { minutes, cls: 'risk-extreme', verdict: '⛔ NO ACREDITAR Alarma Humana (< 10 min)', note: 'Evento demasiado rápido para respuesta humana confiable (CCPS). Requiere protección automática (PSV o SIF/SIS).' };
  }

  function evalBleve(massKg) {
    const m = Math.max(1, Number(massKg) || 1);
    const cbrt = Math.cbrt(m);
    const dMax = 5.8 * cbrt;      // meters (CCPS / TNO)
    const tComb = 0.45 * cbrt;    // seconds
    const hCenter = 0.75 * dMax;  // meters
    // Screening thermal radiation distances (indicative CCPS / API 752 fireball ratios)
    const r37 = 0.9 * dMax;       // ~37.5 kW/m2 (severe equipment/structural damage)
    const r12 = 1.6 * dMax;       // ~12.5 kW/m2 (fatality / plastic melting / ignition)
    const r47 = 2.6 * dMax;       // ~4.7 kW/m2 (2nd degree burns in ~20s — Facility Siting)
    return { m, dMax, tComb, hCenter, r37, r12, r47 };
  }

  function render(container) {
    const op = evalOverpressure(calc.pMax, calc.mawp);
    const pst = evalPst(calc.pstMode, calc.pstVol, calc.pstFlow, calc.pstDeltaP);
    const bl = evalBleve(calc.bleveMass);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Screening de Consecuencias y Process Safety Time (PST)</h1>
          <p>Calculadoras rápidas de ingeniería (Chevron/API 521, CCPS PST y BLEVE/API 752) para fundamentar Severidad e IPLs durante el taller.</p>
        </div>
        <div class="row">
          <button type="button" class="btn" id="scr-help">📘 Ver Criterio Sobrepresión</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:18px;">
        <!-- 1. Overpressure Screening -->
        <div class="card" style="margin:0;">
          <div class="card-header">
            <h3>1. Criterio de Sobrepresión ($P_{\\max}$ vs MAWP — Chevron / API 521)</h3>
            <span class="risk-pill ${op.cls}" style="cursor:default;">${op.ratio.toFixed(0)}% MAWP</span>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <div class="grid-2">
              <div class="field">
                <label for="op-pmax">Presión Fuente Máxima $P_{\\max}$ (barg)</label>
                <input id="op-pmax" type="number" step="any" class="input mono" value="${calc.pMax}" />
              </div>
              <div class="field">
                <label for="op-mawp">MAWP Equipo Receptor (barg)</label>
                <input id="op-mawp" type="number" step="any" class="input mono" value="${calc.mawp}" />
              </div>
            </div>
            <div class="${op.cls}" style="padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:12.5px;">
              <div><strong>Clasificación:</strong> ${op.badge} · <strong>LOPA:</strong> ${op.lopa}</div>
              <div style="margin-top:4px;">${op.desc}</div>
            </div>
          </div>
        </div>

        <!-- 2. Process Safety Time (PST) -->
        <div class="card" style="margin:0;">
          <div class="card-header">
            <h3>2. Process Safety Time (PST) — ¿Es válida la Alarma + Operador?</h3>
            <span class="risk-pill ${pst.cls}" style="cursor:default;">${pst.minutes.toFixed(1)} min</span>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <div class="grid-3">
              <div class="field">
                <label for="pst-mode">Tipo de Proceso</label>
                <select id="pst-mode" class="select">
                  <option value="liquid" ${calc.pstMode === 'liquid' ? 'selected' : ''}>Líquido (Llenado / Vaciado)</option>
                  <option value="gas" ${calc.pstMode === 'gas' ? 'selected' : ''}>Gas (Presurización)</option>
                </select>
              </div>
              <div class="field">
                <label for="pst-vol">Volumen Disponible (m³)</label>
                <input id="pst-vol" type="number" step="any" class="input mono" value="${calc.pstVol}" />
              </div>
              <div class="field">
                <label for="pst-flow">${calc.pstMode === 'liquid' ? 'Caudal Neto (m³/h)' : 'Caudal Gas (Sm³/h)'}</label>
                <input id="pst-flow" type="number" step="any" class="input mono" value="${calc.pstFlow}" />
              </div>
            </div>
            ${calc.pstMode === 'gas' ? `
              <div class="field">
                <label for="pst-dp">Margen ΔP desde Alarma hasta MAWP (bar)</label>
                <input id="pst-dp" type="number" step="any" class="input mono" value="${calc.pstDeltaP}" />
              </div>
            ` : ''}
            <div class="${pst.cls}" style="padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:12.5px;">
              <div><strong>${pst.verdict}</strong></div>
              <div style="margin-top:4px;">${pst.note}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. BLEVE / Fireball Screening -->
      <div class="card">
        <div class="card-header">
          <h3>3. Screening Rápido BLEVE / Bola de Fuego (CCPS — Facility Siting API 752/753)</h3>
          <span class="badge mono">D_max = 5.8·M^(1/3) · t = 0.45·M^(1/3)</span>
        </div>
        <div class="card-body">
          <div class="grid-4" style="margin-bottom:14px;">
            <div class="field">
              <label for="bl-mass">Masa de Hidrocarburo M (kg)</label>
              <input id="bl-mass" type="number" step="any" class="input mono" value="${calc.bleveMass}" />
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Diámetro Bola de Fuego</span>
              <span class="kpi-value" style="font-size:22px;color:var(--status-danger);">${bl.dMax.toFixed(1)} m</span>
              <span class="kpi-sub">Altura centro: ${bl.hCenter.toFixed(1)} m</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Duración de Combustión</span>
              <span class="kpi-value" style="font-size:22px;">${bl.tComb.toFixed(1)} s</span>
              <span class="kpi-sub">Evento térmico intenso</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Radio Daño Severo (37.5 kW/m²)</span>
              <span class="kpi-value" style="font-size:22px;color:var(--status-danger);">${bl.r37.toFixed(0)} m</span>
              <span class="kpi-sub">12.5 kW/m²: ${bl.r12.toFixed(0)} m · 4.7 kW/m²: ${bl.r47.toFixed(0)} m</span>
            </div>
          </div>
          <div class="muted" style="font-size:12px;">
            <strong>Nota de ingeniería:</strong> Resultados de orden de magnitud para screening rápido en taller HAZOP / Facility Siting (API 752/753). Para diseño definitivo de edificios anti-explosión realizar modelado detallado (PHAST / EFFECTS / ALOHA).
          </div>
        </div>
      </div>
    `;

    container.querySelector('#scr-help').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('overpressure'));

    const bindNum = (id, key) => {
      const el = container.querySelector(id);
      if (!el) return;
      el.addEventListener('change', () => {
        const v = Number(el.value);
        if (!isNaN(v) && v >= 0) { calc[key] = v; render(container); }
      });
    };
    bindNum('#op-pmax', 'pMax');
    bindNum('#op-mawp', 'mawp');
    bindNum('#pst-vol', 'pstVol');
    bindNum('#pst-flow', 'pstFlow');
    bindNum('#pst-dp', 'pstDeltaP');
    bindNum('#bl-mass', 'bleveMass');
    container.querySelector('#pst-mode').addEventListener('change', (e) => { calc.pstMode = e.target.value; render(container); });
  }

  Pesimist.Modules.Screening = { render, evalOverpressure, evalPst, evalBleve };
})(window);
