/* ==========================================================================
   Pesimist — SIF / SIL Hardware Verification (IEC 61511) & SRS Generator
   Simplified IEC 61508 / IEC 61511 PFDavg equations for 1oo1, 1oo2, 2oo3
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  function calcSubPfd(sub, tiHours, beta) {
    const ldu = Math.max(0, Number(sub.lambdaDu) || 0);
    const b = Math.min(1, Math.max(0, Number(beta) || 0.05));
    const lt = ldu * tiHours;
    if (sub.arch === '1oo2') {
      return ((1 - b) * lt) ** 2 / 3 + (b * lt) / 2;
    }
    if (sub.arch === '2oo3') {
      return ((1 - b) * lt) ** 2 + (b * lt) / 2;
    }
    // 1oo1 default
    return lt / 2;
  }

  function evaluateSif(loop) {
    const tiHours = Math.max(1, (Number(loop.testIntervalYears) || 1) * 8760);
    const beta = Number(loop.beta) || 0.05;
    const pfdS = calcSubPfd(loop.sensor, tiHours, beta);
    const pfdL = calcSubPfd(loop.logic, tiHours, beta);
    const pfdF = calcSubPfd(loop.finalEl, tiHours, beta);
    const pfdTotal = pfdS + pfdL + pfdF;
    const rrf = pfdTotal > 0 ? 1 / pfdTotal : Infinity;

    let achievedSil = 0;
    if (pfdTotal < 1e-4) achievedSil = 4;
    else if (pfdTotal < 1e-3) achievedSil = 3;
    else if (pfdTotal < 1e-2) achievedSil = 2;
    else if (pfdTotal < 1e-1) achievedSil = 1;

    const targetSil = Number(loop.targetSil) || 1;
    const ok = achievedSil >= targetSil;
    return { tiHours, pfdS, pfdL, pfdF, pfdTotal, rrf, achievedSil, targetSil, ok };
  }

  function downloadSrsMarkdown(loop, ev, project) {
    const { fmtSci } = Pesimist.RiskEngine;
    const md = [
      `# Safety Requirements Specification (SRS) — ${loop.tag}`,
      '',
      `- **Proyecto:** ${project.meta.name}`,
      `- **Referencia LOPA:** ${loop.lopaRef || '—'}`,
      `- **SIL Objetivo (IEC 61511):** SIL ${ev.targetSil}`,
      `- **SIL Alcanzado:** SIL ${ev.achievedSil} (**${ev.ok ? 'CUMPLE' : 'NO CUMPLE'}**)`,
      `- **PFDavg Total:** \`${fmtSci(ev.pfdTotal)}\` (RRF = \`${fmtSci(ev.rrf)}\`)`,
      `- **Intervalo de Prueba Funcional ($T_I$):** ${loop.testIntervalYears} año(s) (${ev.tiHours} h) · Factor Causa Común $\\beta = ${loop.beta}$`,
      '',
      '## Arquitectura Verificada por Subsistema',
      '| Subsistema | Descripción | Votación | $\\lambda_{DU}$ (/h) | $\\text{PFD}_{avg}$ |',
      '| :--- | :--- | :---: | :---: | :---: |',
      `| **Sensor** | ${loop.sensor.desc} | \`${loop.sensor.arch}\` | \`${fmtSci(loop.sensor.lambdaDu)}\` | \`${fmtSci(ev.pfdS)}\` |`,
      `| **Logic Solver (SIS)** | ${loop.logic.desc} | \`${loop.logic.arch}\` | \`${fmtSci(loop.logic.lambdaDu)}\` | \`${fmtSci(ev.pfdL)}\` |`,
      `| **Elemento Final** | ${loop.finalEl.desc} | \`${loop.finalEl.arch}\` | \`${fmtSci(loop.finalEl.lambdaDu)}\` | \`${fmtSci(ev.pfdF)}\` |`
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SRS_${(loop.tag || 'SIF').replace(/[^a-zA-Z0-9_-]+/g, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Pesimist.UI.toast(`Hoja SRS descargada para ${loop.tag}.`);
  }

  function render(container) {
    const state = Pesimist.Store.getState();
    const loops = (state.modules.sif && state.modules.sif.loops) || [];
    const { esc } = Pesimist.UI;
    const { fmtSci } = Pesimist.RiskEngine;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Verificador Hardware SIF / SIL (IEC 61511) y Generador SRS</h1>
          <p>Calcula $\\text{PFD}_{avg}$ real de Sensor + Logic Solver + Elemento Final (<code>1oo1</code>, <code>1oo2</code>, <code>2oo3</code>) y emite la especificación SRS.</p>
        </div>
        <div class="row">
          <button type="button" class="btn" id="sif-manual">📘 Manual SIF / SIL</button>
          <button type="button" class="btn btn-primary" id="sif-add">+ Nuevo Lazo SIF</button>
        </div>
      </div>

      ${loops.length ? loops.map((lp) => {
        const ev = evaluateSif(lp);
        const subRow = (key, label, sub, pfd) => `
          <tr>
            <td><strong>${label}</strong></td>
            <td><input class="cell-input" data-sif="${lp.id}" data-sub="${key}" data-f="desc" value="${esc(sub.desc)}" /></td>
            <td>
              <select class="cell-select mono" data-sif="${lp.id}" data-sub="${key}" data-f="arch">
                <option value="1oo1" ${sub.arch === '1oo1' ? 'selected' : ''}>1oo1</option>
                <option value="1oo2" ${sub.arch === '1oo2' ? 'selected' : ''}>1oo2</option>
                <option value="2oo3" ${sub.arch === '2oo3' ? 'selected' : ''}>2oo3</option>
              </select>
            </td>
            <td><input class="cell-input mono" data-sif="${lp.id}" data-sub="${key}" data-f="lambdaDu" value="${esc(sub.lambdaDu)}" /></td>
            <td class="mono" style="text-align:center;font-weight:700;">${fmtSci(pfd)}</td>
          </tr>
        `;
        return `
          <div class="card">
            <div class="card-header" style="flex-wrap:wrap;gap:10px;">
              <div class="row" style="flex:1;">
                <input class="input mono" style="font-weight:700;max-width:300px;" data-sif-top="${lp.id}" data-f="tag" value="${esc(lp.tag)}" />
                <span class="badge">LOPA: ${esc(lp.lopaRef || '—')}</span>
              </div>
              <div class="row">
                <span class="risk-pill ${ev.ok ? 'risk-low' : 'risk-extreme'}" style="cursor:default;">
                  ${ev.ok ? `✓ CUMPLE SIL ${ev.targetSil} (Alcanza SIL ${ev.achievedSil})` : `⛔ NO CUMPLE SIL ${ev.targetSil} (Alcanza SIL ${ev.achievedSil})`}
                </span>
                <button type="button" class="btn btn-sm" data-sif-ce="${lp.id}" title="Agregar este lazo SIF a la Matriz Causa–Efecto">→ C&amp;E</button>
                <button type="button" class="btn btn-sm btn-primary" data-sif-srs="${lp.id}">📄 Descargar SRS (.md)</button>
                <button type="button" class="btn btn-sm btn-danger" data-sif-del="${lp.id}">✕</button>
              </div>
            </div>
            <div class="card-body">
              <div class="grid-4" style="margin-bottom:14px;">
                <div class="field">
                  <label>SIL Objetivo</label>
                  <select class="select mono" data-sif-top="${lp.id}" data-f="targetSil">
                    <option value="1" ${Number(lp.targetSil) === 1 ? 'selected' : ''}>SIL 1 (PFD &lt; 1E-1)</option>
                    <option value="2" ${Number(lp.targetSil) === 2 ? 'selected' : ''}>SIL 2 (PFD &lt; 1E-2)</option>
                    <option value="3" ${Number(lp.targetSil) === 3 ? 'selected' : ''}>SIL 3 (PFD &lt; 1E-3)</option>
                  </select>
                </div>
                <div class="field">
                  <label>Intervalo Prueba T_I (años)</label>
                  <input class="input mono" data-sif-top="${lp.id}" data-f="testIntervalYears" value="${esc(lp.testIntervalYears)}" />
                </div>
                <div class="field">
                  <label>Factor Causa Común (β)</label>
                  <input class="input mono" data-sif-top="${lp.id}" data-f="beta" value="${esc(lp.beta)}" />
                </div>
                <div class="kpi-card" style="padding:8px 12px;">
                  <span class="kpi-label">PFDavg Total / RRF</span>
                  <span class="mono" style="font-size:16px;font-weight:700;">${fmtSci(ev.pfdTotal)} · RRF ${fmtSci(ev.rrf)}</span>
                </div>
              </div>
              <table class="data-table">
                <thead><tr><th style="width:130px;">Subsistema</th><th>Descripción Hardware</th><th style="width:90px;">Votación</th><th style="width:120px;">λ_DU (/hora)</th><th style="width:110px;text-align:center;">PFD_avg</th></tr></thead>
                <tbody>
                  ${subRow('sensor', 'Sensor', lp.sensor, ev.pfdS)}
                  ${subRow('logic', 'Logic Solver', lp.logic, ev.pfdL)}
                  ${subRow('finalEl', 'Elemento Final', lp.finalEl, ev.pfdF)}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }).join('') : `<div class="empty-state"><h3>Sin lazos SIF</h3><p>Crea un lazo SIF para verificar su arquitectura hardware según IEC 61511.</p></div>`}
    `;

    container.querySelector('#sif-manual').addEventListener('click', () => Pesimist.Modules.Help.openContextualHelp('sif'));
    container.querySelector('#sif-add').addEventListener('click', () => {
      Pesimist.Store.mutate((s) => {
        if (!s.modules.sif) s.modules.sif = { loops: [] };
        s.modules.sif.loops.push({
          id: Pesimist.Schema.uid('sif'),
          tag: `SIF-${String(s.modules.sif.loops.length + 1).padStart(2, '0')}`,
          lopaRef: '',
          targetSil: 2,
          testIntervalYears: 1,
          beta: 0.05,
          sensor:  { desc: 'Transmisor certificado SIL 2', arch: '1oo2', lambdaDu: 5e-7 },
          logic:   { desc: 'PLC de Seguridad SIS', arch: '1oo1', lambdaDu: 1e-7 },
          finalEl: { desc: 'Válvula de corte XV + solenoide', arch: '1oo1', lambdaDu: 1.2e-6 }
        });
      });
    });

    container.querySelectorAll('[data-sif-top]').forEach((el) => {
      el.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const lp = s.modules.sif.loops.find((x) => x.id === el.dataset.sifTop);
          if (!lp) return;
          const f = el.dataset.f;
          lp[f] = ['targetSil', 'testIntervalYears', 'beta'].includes(f) ? Number(el.value.replace(',', '.')) : el.value;
        });
      });
    });

    container.querySelectorAll('[data-sif]').forEach((el) => {
      el.addEventListener('change', () => {
        Pesimist.Store.mutate((s) => {
          const lp = s.modules.sif.loops.find((x) => x.id === el.dataset.sif);
          if (!lp) return;
          const sub = lp[el.dataset.sub];
          if (!sub) return;
          sub[el.dataset.f] = el.dataset.f === 'lambdaDu' ? Number(el.value.replace(',', '.')) : el.value;
        });
      });
    });

    container.querySelectorAll('[data-sif-ce]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lp = loops.find((x) => x.id === btn.dataset.sifCe);
        if (!lp) return;
        Pesimist.Store.mutate((s) => {
          if (!s.modules.causeEffect) s.modules.causeEffect = { causes: [], effects: [], grid: {} };
          s.modules.causeEffect.causes.push({
            id: Pesimist.Schema.uid('ce_c'),
            tag: lp.tag,
            desc: lp.sensor.desc,
            type: `SIS (SIL ${lp.targetSil})`
          });
        });
        Pesimist.UI.toast(`Lazo ${lp.tag} enviado a Matriz Causa–Efecto.`);
        Pesimist.App.navigate('causeEffect');
      });
    });

    container.querySelectorAll('[data-sif-srs]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lp = loops.find((x) => x.id === btn.dataset.sifSrs);
        if (lp) downloadSrsMarkdown(lp, evaluateSif(lp), state);
      });
    });

    container.querySelectorAll('[data-sif-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('¿Eliminar este lazo SIF?')) {
          Pesimist.Store.mutate((s) => { s.modules.sif.loops = s.modules.sif.loops.filter((x) => x.id !== btn.dataset.sifDel); });
        }
      });
    });
  }

  Pesimist.Modules.SifCalc = { render, evaluateSif };
})(window);
