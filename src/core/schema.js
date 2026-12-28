/* ==========================================================================
   Pesimist — Universal PSM Data Schema (v1.2.0) & 5-Case Complete Demo Suite
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createEmptyProject() {
    const now = new Date().toISOString();
    return {
      schemaVersion: '1.2.0',
      app: 'Pesimist',
      meta: {
        id: uid('proj'),
        name: 'Nuevo Estudio PSM',
        facility: '',
        unit: '',
        client: '',
        revision: 'Rev. A',
        standard: 'IEC 61882 / CCPS RBPS / IEC 61511 / API 521',
        createdAt: now,
        updatedAt: now
      },
      psi: { pids: [], equipment: [], notes: '' },
      team: [],
      sessions: [],          // { id, date, hours, nodesCovered, attendees, notes }
      previousIncidents: [], // { id, date, source, title, lesson, relevance }
      parkingLot: [],        // { id, date, topic, disposition, owner, status }
      revalidationMocs: [],  // { id, mocCode, title, date, impactOnPha, reviewed }
      riskMatrix: Pesimist.RiskEngine.createDefaultRiskMatrix(),
      libraries: {
        safeguards: JSON.parse(JSON.stringify(Pesimist.Libraries.defaultSafeguards))
      },
      modules: {
        hazop: { nodes: [], scenarios: [] },
        whatif: { sections: [], scenarios: [] },
        lopa: { studies: [] },
        bowtie: { diagrams: [] },
        moc: { items: [], pssr: [] },
        api754: { manHours: 200000, events: [] },
        causeEffect: { causes: [], effects: [], grid: {} },
        sif: { loops: [] },
        fmea: { rows: [] }
      },
      actions: [],
      snapshots: []
    };
  }

  /**
   * Suite de 5 Ejemplos Completos de Ingeniería de Procesos (End-to-End):
   * 1. Spec Break 900# -> 150# (Sobrepresión Catastrófica > 150% MAWP -> LOPA SIL 2)
   * 2. Sobrepresión menor <= 10% MAWP (Criterio Chevron: riesgo bajo sin LOPA)
   * 3. Gas Blow-By en Separador Trifásico V-101 (Menos Nivel -> LOPA con LT independiente)
   * 4. Trampa de Causa Común (Mismo transmisor PT-101 en causa y alarma -> Alerta automática!)
   * 5. Dead-Head Bomba P-101A/B + What-If Pérdida de Aire de Instrumentos
   */
  function createDemoProject() {
    const proj = createEmptyProject();
    proj.meta.name = 'Suite 5 Casos PSM — Planta Separación y Estabilización U-100';
    proj.meta.facility = 'Batería Central — Yacimiento Norte';
    proj.meta.unit = 'Unidad de Separación, Compresión y Estabilización (U-100)';
    proj.meta.client = 'Operaciones Upstream';
    proj.meta.revision = 'Rev. 0';

    proj.psi.pids = [
      { id: 'pid_1', code: 'PID-100-001', title: 'Reducción de Presión Gas 900# → 150# y Separador V-101', rev: 'Rev. 2' },
      { id: 'pid_2', code: 'PID-100-002', title: 'Bombas de Condensado P-101A/B y Enfriamiento', rev: 'Rev. 1' },
      { id: 'pid_3', code: 'PID-100-003', title: 'Sistema de Aire de Instrumentos y Servicios Auxiliares', rev: 'Rev. 0' }
    ];
    proj.psi.equipment = [
      { id: 'eq_1', tag: 'V-101', name: 'Separador Trifásico de Entrada (Clase 150#)', type: 'Recipiente ASME VIII', pDesign: '19 barg', tDesign: '95 °C', fluid: 'Crudo + Gas HC + Agua' },
      { id: 'eq_2', tag: 'PV-201', name: 'Válvula Reguladora Spec Break 900# → 150#', type: 'Válvula Control', pDesign: '150 / 19 barg', tDesign: '80 °C', fluid: 'Gas Natural Alta P' },
      { id: 'eq_3', tag: 'P-101A/B', name: 'Bombas Centrífugas de Condensado', type: 'Bomba API 610', pDesign: '25 barg (Shut-off 20.5)', tDesign: '85 °C', fluid: 'Condensado HC' },
      { id: 'eq_4', tag: 'E-101', name: 'Precalentador de Condensado (MAWP 19.5 barg)', type: 'Intercambiador TEMA', pDesign: '19.5 barg', tDesign: '120 °C', fluid: 'Condensado HC' },
      { id: 'eq_5', tag: 'PSV-101', name: 'Válvula de Seguridad V-101', type: 'PSV API 526', pDesign: 'Set 18.5 barg', tDesign: '95 °C', fluid: 'Gas HC' }
    ];
    proj.team = [
      { id: 'tm_1', name: 'Ing. Facilitador PSM', role: 'Facilitador', discipline: 'Seguridad de Procesos', company: 'Ingeniería' },
      { id: 'tm_2', name: 'Ing. Procesos Sr.', role: 'Especialista', discipline: 'Procesos', company: 'Ingeniería' },
      { id: 'tm_3', name: 'Ing. Instrumentación y Control', role: 'Especialista I&C', discipline: 'Instrumentación', company: 'Ingeniería' },
      { id: 'tm_4', name: 'Jefe de Operaciones', role: 'Operaciones', discipline: 'Producción', company: 'Planta' }
    ];
    proj.sessions = [
      { id: 'ses_1', date: '2026-12-27', hours: '4', nodesCovered: 'N-01, N-02', attendees: 'Facilitador PSM, Ing. Procesos Sr., Ing. I&C, Jefe Operaciones', notes: 'Sesión inicial de taller HAZOP + LOPA' }
    ];
    proj.previousIncidents = [
      { id: 'inc_1', date: '2024-08-14', source: 'Planta (Near-Miss)', title: 'Apertura de PSV-101 por cierre espúreo de PV-101', lesson: 'Transmisor PT-101 compartía lazo con alarma PAH-101; operador no recibió aviso previo.', relevance: 'Cubierto en N-01 (Escenario 4 / LOPA-03).' },
      { id: 'inc_2', date: '2022-03-10', source: 'Industria / CSB', title: 'Ruptura de tanque atmosférico por Gas Blow-By desde separador', lesson: 'Válvula de nivel trabada abierta sin LALL independiente del BPCS.', relevance: 'Cubierto en N-01 (Escenario 3 / LOPA-02).' }
    ];
    proj.parkingLot = [
      { id: 'pk_1', date: '2026-12-27', topic: 'Verificar iluminación y acceso seguro a válvulas manuales en plataforma superior de V-101', disposition: 'A Mantenimiento', owner: 'Jefe de Operaciones', status: 'Pendiente' }
    ];
    proj.revalidationMocs = [
      { id: 'moc_1', mocCode: 'MOC-2025-014', title: 'Cambio de trim en válvula reguladora PV-201 (mayor Cv)', date: '2025-06-12', impactOnPha: 'Aumenta caudal de falla abierta 900#→150#; re-verificar PSV-101.', reviewed: true }
    ];

    // Demo BowTie (CCPS / Energy Institute Layout — Multi-Threat & Multi-Consequence)
    proj.modules.bowtie.diagrams = [
      {
        id: 'bt_1',
        code: 'BT-01',
        hazard: 'Gas y Condensado HC a Alta Presión (110 barg) en U-100',
        topEvent: 'Pérdida de Contención Primaria (LOPC) en Separador V-101',
        threats: [
          {
            id: 'th_1',
            text: 'Spec Break 900#→150#: PV-201 falla 100% abierta',
            barriers: [
              { id: 'br_1', text: 'SIF PAHH-103 corte XV-201 (HIPPS SIL 2)', type: 'SIS', pfd: '1E-2', tag: 'PT-103', status: 'Efectiva', degradation: 'Bypass en mantenimiento' },
              { id: 'br_2', text: 'PSV-101 calibrada a 18.5 barg a antorcha', type: 'Alivio', pfd: '1E-2', tag: 'PSV-101', status: 'Efectiva', degradation: 'Bloqueo cerrado sin LO' }
            ]
          },
          {
            id: 'th_2',
            text: 'Deriva baja de PT-101 cerrando PV-101 (salida bloqueada)',
            barriers: [
              { id: 'br_3', text: 'Alarma PAH-101 en el MISMO PT-101', type: 'Alarma', pfd: '1.0', tag: 'PT-101', status: 'Fallida / Causa Común', degradation: 'Causa común PT-101' },
              { id: 'br_4', text: 'PSV-101 calibrada a 18.5 barg a antorcha', type: 'Alivio', pfd: '1E-2', tag: 'PSV-101', status: 'Efectiva', degradation: '' }
            ]
          }
        ],
        consequences: [
          {
            id: 'co_1',
            text: 'Explosión de Nube de Vapor (VCE) / Jet Fire — Múltiples fatalidades',
            severity: 5,
            barriers: [
              { id: 'br_5', text: 'Detección F&G + Corte ESD y Blowdown', type: 'Mitigación', pfd: '1E-1', tag: 'ESD-100', status: 'Efectiva', degradation: '' },
              { id: 'br_6', text: 'Control de fuentes de ignición (Área Clase I Div 1)', type: 'Pasiva', pfd: '0.3', tag: 'HAC', status: 'Degradada', degradation: 'Trabajo en caliente' }
            ]
          },
          {
            id: 'co_2',
            text: 'Derrame mayor de condensado HC fuera de límites de planta',
            severity: 4,
            barriers: [
              { id: 'br_7', text: 'Recinto / Batea de contención secundaria + Drenaje cerrado', type: 'Pasiva', pfd: '1E-2', tag: 'DIQUE-101', status: 'Efectiva', degradation: 'Válvula drenaje abierta' }
            ]
          }
        ]
      }
    ];

    // Demo MOC & PSSR (Fase 4)
    proj.modules.moc.items = [
      { id: 'm_1', code: 'MOC-2026-001', title: 'Instalación de SIF PAHH-103 (HIPPS SIL 2) en entrada V-101', type: 'Equipo / SIS', requester: 'Ing. Instrumentación', date: '2026-12-20', phaImpact: 'Cierra brecha LOPA-01A (Spec Break 900#→150#).', status: 'En Revisión' },
      { id: 'm_2', code: 'MOC-2026-002', title: 'Migración de alarma PAH-101 a transmisor independiente PT-102', type: 'Instrumentación', requester: 'Ing. Procesos Sr.', date: '2026-12-22', phaImpact: 'Elimina causa común PT-101 en LOPA-03.', status: 'Aprobado' }
    ];
    proj.modules.moc.pssr = [
      { id: 'ps_1', category: 'Construcción / PSI', item: 'Instalación física verificada conforme a P&IDs As-Built y especificaciones de materiales (Spec Break 900#→150#).', owner: 'Ing. Procesos Sr.', status: 'Cumple', mandatory: true },
      { id: 'ps_2', category: 'Seguridad / PHA', item: 'Recomendaciones críticas pre-arranque del HAZOP / LOPA cerradas y verificadas en campo.', owner: 'Facilitador PSM', status: 'Pendiente', mandatory: true },
      { id: 'ps_3', category: 'Integridad / Alivio', item: 'PSV-101 calibrada en banco, precintada y válvulas de bloqueo bloqueadas abiertas (CSO/LO).', owner: 'Mantenimiento', status: 'Cumple', mandatory: true },
      { id: 'ps_4', category: 'SIS / I&C', item: 'Prueba funcional (SAT) de lazos SIF (LALL-101C → XV-102 y PAHH-103 → XV-201) aprobada.', owner: 'Ing. Instrumentación', status: 'Pendiente', mandatory: true },
      { id: 'ps_5', category: 'Operaciones', item: 'Procedimientos operativos (SOP) actualizados y operadores capacitados antes de introducir HC.', owner: 'Jefe de Operaciones', status: 'Cumple', mandatory: true }
    ];

    // Demo API RP 754 Tier 1–4
    proj.modules.api754 = {
      manHours: 400000,
      events: [
        { id: 'ev_1', date: '2026-05-18', tier: 'Tier 3', title: 'Apertura real de PSV-101 por cierre espúreo de PV-101 (0 kg fuga a atmósfera, alivio a antorcha)', costUsd: 0, releaseKg: 0, status: 'Investigado' },
        { id: 'ev_2', date: '2026-09-04', tier: 'Tier 3', title: 'Demanda real sobre enclavamiento LALL-101C cerrando XV-102 correctamente', costUsd: 0, releaseKg: 0, status: 'Cerrado' },
        { id: 'ev_3', date: '2026-11-12', tier: 'Tier 2', title: 'Fuga menor en sello mecánico de bomba P-101A (~65 kg condensado contenido en batea)', costUsd: 8500, releaseKg: 65, status: 'En Investigación' }
      ]
    };

    // Demo Cause & Effect Matrix (Fase 5)
    proj.modules.causeEffect = {
      causes: [
        { id: 'ce_c1', tag: 'PAHH-103', desc: 'Muy Alta Presión Separador V-101 (18.0 barg)', type: 'SIS (SIL 2)' },
        { id: 'ce_c2', tag: 'LALL-101C', desc: 'Muy Bajo Nivel Líquido V-101 (15%)', type: 'SIS (SIL 2)' },
        { id: 'ce_c3', tag: 'ESD-100', desc: 'Pulsador Parada de Emergencia Sala Control', type: 'ESD' },
        { id: 'ce_c4', tag: 'FG-101', desc: 'Detección Gas Inflamable ≥ 40% LEL (2oo3)', type: 'F&G' }
      ],
      effects: [
        { id: 'ce_e1', tag: 'XV-201', desc: 'Cerrar Entrada Gas 900#' },
        { id: 'ce_e2', tag: 'XV-102', desc: 'Cerrar Salida Líquido V-101' },
        { id: 'ce_e3', tag: 'P-101A/B', desc: 'Parar Bombas Condensado' },
        { id: 'ce_e4', tag: 'BDV-101', desc: 'Abrir Blowdown a Antorcha' },
        { id: 'ce_e5', tag: 'ALM-DCS', desc: 'Alarma Crítica Sala Control' }
      ],
      grid: {
        'ce_c1:ce_e1': 'X', 'ce_c1:ce_e5': 'X',
        'ce_c2:ce_e2': 'X', 'ce_c2:ce_e3': 'X', 'ce_c2:ce_e5': 'X',
        'ce_c3:ce_e1': 'X', 'ce_c3:ce_e2': 'X', 'ce_c3:ce_e3': 'X', 'ce_c3:ce_e4': 'D', 'ce_c3:ce_e5': 'X',
        'ce_c4:ce_e1': 'X', 'ce_c4:ce_e3': 'X', 'ce_c4:ce_e4': 'D', 'ce_c4:ce_e5': 'X'
      }
    };

    // Demo SIF / SIL Hardware Verification (IEC 61511 — Fase 5)
    proj.modules.sif = {
      loops: [
        {
          id: 'sif_1',
          tag: 'SIF-103 (PAHH-103 → XV-201)',
          lopaRef: 'LOPA-01B',
          targetSil: 2,
          testIntervalYears: 1,
          beta: 0.05,
          sensor: { desc: 'Transmisores de Presión PT-103A/B (SIL 2 cert.)', arch: '1oo2', lambdaDu: 5e-7 },
          logic:  { desc: 'PLC de Seguridad SIS (SIL 3 cert.)', arch: '1oo1', lambdaDu: 1e-7 },
          finalEl:{ desc: 'Válvula de Corte Rápido XV-201 + Solenoide', arch: '1oo1', lambdaDu: 1.2e-6 }
        }
      ]
    };

    // Demo FMEA / FMECA (Rotating Equipment — Fase 5)
    proj.modules.fmea = {
      rows: [
        { id: 'fm_1', equipment: 'P-101A/B', component: 'Sello Mecánico Plan 53B', failureMode: 'Desgaste / pérdida de fluido barrera', effect: 'Fuga de condensado inflamable en sala de bombas e incendio localizado', sev: 8, occ: 4, det: 4, controls: 'Manómetro y presostato PSL en pote de sello + inspección por turno', action: 'Agregar alarma PSL de pote de sello en DCS.' },
        { id: 'fm_2', equipment: 'P-101A/B', component: 'Rodamientos de Empuje', failureMode: 'Falla por lubricación deficiente / cavitación', effect: 'Vibración severa, agarrotamiento de eje y daño de sello', sev: 6, occ: 3, det: 5, controls: 'Ruta mensual de análisis de vibraciones', action: 'Evaluar transmisor continuo de vibración VSHH en bombas críticas.' }
      ]
    };

    proj.modules.hazop.nodes = [
      {
        id: 'node_1',
        code: 'N-01',
        name: 'Reducción de Presión 900# → 150# y Separador Trifásico V-101',
        nodeLimits: 'Desde válvula reguladora PV-201 (Spec Break 900#→150#) hasta separador V-101, salida de gas PV-101, salida de líquido LV-101 y PSV-101 a antorcha.',
        designIntent: 'Recibir gas de alta presión (110 barg, 900#) reducido por PV-201 hacia separador V-101 (MAWP 19 barg, 150#) a 14 barg y 45 °C.',
        normalParams: 'P_up = 110 barg (900#) | P_op = 14 barg (150#) | MAWP = 19 barg | T = 45 °C',
        pids: 'PID-100-001',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="95" y="14" width="380" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="108" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-01 (Spec Break 900# → 150# · V-101)</text>
          <line x1="20" y1="90" x2="210" y2="90" stroke="#f97316" stroke-width="3"/>
          <text x="22" y="80" fill="#fdba74" font-size="9" font-family="monospace">110 barg (900#)</text>
          <polygon points="122,83 136,90 122,97" fill="#ef4444"/><polygon points="150,83 136,90 150,97" fill="#ef4444"/>
          <text x="115" y="75" fill="#fca5a5" font-size="9" font-family="monospace">PV-201</text>
          <rect x="210" y="60" width="150" height="60" rx="24" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="266" y="94" fill="#f8fafc" font-size="12" font-family="monospace" font-weight="bold">V-101</text>
          <text x="245" y="109" fill="#94a3b8" font-size="8.5" font-family="monospace">MAWP 19 barg</text>
          <polygon points="279,60 291,60 285,46" fill="#ef4444"/>
          <text x="296" y="54" fill="#fca5a5" font-size="9" font-family="monospace">PSV-101 (18.5b)</text>
          <line x1="330" y1="60" x2="330" y2="42" stroke="#38bdf8" stroke-width="2.2"/><line x1="330" y1="42" x2="520" y2="42" stroke="#38bdf8" stroke-width="2.2"/>
          <text x="415" y="36" fill="#38bdf8" font-size="9" font-family="monospace">PV-101 (PT-101) → Gas</text>
          <line x1="330" y1="120" x2="330" y2="142" stroke="#22c55e" stroke-width="2.2"/><line x1="330" y1="142" x2="520" y2="142" stroke="#22c55e" stroke-width="2.2"/>
          <text x="382" y="136" fill="#86efac" font-size="9" font-family="monospace">LV-101 / XV-102 → Tanque</text>
        </svg>`,
        status: 'en_taller'
      },
      {
        id: 'node_2',
        code: 'N-02',
        name: 'Sistema de Bombeo de Condensado P-101A/B hacia Estabilizadora',
        nodeLimits: 'Desde brida de salida de condensado de V-101, bombas P-101A/B, línea de mínimo flujo RO-101 y descarga hasta entrada de E-101 (MAWP 19.5 barg).',
        designIntent: 'Impulsar condensado desde V-101 a 18 barg hacia precalentador E-101 (MAWP E-101 = 19.5 barg; P_shutoff bomba = 20.5 barg, +5.1% sobre MAWP).',
        normalParams: 'P_suc = 13.8 barg | P_desc = 18 barg | P_shutoff = 20.5 barg | T = 45 °C',
        pids: 'PID-100-002',
        diagramSvg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="85" y="14" width="380" height="138" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="98" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-02 (Bombas P-101A/B → E-101 · MAWP 19.5b)</text>
          <line x1="25" y1="92" x2="220" y2="92" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="28" y="83" fill="#94a3b8" font-size="9" font-family="monospace">Desde V-101</text>
          <circle cx="240" cy="92" r="20" fill="#1e293b" stroke="#f97316" stroke-width="2.5"/>
          <text x="218" y="126" fill="#fdba74" font-size="9.5" font-family="monospace">P-101A/B</text>
          <line x1="260" y1="92" x2="495" y2="92" stroke="#38bdf8" stroke-width="3"/>
          <path d="M300 92 V50 H145 V92" fill="none" stroke="#22c55e" stroke-width="2" stroke-dasharray="4,3"/>
          <text x="175" y="45" fill="#86efac" font-size="9" font-family="monospace">← Mínimo flujo RO-101 (LO)</text>
          <text x="330" y="82" fill="#fde047" font-size="9" font-family="monospace">HV-110 / P_shutoff 20.5b</text>
          <rect x="440" y="72" width="80" height="40" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
          <text x="462" y="96" fill="#e2e8f0" font-size="10.5" font-family="monospace">E-101</text>
        </svg>`,
        status: 'en_taller'
      }
    ];

    proj.modules.hazop.scenarios = [
      // EJEMPLO 1: Spec Break 900# -> 150# (Sobrepresión catastrófica)
      {
        id: 'sc_1',
        nodeId: 'node_1',
        parameter: 'Presión',
        guideword: 'MÁS',
        deviation: 'MÁS PRESIÓN (Spec Break 900# → 150#)',
        cause: 'Válvula reguladora PV-201 falla 100% abierta por falla de controlador PIC-201, comunicando gas a 110 barg (Serie 900#) hacia V-101 (Serie 150#, MAWP 19 barg).',
        causeInstrumentTag: 'PT-201',
        consequence: 'Sobrepresión severa (>570% MAWP) en V-101 y cañería 150#. Ruptura catastrófica de recipiente, fuga masiva de gas inflamable, VCE / Jet Fire con múltiples fatalidades (S5).',
        inherentRisk: { P: 5, A: 4, E: 5, R: 5, F: 'D' },
        safeguards: [
          { id: 's1', text: 'Alarma PAH-102 en DCS (informativa; sin crédito IPL por tiempo de presurización <2 min)', instrumentTag: 'PT-102', sharedInstrument: false, isIpl: false, pfd: 1, iplType: 'admin' },
          { id: 's2', text: 'PSV-101 dimensionada para falla abierta de PV-201 (API 521) a antorcha', instrumentTag: 'PSV-101', sharedInstrument: false, isIpl: true, pfd: 1e-2, iplType: 'relief' }
        ],
        residualRisk: { P: 5, A: 4, E: 5, R: 5, F: 'B' },
        requireLopa: true,
        recommendations: 'Evaluar en LOPA requerimiento de SIF PAHH-103 (HIPPS SIL 2 con transmisor dedicado PT-103 + corte XV-201) para alcanzar tolerabilidad S5 (1E-5/año).',
        notes: 'Aplica criterio Spec Break 900# → 150# (>150% MAWP).'
      },
      // EJEMPLO 2: Sobrepresión menor <= 10% MAWP (Criterio Chevron)
      {
        id: 'sc_2',
        nodeId: 'node_2',
        parameter: 'Presión',
        guideword: 'MÁS',
        deviation: 'MÁS PRESIÓN (≤ 10% sobre MAWP — Criterio Chevron)',
        cause: 'Cierre lento de válvula aguas abajo en descarga de P-101A llevando la línea a presión de cierre de bomba (20.5 barg vs MAWP 19.5 barg en tramo E-101: +5.1% sobre MAWP).',
        causeInstrumentTag: 'FV-105',
        consequence: 'Sobrepresión leve dentro del +10% de MAWP (criterio Chevron / acumulación ASME VIII). Pérdida de contención no creíble; solo posible estrés térmico menor en sello mecánico (S1–S2).',
        inherentRisk: { P: 1, A: 1, E: 2, R: 1, F: 'C' },
        safeguards: [
          { id: 's3', text: 'Verificación de margen de código ASME VIII (P_shutoff 20.5 barg ≤ 110% MAWP 19.5 barg; sin doble crédito IPL)', instrumentTag: 'E-101', sharedInstrument: false, isIpl: false, pfd: 1, iplType: 'admin' }
        ],
        residualRisk: { P: 1, A: 1, E: 2, R: 1, F: 'C' },
        requireLopa: false,
        recommendations: 'Documentar verificación de curva de shut-off de P-101A/B vs MAWP de E-101 en dossier PSI. No requiere LOPA.',
        notes: 'Ilustra criterio Chevron: sobrepresión ≤10% MAWP tiene severidad sustancialmente menor que un Spec Break.'
      },
      // EJEMPLO 3: Gas Blow-By por Menos Nivel en V-101
      {
        id: 'sc_3',
        nodeId: 'node_1',
        parameter: 'Nivel',
        guideword: 'MENOS',
        deviation: 'MENOS NIVEL (Gas Blow-By)',
        cause: 'Válvula de control de nivel LV-101 falla 100% abierta por falla del lazo LIC-101 (transmisor LT-101A).',
        causeInstrumentTag: 'LT-101A',
        consequence: 'Pérdida de sello líquido en V-101 y paso de gas a 14 barg hacia tanque atmosférico aguas abajo (API 650). Sobrepresión y ruptura de techo de tanque, nube inflamable y fatalidad (S4).',
        inherentRisk: { P: 4, A: 4, E: 4, R: 4, F: 'D' },
        safeguards: [
          { id: 's4', text: 'LAL-101B alarma de bajo nivel en DCS (transmisor independiente LT-101B)', instrumentTag: 'LT-101B', sharedInstrument: false, isIpl: true, pfd: 1e-1, iplType: 'alarm' },
          { id: 's5', text: 'LALL-101C enclavamiento SIS cierre de XV-102 (transmisor dedicado LT-101C)', instrumentTag: 'LT-101C', sharedInstrument: false, isIpl: true, pfd: 1e-2, iplType: 'sis' }
        ],
        residualRisk: { P: 4, A: 4, E: 4, R: 4, F: 'A' },
        requireLopa: true,
        recommendations: 'Confirmar tiempo de cierre de XV-102 (<10 s) y verificar volumen de retención entre LALL-101C y boquilla de fondo.',
        notes: 'Transmisores LT-101A / B / C físicamente independientes.'
      },
      // EJEMPLO 4: Trampa de Causa Común (Mismo Instrumento PT-101!)
      {
        id: 'sc_4',
        nodeId: 'node_1',
        parameter: 'Presión',
        guideword: 'MÁS',
        deviation: 'MÁS PRESIÓN (Salida de Gas Bloqueada — Causa Común PT-101)',
        cause: 'Transmisor PT-101 deriva a lectura baja errónea, ordenando al controlador PIC-101 cerrar la válvula de salida de gas PV-101.',
        causeInstrumentTag: 'PT-101',
        consequence: 'Presurización de V-101 por bloqueo de salida de gas por encima de MAWP (19 barg), fuga mayor o ruptura de recipiente (S4).',
        inherentRisk: { P: 4, A: 3, E: 4, R: 3, F: 'D' },
        safeguards: [
          { id: 's6', text: 'Alarma PAH-101 configurada en el MISMO transmisor PT-101 (¡NO INDEPENDIENTE!)', instrumentTag: 'PT-101', sharedInstrument: true, isIpl: false, pfd: 1, iplType: 'alarm' },
          { id: 's7', text: 'PSV-101 calibrada a 18.5 barg descargando a antorcha', instrumentTag: 'PSV-101', sharedInstrument: false, isIpl: true, pfd: 1e-2, iplType: 'relief' }
        ],
        residualRisk: { P: 4, A: 3, E: 4, R: 3, F: 'B' },
        requireLopa: true,
        recommendations: 'Migrar alarma PAH-101 a transmisor independiente PT-102 para eliminar falla de causa común en PT-101.',
        notes: 'Ejemplo didáctico: Pesimist detecta automáticamente que PT-101 es el mismo instrumento de la causa.'
      },
      // EJEMPLO 5: Dead-Head en Bomba P-101A/B
      {
        id: 'sc_5',
        nodeId: 'node_2',
        parameter: 'Flujo',
        guideword: 'NO / NINGUNO',
        deviation: 'NO / NINGUNO FLUJO (Dead-Head Bomba)',
        cause: 'Válvula manual de descarga de P-101A queda cerrada por error operativo durante cambio de bomba.',
        causeInstrumentTag: 'HV-110',
        consequence: 'Operación a caudal cero, vaporización de condensado, falla de sello mecánico y fuga de hidrocarburo inflamable con incendio localizado en sala de bombas (S3).',
        inherentRisk: { P: 3, A: 3, E: 3, R: 2, F: 'D' },
        safeguards: [
          { id: 's8', text: 'Línea de mínimo flujo continuo con orificio de restricción RO-101 hacia V-101', instrumentTag: 'RO-101', sharedInstrument: false, isIpl: true, pfd: 1e-1, iplType: 'passive' }
        ],
        residualRisk: { P: 3, A: 3, E: 3, R: 2, F: 'C' },
        requireLopa: false,
        recommendations: 'Instalar candado abierto (LO) en válvula de corte de línea de mínimo flujo y agregar verificación en SOP de cambio de bomba.',
        notes: ''
      }
    ];

    // What-If vinculado al Ejemplo 5 (Servicios Auxiliares)
    proj.modules.whatif.sections = [
      {
        id: 'wi_sec_1',
        code: 'WI-01',
        name: 'Servicios Auxiliares y Factores Humanos (U-100)',
        description: 'Revisión What-If / Checklist de pérdida de aire de instrumentos, energía eléctrica y errores de alineación.',
        pids: 'PID-100-001, PID-100-003',
        status: 'en_taller'
      }
    ];
    proj.modules.whatif.scenarios = [
      {
        id: 'wi_1',
        sectionId: 'wi_sec_1',
        category: 'What-If',
        question: '¿Qué pasaría si se pierde el aire de instrumentos (IA) en toda la unidad U-100?',
        cause: 'Falla de compresor de aire de instrumentos sin arranque del respaldo.',
        consequence: 'Válvulas de control pasan a posición de falla; si PV-201 (900#→150#) no es Fail-Close (FC) y PV-101 no es Fail-Open (FO), V-101 se sobrepresuriza rápidamente (S4).',
        inherentRisk: { P: 4, A: 3, E: 4, R: 3, F: 'C' },
        safeguards: [
          { id: 'ws1', text: 'Pulmón de aire de instrumentos (autonomía 20 min) + alarma PAL-IA independiente', instrumentTag: 'PT-IA-01', sharedInstrument: false, isIpl: true, pfd: 1e-1, iplType: 'alarm' },
          { id: 'ws2', text: 'PSV-101 calibrada a 18.5 barg descargando a antorcha', instrumentTag: 'PSV-101', sharedInstrument: false, isIpl: true, pfd: 1e-2, iplType: 'relief' }
        ],
        residualRisk: { P: 4, A: 3, E: 4, R: 3, F: 'B' },
        requireLopa: false,
        recommendations: 'Verificar en hojas de datos que PV-201 sea Fail-Close (FC) y PV-101 sea Fail-Open (FO) ante pérdida de aire antes de acreditar reducción adicional.',
        notes: ''
      }
    ];

    // Estudios LOPA vinculados a Ejemplos 1, 3 y 4 (+ Alternativa 1B para comparar!)
    proj.modules.lopa.studies = [
      {
        id: 'lopa_1',
        code: 'LOPA-01A',
        sourceType: 'HAZOP',
        sourceId: 'sc_1',
        title: 'Spec Break 900#→150# (Caso Base: solo PSV-101)',
        consequence: 'Ruptura catastrófica de V-101 (150#) por ingreso de gas 900# (>570% MAWP) — VCE / Jet Fire (S5).',
        severityLevel: 5,
        targetFreq: 1e-5,
        initiatingEvent: 'Falla de lazo BPCS PIC-201 (PV-201 abre 100%)',
        initiatingFreq: 1e-1,
        ieInstrumentTag: 'PT-201',
        ieConflict: 'bpcs',
        modifiers: [
          { id: 'mod_1', label: 'Probabilidad de ignición (fuga masiva gas HC)', prob: 0.3 },
          { id: 'mod_2', label: 'Probabilidad de presencia de personal en área V-101', prob: 0.5 }
        ],
        ipls: [
          { id: 'lipl_2', text: 'PSV-101 dimensionada para PV-201 abierta (API 521)', instrumentTag: 'PSV-101', pfd: 1e-2, iplType: 'relief', enabled: true }
        ],
        notes: 'Caso Base sin alarma humana (evento de segundos): f_C = 1.50E-4 /año > 1E-5 /año → RRF = 15 (Requiere SIL 1; se evalúa SIL 2 en LOPA-01B para margen).'
      },
      {
        id: 'lopa_1b',
        code: 'LOPA-01B',
        sourceType: 'HAZOP',
        sourceId: 'sc_1',
        title: 'Spec Break 900#→150# (Alternativa Mitigada: PSV + SIF PAHH SIL 2)',
        consequence: 'Ruptura catastrófica de V-101 (150#) por ingreso de gas 900# (>570% MAWP) — VCE / Jet Fire (S5).',
        severityLevel: 5,
        targetFreq: 1e-5,
        initiatingEvent: 'Falla de lazo BPCS PIC-201 (PV-201 abre 100%)',
        initiatingFreq: 1e-1,
        ieInstrumentTag: 'PT-201',
        ieConflict: 'bpcs',
        modifiers: [
          { id: 'mod_1b', label: 'Probabilidad de ignición (fuga masiva gas HC)', prob: 0.3 },
          { id: 'mod_2b', label: 'Probabilidad de presencia de personal en área V-101', prob: 0.5 }
        ],
        ipls: [
          { id: 'lipl_2b', text: 'PSV-101 dimensionada para PV-201 abierta (API 521)', instrumentTag: 'PSV-101', pfd: 1e-2, iplType: 'relief', enabled: true },
          { id: 'lipl_3b', text: 'SIF PAHH-103 corte XV-201 (HIPPS SIL 2, transmisor dedicado PT-103)', instrumentTag: 'PT-103', pfd: 1e-2, iplType: 'sis', enabled: true }
        ],
        notes: 'Alternativa Mitigada: f_C = 1.50E-6 /año <= 1E-5 /año (Tolerable, 100× menor riesgo que Caso Base).'
      },
      {
        id: 'lopa_2',
        code: 'LOPA-02',
        sourceType: 'HAZOP',
        sourceId: 'sc_3',
        title: 'Gas Blow-By V-101 por LV-101 Falla Abierta',
        consequence: 'Sobrepresión mecánica y ruptura de techo de tanque atmosférico API 650 por ingreso de gas a 14 barg — Severidad 4.',
        severityLevel: 4,
        targetFreq: 1e-4,
        initiatingEvent: 'Falla de lazo LIC-101 (LV-101 falla abierta)',
        initiatingFreq: 1e-1,
        ieInstrumentTag: 'LT-101A',
        ieConflict: 'bpcs',
        modifiers: [
          { id: 'mod_3', label: 'Probabilidad de exposición/fatalidad por ruptura mecánica (sin requerir ignición)', prob: 0.5 }
        ],
        ipls: [
          { id: 'lipl_4', text: 'LAL-101B alarma bajo nivel DCS (transmisor LT-101B; tiempo vaciado >15 min)', instrumentTag: 'LT-101B', pfd: 1e-1, iplType: 'alarm', enabled: true },
          { id: 'lipl_5', text: 'LALL-101C cierre XV-102 (SIF SIL 2, transmisor LT-101C)', instrumentTag: 'LT-101C', pfd: 1e-2, iplType: 'sis', enabled: true }
        ],
        notes: 'Cumple criterio S4 (f_C = 5.0E-5 <= 1.0E-4 /año).'
      },
      {
        id: 'lopa_3',
        code: 'LOPA-03',
        sourceType: 'HAZOP',
        sourceId: 'sc_4',
        title: 'Bloqueo Salida Gas V-101 (Auditoría Causa Común PT-101)',
        consequence: 'Sobrepresión V-101 por cierre de PV-101 ante deriva baja de PT-101 (S4).',
        severityLevel: 4,
        targetFreq: 1e-4,
        initiatingEvent: 'Deriva baja de transmisor PT-101 cerrando PV-101',
        initiatingFreq: 1e-1,
        ieInstrumentTag: 'PT-101',
        ieConflict: 'bpcs',
        modifiers: [],
        ipls: [
          { id: 'lipl_6', text: 'Alarma PAH-101 en el mismo PT-101 (TRAMPA CAUSA COMÚN)', instrumentTag: 'PT-101', sharedInstrument: true, pfd: 1e-1, iplType: 'alarm', enabled: true },
          { id: 'lipl_7', text: 'PSV-101 calibrada a 18.5 barg a antorcha', instrumentTag: 'PSV-101', pfd: 1e-2, iplType: 'relief', enabled: true }
        ],
        notes: 'Pesimist excluye matemáticamente PAH-101 (PT-101) → f_C real = 1.0E-3 /año > 1.0E-4 /año (RRF = 10, Brecha real!).'
      }
    ];

    proj.actions = [
      { id: 'act_1', code: 'REC-001', origin: 'LOPA', originId: 'lopa_1', description: 'Instalar SIF PAHH-103 (SIL 1, transmisor dedicado PT-103 + válvula XV-201) para cubrir Spec Break 900#→150#.', owner: 'Ing. Instrumentación', discipline: 'I&C / SIS', priority: 'Alta', dueDate: '2027-02-15', status: 'Abierta', closureNotes: '' },
      { id: 'act_2', code: 'REC-002', origin: 'HAZOP', originId: 'sc_4', description: 'Migrar alarma PAH-101 desde PT-101 a transmisor independiente PT-102 para eliminar falla de causa común.', owner: 'Ing. Instrumentación', discipline: 'Instrumentación', priority: 'Alta', dueDate: '2027-01-25', status: 'En Proceso', closureNotes: '' },
      { id: 'act_3', code: 'REC-003', origin: 'HAZOP', originId: 'sc_5', description: 'Colocar candado abierto (LO) en válvula de corte de línea de mínimo flujo de P-101A/B.', owner: 'Jefe de Operaciones', discipline: 'Operaciones', priority: 'Media', dueDate: '2027-02-10', status: 'Abierta', closureNotes: '' },
      { id: 'act_4', code: 'REC-004', origin: 'WHATIF', originId: 'wi_1', description: 'Verificar posición Fail-Close (PV-201) y Fail-Open (PV-101) ante pérdida de aire de instrumentos.', owner: 'Ing. Procesos Sr.', discipline: 'Procesos', priority: 'Alta', dueDate: '2027-01-30', status: 'Abierta', closureNotes: '' }
    ];

    // Pre-save Snapshot "Caso Base Rev. 0" so user can immediately test Snapshots & Compare
    const snapCopy = JSON.parse(JSON.stringify(proj));
    snapCopy.snapshots = [];
    proj.snapshots = [
      {
        id: 'snap_base_0',
        name: 'Caso Base — Rev. 0 (5 Ejemplos Iniciales)',
        notes: 'Instantánea inicial antes de implementar recomendaciones REC-001 a REC-004.',
        createdAt: new Date().toISOString(),
        data: snapCopy
      }
    ];

    return proj;
  }

  function validateProject(data) {
    if (!data || typeof data !== 'object') return { ok: false, error: 'El archivo no contiene un objeto JSON válido.' };
    if (!data.meta || !data.modules || !data.modules.hazop) {
      return { ok: false, error: 'Estructura incompatible con Pesimist (faltan campos meta o modules.hazop).' };
    }
    data.app = 'Pesimist';
    if (!data.riskMatrix) data.riskMatrix = Pesimist.RiskEngine.createDefaultRiskMatrix();
    if (!data.psi) data.psi = { pids: [], equipment: [], notes: '' };
    if (!Array.isArray(data.team)) data.team = [];
    if (!Array.isArray(data.sessions)) data.sessions = [];
    if (!Array.isArray(data.previousIncidents)) data.previousIncidents = [];
    if (!Array.isArray(data.parkingLot)) data.parkingLot = [];
    if (!Array.isArray(data.revalidationMocs)) data.revalidationMocs = [];
    if (!data.libraries) data.libraries = { safeguards: JSON.parse(JSON.stringify(Pesimist.Libraries.defaultSafeguards)) };
    if (!data.modules.whatif) data.modules.whatif = { sections: [], scenarios: [] };
    if (!data.modules.lopa) data.modules.lopa = { studies: [] };
    if (!data.modules.bowtie) data.modules.bowtie = { diagrams: [] };
    if (!data.modules.moc) data.modules.moc = { items: [], pssr: [] };
    if (!data.modules.api754) data.modules.api754 = { manHours: 200000, events: [] };
    if (!data.modules.causeEffect) data.modules.causeEffect = { causes: [], effects: [], grid: {} };
    if (!data.modules.sif) data.modules.sif = { loops: [] };
    if (!data.modules.fmea) data.modules.fmea = { rows: [] };
    if (!Array.isArray(data.actions)) data.actions = [];
    if (!Array.isArray(data.snapshots)) data.snapshots = [];
    return { ok: true, data };
  }

  /**
   * Builds a 100% Complete Master Study containing ALL 10 diagrammed HAZOP nodes
   * (2 demo nodes + all 8 canonical bibliography cases with SVG P&IDs),
   * full PSI, linked LOPA studies, BowTies, Actions, C&E, SIF, FMEA, MOC/PSSR & API 754.
   */
  function createFullBibliographyProject() {
    const proj = createDemoProject();
    proj.meta.name = 'Suite Maestra Completa — 10 Nodos con Diagramas P&ID (CCPS / API / Kletz / CSB)';
    proj.meta.unit = 'Planta Completa de Referencia (Separación, Intercambio, Destilación, Tanques, Reactor, Compresión, Horno y TEG)';
    proj.meta.revision = 'Rev. 1 (Master)';

    const cases = Pesimist.Libraries.bibliographyCases || [];
    cases.forEach((c) => {
      const nodeId = uid('node');
      proj.modules.hazop.nodes.push({
        id: nodeId,
        code: c.nodeCode,
        name: c.nodeName,
        nodeLimits: c.nodeLimits || '',
        designIntent: c.designIntent,
        normalParams: c.normalParams,
        pids: c.source,
        diagramSvg: c.diagramSvg || '',
        status: 'en_taller'
      });

      const scList = Array.isArray(c.scenarios) ? c.scenarios : [c];
      scList.forEach((sc) => {
        const scId = uid('sc');
        const safeguards = (sc.safeguards || []).map((g) => ({
          id: uid('sg'),
          text: g.text,
          instrumentTag: g.instrumentTag || '',
          sharedInstrument: false,
          isIpl: Boolean(g.isIpl),
          pfd: g.pfd,
          iplType: g.iplType || 'other'
        }));
        proj.modules.hazop.scenarios.push({
          id: scId,
          nodeId,
          parameter: sc.parameter,
          guideword: sc.guideword,
          deviation: sc.deviation,
          cause: sc.cause,
          causeInstrumentTag: sc.causeInstrumentTag || '',
          causeInstrumentDetail: sc.causeInstrumentDetail || '',
          consequence: sc.consequence,
          inherentRisk: { ...sc.inherentRisk },
          safeguards,
          residualRisk: { ...sc.residualRisk },
          requireLopa: Boolean(sc.requireLopa),
          recommendations: sc.recommendations,
          notes: `Referencia: ${c.source}`
        });

        // Auto-link LOPA study for scenarios requiring LOPA
        if (sc.requireLopa) {
          const maxS = Math.max(sc.inherentRisk.P || 0, sc.inherentRisk.A || 0, sc.inherentRisk.E || 0, sc.inherentRisk.R || 0) || 5;
          const sevObj = proj.riskMatrix.severities.find((x) => x.level === maxS) || proj.riskMatrix.severities[4];
          proj.modules.lopa.studies.push({
            id: uid('lopa'),
            code: `LOPA-${String(proj.modules.lopa.studies.length + 1).padStart(2, '0')}`,
            sourceType: 'HAZOP',
            sourceId: scId,
            title: `${c.nodeCode}: ${sc.deviation}`,
            consequence: sc.consequence,
            severityLevel: maxS,
            targetFreq: sevObj ? sevObj.targetFreq : 1e-5,
            initiatingEvent: sc.cause,
            initiatingFreq: 1e-1,
            ieInstrumentTag: (sc.causeInstrumentTag || '').split(',')[0].trim(),
            ieConflict: '',
            modifiers: [{ id: uid('mod'), label: 'Probabilidad de ignición / exposición (screening)', prob: 0.3 }],
            ipls: safeguards.filter((g) => g.isIpl).map((g) => ({
              id: uid('lipl'),
              text: g.text,
              instrumentTag: g.instrumentTag,
              pfd: g.pfd,
              iplType: g.iplType,
              enabled: true
            })),
            notes: `Generado automáticamente desde ${c.code} (${c.source}).`
          });
        }
      });
    });

    // Update baseline snapshot to reflect the full 10-node study
    const snapCopy = JSON.parse(JSON.stringify(proj));
    snapCopy.snapshots = [];
    proj.snapshots = [
      {
        id: 'snap_master_10',
        name: 'Caso Base Maestro — 10 Nodos con Diagramas P&ID',
        notes: 'Instantánea inicial con todos los casos de bibliografía cargados.',
        createdAt: new Date().toISOString(),
        data: snapCopy
      }
    ];

    return proj;
  }

  Pesimist.Schema = {
    uid,
    createEmptyProject,
    createDemoProject,
    createFullBibliographyProject,
    validateProject
  };
})(window);
