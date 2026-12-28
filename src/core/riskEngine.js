/* ==========================================================================
   Pesimist — Configurable 5x5 Risk Matrix & LOPA / SIL (IEC 61511) Engine
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  function createDefaultRiskMatrix() {
    return {
      name: 'Matriz Oil & Gas 5x5 (Estándar Pesimist)',
      severities: [
        {
          level: 1,
          label: 'Insignificante',
          targetFreq: 1e-1,
          P: 'Sin lesión o primeros auxilios menores',
          A: 'Sin impacto ambiental o derrame < 0.1 bbl contenido',
          E: 'Daño < USD 10k / Sin pérdida de producción',
          R: 'Sin impacto mediático'
        },
        {
          level: 2,
          label: 'Menor',
          targetFreq: 1e-2,
          P: 'Lesión con tratamiento médico (MTC)',
          A: 'Derrame menor (0.1–1 bbl) contenido en planta',
          E: 'Daño USD 10k–100k / Parada < 1 día',
          R: 'Queja local puntual'
        },
        {
          level: 3,
          label: 'Moderado',
          targetFreq: 1e-3,
          P: 'Lesión con tiempo perdido (LTI)',
          A: 'Derrame moderado (1–10 bbl), remediación localizada',
          E: 'Daño USD 100k–1M / Parada 1–7 días',
          R: 'Atención de prensa local / autoridad'
        },
        {
          level: 4,
          label: 'Mayor',
          targetFreq: 1e-4,
          P: 'Incapacidad permanente o 1 fatalidad',
          A: 'Derrame significativo (>10 bbl) fuera de límites',
          E: 'Daño USD 1M–10M / Parada prolongada',
          R: 'Cobertura regional / sanción regulatoria'
        },
        {
          level: 5,
          label: 'Catastrófico',
          targetFreq: 1e-5,
          P: 'Múltiples fatalidades',
          A: 'Daño ambiental masivo / irreversible',
          E: 'Daño > USD 10M / Pérdida total de unidad',
          R: 'Impacto nacional/internacional severo'
        }
      ],
      frequencies: [
        { code: 'A', label: 'Remoto', desc: '< 10⁻⁵ / año (Casi imposible en la industria)' },
        { code: 'B', label: 'Improbable', desc: '10⁻⁵ a 10⁻⁴ / año (Ha ocurrido en la industria)' },
        { code: 'C', label: 'Posible', desc: '10⁻⁴ a 10⁻³ / año (Ha ocurrido en la compañía)' },
        { code: 'D', label: 'Probable', desc: '10⁻³ a 10⁻² / año (Ocurre 1 vez en vida útil)' },
        { code: 'E', label: 'Frecuente', desc: '> 10⁻² / año (Ocurre varias veces en planta)' }
      ],
      grid: [
        ['low',    'low',    'low',    'medium', 'medium'], // S1
        ['low',    'low',    'medium', 'medium', 'high'],   // S2
        ['low',    'medium', 'medium', 'high',   'high'],   // S3
        ['medium', 'medium', 'high',   'extreme','extreme'],// S4
        ['medium', 'high',   'extreme','extreme','extreme'] // S5
      ],
      levels: {
        low:     { label: 'BAJO',    short: 'B',  rank: 1, action: 'Tolerable — Mantener controles rutinarios' },
        medium:  { label: 'MEDIO',   short: 'M',  rank: 2, action: 'ALARP — Evaluar mejoras costo-efectivas' },
        high:    { label: 'ALTO',    short: 'A',  rank: 3, action: 'No deseable — Requiere mitigación / evaluar LOPA' },
        extreme: { label: 'EXTREMO', short: 'E',  rank: 4, action: 'Intolerable — Acción inmediata / LOPA obligatorio' }
      }
    };
  }

  function evaluateRisk(riskObj, matrix) {
    if (!riskObj || !matrix) {
      return { assigned: false, level: 'none', label: 'Sin evaluar', code: '—', rank: 0, maxSeverity: 0, receptor: '', freqCode: '' };
    }
    const receptors = ['P', 'A', 'E', 'R'];
    let maxS = 0;
    let maxRec = '';
    for (const r of receptors) {
      const val = Number(riskObj[r] || 0);
      if (val > maxS) {
        maxS = val;
        maxRec = r;
      }
    }
    const freqIdx = matrix.frequencies.findIndex((f) => f.code === riskObj.F);
    if (maxS < 1 || maxS > 5 || freqIdx < 0) {
      return { assigned: false, level: 'none', label: 'Sin evaluar', code: '—', rank: 0, maxSeverity: maxS, receptor: maxRec, freqCode: riskObj.F || '' };
    }
    const levelKey = (matrix.grid[maxS - 1] && matrix.grid[maxS - 1][freqIdx]) || 'low';
    const meta = matrix.levels[levelKey] || { label: levelKey.toUpperCase(), short: '?', rank: 0 };
    return {
      assigned: true,
      level: levelKey,
      label: meta.label,
      short: meta.short,
      rank: meta.rank || ({ low: 1, medium: 2, high: 3, extreme: 4 }[levelKey] || 0),
      maxSeverity: maxS,
      receptor: maxRec,
      freqCode: riskObj.F,
      freqIndex: freqIdx,
      code: `${maxS}${riskObj.F}`,
      badgeText: `${maxS}${riskObj.F} · ${meta.label}`
    };
  }

  function cycleCellLevel(current) {
    const order = ['low', 'medium', 'high', 'extreme'];
    const idx = order.indexOf(current);
    return order[(idx + 1) % order.length];
  }

  /**
   * LOPA / SIL Evaluator (CCPS LOPA & IEC 61511)
   * f_mitigated = f_initiating * prod(conditional_modifiers) * prod(PFD_active_IPLs)
   * RRF_required = f_mitigated / f_target
   */
  function evaluateLopa(study) {
    const fi = Math.max(0, Number(study.initiatingFreq) || 0);
    const target = Math.max(1e-12, Number(study.targetFreq) || 1e-5);
    const mods = Array.isArray(study.modifiers) ? study.modifiers : [];
    const ipls = Array.isArray(study.ipls) ? study.ipls : [];

    let modProduct = 1;
    for (const m of mods) {
      const p = Number(m.prob);
      if (!isNaN(p) && p > 0 && p <= 1) modProduct *= p;
    }

    let pfdProduct = 1;
    let activeIplCount = 0;
    let excludedIplCount = 0;
    let bpcsCount = 0;
    const warnings = [];
    const excludedIds = new Set();
    const seenTags = new Map();
    const ieTag = (study.ieInstrumentTag || '').trim().toUpperCase();

    for (const ipl of ipls) {
      if (ipl.enabled === false) continue;
      const pfd = Number(ipl.pfd);
      if (isNaN(pfd) || pfd <= 0 || pfd > 1) continue;

      const tag = (ipl.instrumentTag || '').trim().toUpperCase();
      let excludedReason = '';

      if (ipl.sharedInstrument) {
        excludedReason = `Falla de Causa Común (CCPS): "${ipl.text}" comparte instrumento/lazo → EXCLUIDA del cálculo (PFD efectivo = 1.0).`;
      } else if (tag && ieTag && tag === ieTag) {
        excludedReason = `Instrumento Compartido con Causa (${tag}): "${ipl.text}" usa el mismo Tag que el evento iniciador → EXCLUIDA del cálculo (PFD efectivo = 1.0).`;
      } else if (tag && seenTags.has(tag)) {
        excludedReason = `Doble Conteo de Instrumento (${tag}): "${ipl.text}" comparte Tag con "${seenTags.get(tag)}" → EXCLUIDA del cálculo (PFD efectivo = 1.0).`;
      } else if (ipl.iplType === 'bpcs' && study.ieConflict === 'bpcs') {
        excludedReason = `Conflicto Causa Común BPCS (CCPS): El evento iniciador es falla de BPCS y "${ipl.text}" es BPCS sin tag independiente verificado → EXCLUIDA del cálculo (PFD efectivo = 1.0).`;
      } else if (ipl.iplType === 'bpcs' && bpcsCount >= 1) {
        excludedReason = `Regla CCPS de Independencia: Máximo 1 lazo BPCS por escenario. "${ipl.text}" → EXCLUIDA del cálculo (PFD efectivo = 1.0).`;
      }

      if (excludedReason) {
        excludedIds.add(ipl.id);
        excludedIplCount++;
        warnings.push(excludedReason);
        continue; // AUD-01 FIX: Do NOT multiply invalid IPL into pfdProduct!
      }

      if (ipl.iplType === 'bpcs') bpcsCount++;
      if (tag) seenTags.set(tag, ipl.text);

      // Apply CCPS PFD floor warnings (still flag if user enters unrealistically low PFD)
      if (pfd < 1e-1 && ipl.iplType === 'bpcs') {
        warnings.push('Regla CCPS: Un lazo BPCS no debe acreditarse con PFD < 0.1 (1E-1).');
      }
      if (pfd < 1e-1 && ipl.iplType === 'alarm') {
        warnings.push('Regla CCPS: Una alarma con respuesta de operador estándar no debe acreditarse con PFD < 0.1 sin análisis HRA dedicado.');
      }

      pfdProduct *= pfd;
      activeIplCount++;
    }

    const unmitigatedFreq = fi * modProduct;
    const mitigatedFreq = unmitigatedFreq * pfdProduct;
    const rrf = target > 0 ? mitigatedFreq / target : 0;

    let silCode = 'OK';
    let silLabel = 'Tolerable (Sin SIF)';
    let silClass = 'low';
    let pfdTarget = null;

    const eps = 1e-9;
    if (rrf <= 1 + eps) {
      silCode = 'OK';
      silLabel = 'Tolerable (Sin SIF)';
      silClass = 'low';
    } else if (rrf <= 10 + eps) {
      silCode = 'SIL a / Mitigar';
      silLabel = 'Brecha ≤ 10 (Mitigar / SIL 1)';
      silClass = 'medium';
      pfdTarget = 1 / rrf;
    } else if (rrf <= 100 + eps) {
      silCode = 'SIL 1';
      silLabel = 'SIL 1 (IEC 61511)';
      silClass = 'medium';
      pfdTarget = 1 / rrf;
    } else if (rrf <= 1000 + eps) {
      silCode = 'SIL 2';
      silLabel = 'SIL 2 (IEC 61511)';
      silClass = 'high';
      pfdTarget = 1 / rrf;
    } else if (rrf <= 10000 + eps) {
      silCode = 'SIL 3';
      silLabel = 'SIL 3 (IEC 61511)';
      silClass = 'extreme';
      pfdTarget = 1 / rrf;
    } else {
      silCode = '> SIL 3';
      silLabel = 'Rediseño Obligatorio (> SIL 3)';
      silClass = 'extreme';
      pfdTarget = 1 / rrf;
      warnings.push('IEC 61511 / CCPS: RRF > 10,000 supera SIL 3. Se requiere rediseño intrínsecamente seguro o agregar capas independientes (PSV, contención, etc.).');
    }

    return {
      fi,
      target,
      modProduct,
      pfdProduct,
      activeIplCount,
      excludedIplCount,
      excludedIds: Array.from(excludedIds),
      unmitigatedFreq,
      mitigatedFreq,
      rrf,
      pfdTarget,
      silCode,
      silLabel,
      silClass,
      warnings
    };
  }

  function fmtSci(val) {
    if (val === 0) return '0';
    if (!isFinite(val)) return '—';
    if (val >= 0.01 && val < 1000) return Number(val.toPrecision(3)).toString();
    return val.toExponential(2).replace('e', 'E');
  }

  /**
   * Real-time PHA Guardrails (HAZOP & What-If)
   * Detects classic facilitator/beginner errors before data becomes invalid.
   */
  function parseTags(str) {
    return String(str || '')
      .split(/[,;]+/)
      .map((t) => t.trim().toUpperCase())
      .filter(Boolean);
  }

  function auditScenarioGuardrails(scenario, matrix) {
    const alerts = [];
    const inh = evaluateRisk(scenario.inherentRisk, matrix);
    const res = evaluateRisk(scenario.residualRisk, matrix);
    const sgs = Array.isArray(scenario.safeguards) ? scenario.safeguards : [];

    // Guardrail 1: Reducing Severity using only preventive safeguards
    const hasMitigation = sgs.some((g) => g.iplType === 'passive' || g.iplType === 'mitigation');
    if (inh.assigned && res.assigned && res.maxSeverity < inh.maxSeverity && !hasMitigation) {
      alerts.push({
        level: 'high',
        code: 'SEV_REDUCED',
        msg: `Severidad reducida (${inh.maxSeverity}→${res.maxSeverity}) sin salvaguarda mitigadora pasiva. Alarmas/PSV/SIS solo reducen Frecuencia (CCPS).`
      });
    }

    // Guardrail 2: Shared instrument / common-cause failure across safeguards or with cause (supports multiple comma-separated tags)
    const causeTags = new Set(parseTags(scenario.causeInstrumentTag));
    const seen = new Set();
    for (const g of sgs) {
      const sgTags = parseTags(g.instrumentTag);
      if (g.sharedInstrument) {
        alerts.push({
          level: 'extreme',
          code: 'SHARED_INST',
          msg: `Causa común: "${g.text}" comparte instrumento/lazo. No contar como salvaguarda independiente.`
        });
      }
      for (const tag of sgTags) {
        if (causeTags.has(tag)) {
          alerts.push({
            level: 'extreme',
            code: 'CAUSE_TAG_MATCH',
            msg: `Mismo instrumento (${tag}) en causa y salvaguarda "${g.text}". ¡No independiente!`
          });
        }
        if (seen.has(tag)) {
          alerts.push({
            level: 'extreme',
            code: 'DUP_TAG',
            msg: `Instrumento duplicado (${tag}) en múltiples salvaguardas. Riesgo de doble conteo.`
          });
        }
        seen.add(tag);
      }
    }

    // Guardrail 3: High/Extreme residual risk without recommendation or LOPA
    if (res.assigned && (res.level === 'high' || res.level === 'extreme') && !(scenario.recommendations || '').trim() && !scenario.requireLopa) {
      alerts.push({
        level: 'medium',
        code: 'NO_ACTION',
        msg: `Riesgo residual ${res.label} sin recomendación ni envío a LOPA.`
      });
    }

    return alerts;
  }

  Pesimist.RiskEngine = {
    createDefaultRiskMatrix,
    evaluateRisk,
    cycleCellLevel,
    evaluateLopa,
    auditScenarioGuardrails,
    fmtSci
  };
})(window);
