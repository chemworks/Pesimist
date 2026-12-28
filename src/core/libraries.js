/* ==========================================================================
   Pesimist — Standard Engineering Libraries (CCPS / AIChE / IEC 61882 / IEC 61511)
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  Pesimist.Libraries = {
    hazopParameters: [
      'Flujo',
      'Presión',
      'Temperatura',
      'Nivel',
      'Composición / Fase',
      'Reacción',
      'Servicio Auxiliar',
      'Contención / Integridad',
      'Arranque / Parada / Mantenimiento'
    ],

    hazopGuidewords: [
      'NO / NINGUNO',
      'MENOS',
      'MÁS',
      'INVERSO',
      'ASÍ COMO',
      'PARTE DE',
      'OTRO QUE',
      'ANTES / DESPUÉS',
      'MÁS RÁPIDO / MÁS LENTO'
    ],

    /* Desvíos estándar IEC 61882 para control de cobertura por Nodo */
    standardNodeDeviations: [
      { key: 'NO_FLUJO',        guideword: 'NO / NINGUNO', parameter: 'Flujo',              label: 'NO / NINGUNO FLUJO' },
      { key: 'MENOS_FLUJO',     guideword: 'MENOS',        parameter: 'Flujo',              label: 'MENOS FLUJO' },
      { key: 'MAS_FLUJO',       guideword: 'MÁS',          parameter: 'Flujo',              label: 'MÁS FLUJO' },
      { key: 'INVERSO_FLUJO',   guideword: 'INVERSO',      parameter: 'Flujo',              label: 'INVERSO FLUJO' },
      { key: 'MAS_PRESION',     guideword: 'MÁS',          parameter: 'Presión',            label: 'MÁS PRESIÓN' },
      { key: 'MENOS_PRESION',   guideword: 'MENOS',        parameter: 'Presión',            label: 'MENOS PRESIÓN' },
      { key: 'MAS_TEMP',        guideword: 'MÁS',          parameter: 'Temperatura',        label: 'MÁS TEMPERATURA' },
      { key: 'MENOS_TEMP',      guideword: 'MENOS',        parameter: 'Temperatura',        label: 'MENOS TEMPERATURA' },
      { key: 'MAS_NIVEL',       guideword: 'MÁS',          parameter: 'Nivel',              label: 'MÁS NIVEL' },
      { key: 'MENOS_NIVEL',     guideword: 'MENOS',        parameter: 'Nivel',              label: 'MENOS NIVEL' },
      { key: 'COMPOSICION',     guideword: 'OTRO QUE',     parameter: 'Composición / Fase', label: 'OTRO QUE COMPOSICIÓN / FASE' },
      { key: 'SERVICIO_AUX',    guideword: 'NO / NINGUNO', parameter: 'Servicio Auxiliar',  label: 'NO / NINGUNO SERVICIO AUXILIAR' }
    ],

    defaultSafeguards: [
      { id: 'sg-psv', text: 'Válvula de Seguridad y Alivio (PSV) calibrada a MAWP', isIpl: true, pfd: 1e-2, category: 'Alivio', iplType: 'relief' },
      { id: 'sg-bpcs', text: 'Lazo de control básico de proceso (BPCS independiente)', isIpl: true, pfd: 1e-1, category: 'Control', iplType: 'bpcs' },
      { id: 'sg-alarm', text: 'Alarma en sala de control (PAH/LAH/TAH) con respuesta de operador (>10 min)', isIpl: true, pfd: 1e-1, category: 'Alarma', iplType: 'alarm' },
      { id: 'sg-sis1', text: 'Función Instrumentada de Seguridad (SIF — SIL 1)', isIpl: true, pfd: 1e-1, category: 'SIS', iplType: 'sis' },
      { id: 'sg-sis2', text: 'Función Instrumentada de Seguridad (SIF — SIL 2)', isIpl: true, pfd: 1e-2, category: 'SIS', iplType: 'sis' },
      { id: 'sg-sis3', text: 'Función Instrumentada de Seguridad (SIF — SIL 3)', isIpl: true, pfd: 1e-3, category: 'SIS', iplType: 'sis' },
      { id: 'sg-dike', text: 'Recinto de contención secundaria / Dique', isIpl: true, pfd: 1e-2, category: 'Mitigación', iplType: 'passive' },
      { id: 'sg-check', text: 'Válvula de retención (Check Valve) en descarga', isIpl: false, pfd: 1e-1, category: 'Mecánica', iplType: 'mechanical' },
      { id: 'sg-rd', text: 'Disco de ruptura (Rupture Disk)', isIpl: true, pfd: 1e-2, category: 'Alivio', iplType: 'relief' },
      { id: 'sg-design', text: 'Diseño mecánico para presión máxima de cierre de bomba (Shut-off)', isIpl: true, pfd: 1e-2, category: 'Diseño', iplType: 'passive' },
      { id: 'sg-fg', text: 'Sistema de detección de fuego y gas (F&G) + ESD', isIpl: false, pfd: 1e-1, category: 'Mitigación', iplType: 'mitigation' },
      { id: 'sg-proc', text: 'Procedimiento operativo estándar (SOP) y permiso de trabajo', isIpl: false, pfd: 1, category: 'Administrativa', iplType: 'admin' }
    ],

    /* CCPS — Guidelines for Initiating Events and Independent Protection Layers */
    ccpsInitiatingEvents: [
      { id: 'ie-bpcs', label: 'Falla de lazo de control BPCS (sensor, controlador o válvula)', freq: 1e-1, source: 'CCPS LOPA', iplConflict: 'bpcs' },
      { id: 'ie-reg', label: 'Falla de regulador de presión / válvula auto-operada', freq: 1e-1, source: 'CCPS LOPA', iplConflict: 'mechanical' },
      { id: 'ie-cool', label: 'Pérdida de agua de enfriamiento / aeroenfriador / energía eléctrica', freq: 1e-1, source: 'CCPS LOPA', iplConflict: 'utility' },
      { id: 'ie-pump', label: 'Falla de bomba / compresor o falla de sello mecánico', freq: 1e-1, source: 'CCPS LOPA', iplConflict: 'mechanical' },
      { id: 'ie-human-routine', label: 'Error humano en tarea rutinaria (ej. válvula mal alineada)', freq: 1e-1, source: 'CCPS LOPA', iplConflict: 'alarm' },
      { id: 'ie-human-rare', label: 'Error humano en operación infrecuente (<1 vez/mes) con procedimiento', freq: 1e-2, source: 'CCPS LOPA', iplConflict: 'alarm' },
      { id: 'ie-hx-tube', label: 'Ruptura de tubo en intercambiador de calor (lado alta → baja P)', freq: 1e-2, source: 'CCPS LOPA', iplConflict: 'passive' },
      { id: 'ie-ext-fire', label: 'Fuego externo en área de proceso (pool fire / jet fire)', freq: 1e-2, source: 'CCPS LOPA', iplConflict: 'mitigation' },
      { id: 'ie-hose', label: 'Falla de manguera o brazo de carga/descarga', freq: 1e-2, source: 'CCPS LOPA', iplConflict: 'mechanical' },
      { id: 'ie-gasket', label: 'Fuga mayor por junta de brida / empaquetadura', freq: 1e-3, source: 'CCPS LOPA', iplConflict: 'passive' },
      { id: 'ie-pipe-10', label: 'Fuga de 10% de sección en cañería de proceso (100 m)', freq: 1e-3, source: 'CCPS LOPA', iplConflict: 'passive' },
      { id: 'ie-pipe-full', label: 'Ruptura total (guillotina) de cañería de proceso', freq: 1e-5, source: 'CCPS LOPA', iplConflict: 'passive' },
      { id: 'ie-vessel', label: 'Falla catastrófica de recipiente a presión (ASME VIII)', freq: 1e-6, source: 'CCPS LOPA', iplConflict: 'passive' }
    ],

    /* CCPS — Conditional Modifiers Presets */
    ccpsConditionalModifiers: [
      { label: 'Probabilidad de ignición (gas/vapor inflamable, fuga mediana)', prob: 0.1 },
      { label: 'Probabilidad de ignición (fuga grande / nube de vapor)', prob: 0.3 },
      { label: 'Probabilidad de ignición inmediata (fluido > temperatura autoignición)', prob: 1.0 },
      { label: 'Probabilidad de presencia de personal en zona afectada (ocupación 10%)', prob: 0.1 },
      { label: 'Probabilidad de presencia de personal en zona afectada (ocupación 25%)', prob: 0.25 },
      { label: 'Probabilidad de fatalidad dada la exposición', prob: 0.5 },
      { label: 'Fracción de tiempo en modo de operación específico (ej. batch/carga)', prob: 0.1 }
    ],

    /* CCPS — What-If / Checklist Standard Templates */
    whatIfTemplates: [
      {
        id: 'tpl-process',
        name: 'Equipos de Proceso y Recipientes (CCPS)',
        items: [
          { q: '¿Qué pasaría si falla el suministro eléctrico principal de la unidad?', cat: 'Checklist' },
          { q: '¿Qué pasaría si se pierde el aire de instrumentos (IA) en toda la planta?', cat: 'Checklist' },
          { q: '¿Qué pasaría si se bloquea la salida del equipo manteniendo entrada presurizada?', cat: 'What-If' },
          { q: '¿Qué pasaría si hay ingreso de líquido (slugging) hacia un compresor o antorcha?', cat: 'What-If' },
          { q: '¿Qué pasaría si un tubo del intercambiador se rompe comunicando alta presión hacia baja presión?', cat: 'What-If' },
          { q: '¿Qué pasaría si se genera vacío durante el drenaje o enfriamiento rápido del recipiente?', cat: 'What-If' }
        ]
      },
      {
        id: 'tpl-human',
        name: 'Factores Humanos, Arranque y Mantenimiento (OSHA / CCPS)',
        items: [
          { q: '¿Qué pasaría si el operador alinea una válvula manual incorrecta durante un cambio de bomba?', cat: 'What-If' },
          { q: '¿Qué pasaría si queda una válvula de bloqueo aguas arriba de una PSV cerrada tras mantenimiento?', cat: 'Checklist' },
          { q: '¿Qué pasaría si se omite el purgado con nitrógeno antes de introducir hidrocarburos en el arranque?', cat: 'What-If' },
          { q: '¿Qué pasaría si un enclavamiento (SIF) queda en bypass tras una prueba funcional?', cat: 'Checklist' },
          { q: '¿Qué pasaría si existe confusión de tags o etiquetado deficiente entre equipos gemelos (A/B)?', cat: 'Checklist' }
        ]
      },
      {
        id: 'tpl-siting',
        name: 'Ubicación de Instalaciones y Almacenamiento (API 752 / 753 / 650)',
        items: [
          { q: '¿Qué pasaría si ocurre sobrellenado de tanque atmosférico por falla de medidor de nivel?', cat: 'What-If' },
          { q: '¿Qué pasaría si se produce un incendio externo en el recinto/dique contiguo (API 521)?', cat: 'What-If' },
          { q: '¿Qué pasaría si una nube tóxica (H2S) o inflamable alcanza la sala de control o trailers cercanos (API 752/753)?', cat: 'Checklist' },
          { q: '¿Qué pasaría si falla el venteo de emergencia o arrestallamas del tanque de almacenamiento (API 2000)?', cat: 'Checklist' }
        ]
      }
    ],

    receptors: [
      { key: 'P', name: 'Personas', full: 'Seguridad y Salud (Personas)' },
      { key: 'A', name: 'Ambiente', full: 'Medio Ambiente' },
      { key: 'E', name: 'Activos', full: 'Activos / Producción' },
      { key: 'R', name: 'Reputación', full: 'Reputación / Imagen' }
    ],

    /* 6 Complete Canonical Bibliography HAZOP Nodes (Exact Citations, Node Boundaries, SVG P&ID & Multiple Deviations) */
    bibliographyCases: [
      {
        id: 'bib_hx_tube',
        code: 'BIB-01',
        source: 'CCPS Guidelines for Hazard Evaluation Procedures (3rd Ed., Cap. 5) · API RP 521 (Sec. 4.4.14)',
        nodeCode: 'N-HX',
        nodeName: 'Intercambiador Casco y Tubos E-201 — Lado Agua de Enfriamiento (Casco 150#)',
        nodeLimits: 'Desde brida de entrada de agua de enfriamiento (CWS) a casco E-201 hasta válvula de bloqueo en retorno (CWR) hacia torre de enfriamiento (incluye PSV-201 y PT-201).',
        designIntent: 'Enfriar gas de proceso de 120 °C a 40 °C a 60 barg (lado tubos) usando agua de enfriamiento a 6 barg (lado casco, MAWP 12 barg).',
        normalParams: 'P_tubos = 60 barg (600#) | P_casco = 6 barg (MAWP 12 barg, 150#) | Regla 2/3 API 521 aplica (60 > 1.5×12)',
        diagramSvg: `<svg viewBox="0 0 560 170" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="135" y="18" width="290" height="134" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="145" y="34" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-HX (Lado Casco · MAWP 12 barg)</text>
          <rect x="200" y="64" width="160" height="48" rx="16" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="60" y1="88" x2="200" y2="88" stroke="#f97316" stroke-width="3"/>
          <line x1="200" y1="88" x2="360" y2="88" stroke="#f97316" stroke-width="2" stroke-dasharray="4,3"/>
          <line x1="360" y1="88" x2="500" y2="88" stroke="#f97316" stroke-width="3"/>
          <text x="65" y="80" fill="#fdba74" font-size="10" font-family="monospace">Gas 60 barg (Tubos)</text>
          <text x="415" y="80" fill="#fdba74" font-size="10" font-family="monospace">Gas 40°C</text>
          <text x="262" y="92" fill="#e2e8f0" font-size="11" font-family="monospace" font-weight="bold">E-201</text>
          <line x1="230" y1="150" x2="230" y2="112" stroke="#22c55e" stroke-width="2.5"/>
          <text x="150" y="146" fill="#86efac" font-size="10" font-family="monospace">CWS 6 barg ↑</text>
          <line x1="330" y1="64" x2="330" y2="42" stroke="#22c55e" stroke-width="2.5"/>
          <line x1="330" y1="42" x2="495" y2="42" stroke="#22c55e" stroke-width="2.5"/>
          <text x="430" y="36" fill="#86efac" font-size="10" font-family="monospace">CWR → Torre</text>
          <line x1="280" y1="64" x2="280" y2="42" stroke="#ef4444" stroke-width="2"/>
          <polygon points="274,42 286,42 280,32" fill="#ef4444"/>
          <text x="235" y="55" fill="#fca5a5" font-size="10" font-family="monospace">PSV-201</text>
          <circle cx="388" cy="42" r="10" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
          <text x="380" y="45" fill="#38bdf8" font-size="8.5" font-family="monospace">PT</text>
          <text x="372" y="64" fill="#94a3b8" font-size="9" font-family="monospace">PT-201</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Presión',
            guideword: 'MÁS',
            deviation: 'MÁS PRESIÓN / CONTAMINACIÓN (Rotura de Tubo E-201)',
            cause: 'Rotura completa (guillotina) de tubo por corrosión/fatiga térmica, comunicando gas a 60 barg hacia lado agua de enfriamiento (MAWP 12 barg).',
            causeInstrumentTag: 'E-201-TUBOS',
            causeInstrumentDetail: 'Falla mecánica de tubo (regla de los 2/3 de API 521: P_alta > 1.5 × P_baja)',
            consequence: 'Sobrepresión del casco y cabezal de retorno de agua de enfriamiento; fuga de gas inflamable en torre de enfriamiento con ignición/explosión (S5).',
            inherentRisk: { P: 5, A: 4, E: 4, R: 4, F: 'C' },
            safeguards: [
              { text: 'PSV-201 en lado casco dimensionada para rotura total de tubo (API 521)', instrumentTag: 'PSV-201', isIpl: true, pfd: 1e-2, iplType: 'relief' },
              { text: 'Alarma de alta presión PAH-201 en retorno de agua de enfriamiento', instrumentTag: 'PT-201', isIpl: true, pfd: 1e-1, iplType: 'alarm' }
            ],
            residualRisk: { P: 5, A: 4, E: 4, R: 4, F: 'A' },
            requireLopa: true,
            recommendations: 'Verificar capacidad de PSV-201 para rotura total de tubo (flujo bifásico/gas) e instalar detector de gas/hidrocarburo en cabezal de retorno a torre.'
          },
          {
            parameter: 'Flujo',
            guideword: 'NO / NINGUNO',
            deviation: 'NO / NINGUNO FLUJO (Bloqueo de Agua de Enfriamiento)',
            cause: 'Válvula manual en CWS o CWR cerrada accidentalmente o falla de bombas de agua de enfriamiento.',
            causeInstrumentTag: 'HV-201',
            causeInstrumentDetail: 'Aislamiento del lado agua con gas caliente circulando por tubos (120 °C)',
            consequence: 'Expansión térmica del agua atrapada en el casco por encima de MAWP (12 barg) y salida de gas caliente (120 °C) hacia equipo aguas abajo.',
            inherentRisk: { P: 3, A: 2, E: 3, R: 2, F: 'D' },
            safeguards: [
              { text: 'PSV-201 de alivio térmico/rotura instalada en lado casco E-201', instrumentTag: 'PSV-201', isIpl: true, pfd: 1e-2, iplType: 'relief' }
            ],
            residualRisk: { P: 3, A: 2, E: 3, R: 2, F: 'B' },
            requireLopa: false,
            recommendations: 'Verificar alarma de alta temperatura TAH-202 a la salida de gas de E-201.'
          }
        ]
      },
      {
        id: 'bib_dist_reflux',
        code: 'BIB-02',
        source: 'CCPS Guidelines for Hazard Evaluation · Kister (Distillation Operation) · API RP 521',
        nodeCode: 'N-COL',
        nodeName: 'Torre Estabilizadora / Destilación T-301 — Circuito de Tope y Reflujo',
        nodeLimits: 'Desde tope de columna T-301, condensador E-301, acumulador V-301, bombas de reflujo P-301A/B y válvula FV-301 hasta retorno a plato superior de T-301.',
        designIntent: 'Condensar vapores de tope y retornar reflujo líquido controlado a T-301 para mantener perfil térmico, presión de tope (12 barg) y TVR/RVP de fondos.',
        normalParams: 'P_tope = 12 barg | MAWP = 16 barg | T_tope = 55 °C | T_fondo = 165 °C | Reboiler activo',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="130" y="14" width="380" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="142" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-COL (Tope, Condensador y Reflujo T-301)</text>
          <rect x="60" y="38" width="52" height="118" rx="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="69" y="102" fill="#e2e8f0" font-size="11" font-family="monospace" font-weight="bold">T-301</text>
          <line x1="86" y1="38" x2="86" y2="24" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="86" y1="24" x2="220" y2="24" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="220" y1="24" x2="220" y2="52" stroke="#38bdf8" stroke-width="2.5"/>
          <circle cx="220" cy="70" r="18" fill="#1e293b" stroke="#22c55e" stroke-width="2.2"/>
          <text x="205" y="74" fill="#86efac" font-size="9.5" font-family="monospace">E-301</text>
          <line x1="238" y1="70" x2="310" y2="70" stroke="#38bdf8" stroke-width="2.5"/>
          <rect x="310" y="52" width="84" height="36" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2"/>
          <text x="334" y="74" fill="#e2e8f0" font-size="10.5" font-family="monospace">V-301</text>
          <line x1="352" y1="88" x2="352" y2="128" stroke="#38bdf8" stroke-width="2.5"/>
          <circle cx="352" cy="136" r="12" fill="#1e293b" stroke="#f97316" stroke-width="2.2"/>
          <text x="370" y="140" fill="#fdba74" font-size="9.5" font-family="monospace">P-301A/B</text>
          <line x1="340" y1="136" x2="112" y2="136" stroke="#38bdf8" stroke-width="2.5"/>
          <polygon points="210,129 226,136 210,143" fill="#eab308"/>
          <polygon points="242,129 226,136 242,143" fill="#eab308"/>
          <text x="206" y="122" fill="#fde047" font-size="9.5" font-family="monospace">FV-301</text>
          <polygon points="150,24 162,24 156,12" fill="#ef4444"/>
          <text x="165" y="20" fill="#fca5a5" font-size="9.5" font-family="monospace">PSV-301</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Flujo',
            guideword: 'NO / NINGUNO',
            deviation: 'NO / NINGUNO FLUJO (Pérdida de Reflujo T-301)',
            cause: 'Disparo de bomba de reflujo P-301A sin arranque de respaldo P-301B o cierre intempestivo de válvula FV-301.',
            causeInstrumentTag: 'FV-301, P-301A',
            causeInstrumentDetail: 'Falla de bomba o señal 4 mA cerrando FV-301 manteniendo aporte térmico en reboiler',
            consequence: 'Aumento rápido de temperatura y presión en tope de columna por aporte continuo del reboiler; apertura de PSV a antorcha o sobrepresión si falla alivio (S4).',
            inherentRisk: { P: 4, A: 3, E: 4, R: 3, F: 'D' },
            safeguards: [
              { text: 'FAL-301 alarma de bajo flujo de reflujo en sala de control', instrumentTag: 'FT-301', isIpl: true, pfd: 1e-1, iplType: 'alarm' },
              { text: 'PSV-301A/B en tope de columna dimensionada para pérdida de reflujo (API 521)', instrumentTag: 'PSV-301', isIpl: true, pfd: 1e-2, iplType: 'relief' }
            ],
            residualRisk: { P: 4, A: 3, E: 4, R: 3, F: 'A' },
            requireLopa: true,
            recommendations: 'Implementar enclavamiento SIS (PAHH-302 / FALL-302) que corte el suministro de calor al reboiler ante pérdida sostenida de reflujo (>2 min).'
          },
          {
            parameter: 'Temperatura',
            guideword: 'MÁS',
            deviation: 'MÁS TEMPERATURA (Falla de Condensador de Tope E-301)',
            cause: 'Parada de ventiladores del aeroenfriador E-301 por falla eléctrica o rotura de correas.',
            causeInstrumentTag: 'E-301',
            causeInstrumentDetail: 'Pérdida total de condensación de vapores de tope',
            consequence: 'Sobrepresión rápida de la columna T-301 por acumulación de vapor no condensado; descarga masiva a colector de antorcha (S4).',
            inherentRisk: { P: 4, A: 3, E: 4, R: 3, F: 'C' },
            safeguards: [
              { text: 'PSV-301A/B dimensionada para falla total de condensación (API 521)', instrumentTag: 'PSV-301', isIpl: true, pfd: 1e-2, iplType: 'relief' }
            ],
            residualRisk: { P: 4, A: 3, E: 4, R: 3, F: 'A' },
            requireLopa: false,
            recommendations: 'Verificar curva de falla de condensación en memoria de cálculo de PSV-301 y alarma de alta presión PAH-301.'
          }
        ]
      },
      {
        id: 'bib_tank_overfill',
        code: 'BIB-03',
        source: 'CSB / UK HSE Buncefield Report · CCPS · API RP 2350 (Overfill Protection)',
        nodeCode: 'N-TK1',
        nodeName: 'Tanque Atmosférico de Almacenamiento TK-401 (Recepción y Dique — API 650)',
        nodeLimits: 'Desde válvula de corte de entrada XV-401 hasta tanque TK-401, venteos de techo, instrumentación de nivel (LT-401 / LSHH-402) y recinto/dique secundario.',
        designIntent: 'Recibir nafta/condensado estabilizado desde ducto hasta nivel máximo operativo (85%) a presión atmosférica dentro de dique 110%.',
        normalParams: 'P = atm (API 650) | Fluido: HC Inflamable Clase I | Capacidad: 5.000 m³',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="115" y="14" width="335" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="128" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-TK1 (TK-401 · API 650 + Dique)</text>
          <line x1="25" y1="115" x2="225" y2="115" stroke="#38bdf8" stroke-width="3"/>
          <text x="28" y="106" fill="#94a3b8" font-size="9.5" font-family="monospace">Ducto HC →</text>
          <polygon points="145,108 161,115 145,122" fill="#ef4444"/>
          <polygon points="177,108 161,115 177,122" fill="#ef4444"/>
          <text x="142" y="100" fill="#fca5a5" font-size="9.5" font-family="monospace">XV-401</text>
          <path d="M225 60 L290 42 L355 60 V138 H225 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <rect x="228" y="88" width="124" height="48" fill="#0284c7" opacity="0.35"/>
          <text x="268" y="114" fill="#f8fafc" font-size="12" font-family="monospace" font-weight="bold">TK-401</text>
          <path d="M195 128 V148 H385 V128" fill="none" stroke="#94a3b8" stroke-width="3"/>
          <text x="245" y="158" fill="#94a3b8" font-size="9" font-family="monospace">Dique 110% (DIQUE-401)</text>
          <circle cx="255" cy="40" r="10" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
          <text x="248" y="43" fill="#38bdf8" font-size="8.5" font-family="monospace">LT</text>
          <text x="210" y="42" fill="#94a3b8" font-size="8.5" font-family="monospace">LT-401</text>
          <circle cx="330" cy="40" r="11" fill="#0f172a" stroke="#ef4444" stroke-width="2"/>
          <text x="319" y="43" fill="#fca5a5" font-size="7.5" font-family="monospace">LSHH</text>
          <text x="345" y="43" fill="#fca5a5" font-size="8.5" font-family="monospace">LSHH-402 (SIS)</text>
          <path d="M330 29 V20 H161 V105" fill="none" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3,3"/>
        </svg>`,
        scenarios: [
          {
            parameter: 'Nivel',
            guideword: 'MÁS',
            deviation: 'MÁS NIVEL (Sobrellenado de Tanque — Caso Buncefield)',
            cause: 'Transmisor de nivel radar LT-401 queda congelado en lectura fija (stuck) durante recepción continua desde ducto.',
            causeInstrumentTag: 'LT-401',
            causeInstrumentDetail: 'Falla congelada de medidor primario de nivel (sin alarma de desviación)',
            consequence: 'Rebalse de hidrocarburo volátil por venteos de techo, formación de nube de vapor masiva (VCE tipo Buncefield) e incendio generalizado en parque de tanques (S5).',
            inherentRisk: { P: 5, A: 5, E: 5, R: 5, F: 'C' },
            safeguards: [
              { text: 'Recinto / Dique de contención secundaria (110% volumen del tanque)', instrumentTag: 'DIQUE-401', isIpl: true, pfd: 1e-2, iplType: 'passive' },
              { text: 'Interruptor independiente de muy alto nivel LAHH-402 cerrando XV-401 (SIS SIL 2)', instrumentTag: 'LSHH-402', isIpl: true, pfd: 1e-2, iplType: 'sis' }
            ],
            residualRisk: { P: 5, A: 4, E: 5, R: 5, F: 'A' },
            requireLopa: true,
            recommendations: 'Asegurar cumplimiento API 2350 Categoría 3: sensor LAHH-402 totalmente independiente de LT-401 con prueba funcional anual y cierre remoto de XV-401.'
          }
        ]
      },
      {
        id: 'bib_tank_vacuum',
        code: 'BIB-04',
        source: 'Trevor Kletz (HAZOP and HAZAN, 4th Ed.) · Crawley & Tyler · API 2000',
        nodeCode: 'N-TK2',
        nodeName: 'Tanque Atmosférico TK-402 — Despacho y Venteo de Vacío',
        nodeLimits: 'Tanque TK-402, válvula de presión/vacío PVV-402, válvula de alivio de vacío VRV-402 y línea de succión de bomba de despacho P-402.',
        designIntent: 'Despachar producto con bomba P-402 manteniendo presión interna atmosférica dentro de límites mecánicos (−2.5 a +20 mbar g).',
        normalParams: 'P_dis vacío = -2.5 mbar g | Venteo PVV-402 + VRV-402 (API 2000)',
        diagramSvg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="135" y="14" width="315" height="138" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="148" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-TK2 (Vacío y Despacho TK-402)</text>
          <path d="M180 58 L245 40 L310 58 V132 H180 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="223" y="102" fill="#f8fafc" font-size="12" font-family="monospace" font-weight="bold">TK-402</text>
          <rect x="212" y="32" width="16" height="12" fill="#eab308"/>
          <text x="165" y="42" fill="#fde047" font-size="9" font-family="monospace">PVV-402</text>
          <rect x="275" y="32" width="16" height="12" fill="#22c55e"/>
          <text x="296" y="42" fill="#86efac" font-size="9" font-family="monospace">VRV-402 (API 2000)</text>
          <line x1="310" y1="118" x2="490" y2="118" stroke="#38bdf8" stroke-width="3"/>
          <circle cx="395" cy="118" r="14" fill="#1e293b" stroke="#f97316" stroke-width="2.2"/>
          <text x="378" y="145" fill="#fdba74" font-size="9.5" font-family="monospace">P-402 →</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Presión',
            guideword: 'MENOS',
            deviation: 'MENOS PRESIÓN (Colapso por Vacío — Caso Kletz)',
            cause: 'Bombeo de vaciado rápido con P-402 (o enfriamiento brusco tras vaporizado) con arrestallamas/venteo PVV-402 obstruido por hielo, corrosión o brida ciega olvidada.',
            causeInstrumentTag: 'PVV-402',
            causeInstrumentDetail: 'Obstrucción física de venteo de vacío o condensación súbita de vapor',
            consequence: 'Vacío interno supera resistencia de diseño (−2.5 mbar g), colapso estructural súbito del techo y envolvente del tanque con pérdida de contención (S4).',
            inherentRisk: { P: 3, A: 4, E: 4, R: 3, F: 'C' },
            safeguards: [
              { text: 'Válvula de alivio de vacío dedicada VRV-402 dimensionada según API 2000', instrumentTag: 'VRV-402', isIpl: true, pfd: 1e-2, iplType: 'relief' }
            ],
            residualRisk: { P: 3, A: 4, E: 4, R: 3, F: 'A' },
            requireLopa: false,
            recommendations: 'Incorporar inspección semestral de malla/arrestallamas de PVV-402 y exigir apertura de boca de hombre antes de vaporizado/enfriamiento en SOP.'
          }
        ]
      },
      {
        id: 'bib_reactor_runaway',
        code: 'BIB-05',
        source: 'CCPS Guidelines for Hazard Evaluation · Levenspiel · IEC 61882',
        nodeCode: 'N-RX',
        nodeName: 'Reactor Exotérmico CSTR R-501 con Chaqueta de Enfriamiento',
        nodeLimits: 'Reactor R-501, agitador AG-501, chaqueta de enfriamiento (válvula TV-501), termocuplas TT-501/502/503, disco de ruptura RD-501 y sistema quench.',
        designIntent: 'Mantener reacción exotérmica controlada a 65 °C (T_onset = 95 °C) removiendo calor mediante agua de enfriamiento en chaqueta y agitación continua.',
        normalParams: 'T_op = 65 °C | T_onset = 95 °C | P_dis = 10 barg | Agitador AG-501 activo',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="125" y="14" width="320" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="138" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-RX (Reactor CSTR R-501 · Exotérmico)</text>
          <rect x="235" y="48" width="90" height="92" rx="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M230 72 V132 Q280 150 330 132 V72" fill="none" stroke="#22c55e" stroke-width="3"/>
          <line x1="280" y1="36" x2="280" y2="122" stroke="#cbd5e1" stroke-width="2"/>
          <line x1="262" y1="118" x2="298" y2="118" stroke="#cbd5e1" stroke-width="3"/>
          <text x="261" y="96" fill="#f8fafc" font-size="11" font-family="monospace" font-weight="bold">R-501</text>
          <line x1="140" y1="115" x2="230" y2="115" stroke="#22c55e" stroke-width="2.5"/>
          <polygon points="175,109 189,115 175,121" fill="#eab308"/>
          <polygon points="203,109 189,115 203,121" fill="#eab308"/>
          <text x="168" y="102" fill="#fde047" font-size="9.5" font-family="monospace">TV-501</text>
          <line x1="305" y1="48" x2="305" y2="34" stroke="#ef4444" stroke-width="2"/>
          <text x="315" y="42" fill="#fca5a5" font-size="9.5" font-family="monospace">RD-501 (DIERS)</text>
          <line x1="360" y1="68" x2="325" y2="68" stroke="#f97316" stroke-width="2.5"/>
          <text x="364" y="72" fill="#fdba74" font-size="9.5" font-family="monospace">← Quench (SIL 2)</text>
          <text x="336" y="106" fill="#38bdf8" font-size="9" font-family="monospace">TT-502 / TT-503</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Temperatura',
            guideword: 'MÁS',
            deviation: 'MÁS TEMPERATURA (Runaway Térmico — Aceleración Arrhenius)',
            cause: 'Cierre de válvula de agua de enfriamiento TV-501 o pérdida de agitación (AG-501) seguida de acumulación de reactivo no convertido.',
            causeInstrumentTag: 'TV-501, TIC-501',
            causeInstrumentDetail: 'Falla cerrada de control de enfriamiento o parada de agitador AG-501',
            consequence: 'Reacción desbocada (runaway térmico), generación súbita de gas y vaporización, sobrepresión violenta y ruptura del reactor (S5).',
            inherentRisk: { P: 5, A: 4, E: 5, R: 5, F: 'C' },
            safeguards: [
              { text: 'Alarma de alta temperatura TAH-502 (termocupla independiente TT-502)', instrumentTag: 'TT-502', isIpl: true, pfd: 1e-1, iplType: 'alarm' },
              { text: 'Disco de ruptura RD-501 dimensionado por DIERS descargando a tanque catch-pot', instrumentTag: 'RD-501', isIpl: true, pfd: 1e-2, iplType: 'relief' },
              { text: 'Sistema de inyección de inhibidor (Shortstop / Quench) activado por TAHH-503 (SIL 2)', instrumentTag: 'TT-503', isIpl: true, pfd: 1e-2, iplType: 'sis' }
            ],
            residualRisk: { P: 5, A: 4, E: 5, R: 5, F: 'A' },
            requireLopa: true,
            recommendations: 'Validar dimensionamiento bifásico DIERS del disco de ruptura RD-501 y realizar prueba anual del disparo de inhibidor TAHH-503.'
          }
        ]
      },
      {
        id: 'bib_comp_reverse',
        code: 'BIB-06',
        source: 'Crawley & Tyler (HAZOP: Guide to Best Practice, 3rd Ed.) · Kletz · API 617',
        nodeCode: 'N-CMP',
        nodeName: 'Compresor Centrífugo de Gas K-601 (Succión 25 barg → Descarga 75 barg)',
        nodeLimits: 'Desde scrubber de succión V-600 (MAWP 25 barg), compresor K-601, válvula antirretorno CK-601 y válvula de corte rápido SDV-602 hasta cabezal de descarga (75 barg).',
        designIntent: 'Comprimir gas de proceso desde 15 barg hasta 75 barg con válvula antirretorno en descarga, SDV enclavada y protección antisurge.',
        normalParams: 'P_suc = 15 barg (MAWP V-600 = 25 barg) | P_desc = 75 barg',
        diagramSvg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="85" y="14" width="380" height="138" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="98" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-CMP (Compresor K-601 · 15 → 75 barg)</text>
          <rect x="108" y="54" width="46" height="78" rx="14" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2"/>
          <text x="113" y="96" fill="#e2e8f0" font-size="9.5" font-family="monospace">V-600</text>
          <polygon points="125,54 137,54 131,42" fill="#ef4444"/>
          <text x="140" y="48" fill="#fca5a5" font-size="9" font-family="monospace">PSV-600</text>
          <line x1="154" y1="90" x2="235" y2="90" stroke="#38bdf8" stroke-width="2.5"/>
          <polygon points="235,66 305,78 305,102 235,114" fill="#1e293b" stroke="#f97316" stroke-width="2.5"/>
          <text x="252" y="94" fill="#fdba74" font-size="11" font-family="monospace" font-weight="bold">K-601</text>
          <line x1="305" y1="90" x2="515" y2="90" stroke="#f97316" stroke-width="3"/>
          <polygon points="345,83 360,90 345,97" fill="#eab308"/>
          <line x1="360" y1="83" x2="360" y2="97" stroke="#eab308" stroke-width="2.5"/>
          <text x="336" y="74" fill="#fde047" font-size="9" font-family="monospace">CK-601</text>
          <polygon points="402,83 418,90 402,97" fill="#ef4444"/>
          <polygon points="434,83 418,90 434,97" fill="#ef4444"/>
          <text x="396" y="74" fill="#fca5a5" font-size="9" font-family="monospace">SDV-602</text>
          <text x="472" y="80" fill="#fdba74" font-size="9.5" font-family="monospace">75 barg →</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Flujo',
            guideword: 'INVERSO',
            deviation: 'INVERSO FLUJO (Retroceso de Gas en Compresor K-601)',
            cause: 'Parada súbita del compresor K-601 por falla eléctrica coincidente con traba abierta de válvula check de descarga CK-601.',
            causeInstrumentTag: 'K-601, CK-601',
            causeInstrumentDetail: 'Falla de válvula de retención en descarga permitiendo despresurización inversa a 75 barg',
            consequence: 'Giro inverso del rotor a sobrevelocidad destructiva, falla de sellos secos, sobrepresión del scrubber de succión (25 barg) y fuga mayor de gas inflamable (S5).',
            inherentRisk: { P: 5, A: 3, E: 5, R: 4, F: 'C' },
            safeguards: [
              { text: 'Válvula de corte rápido SDV-602 en descarga enclavada al disparo de K-601 (cierre < 2 s)', instrumentTag: 'SDV-602', isIpl: true, pfd: 1e-2, iplType: 'sis' },
              { text: 'PSV-600 en scrubber de succión calibrada a 24.5 barg hacia antorcha', instrumentTag: 'PSV-600', isIpl: true, pfd: 1e-2, iplType: 'relief' }
            ],
            residualRisk: { P: 5, A: 3, E: 5, R: 4, F: 'A' },
            requireLopa: true,
            recommendations: 'No depender únicamente de la check valve CK-601: verificar tiempo de cierre (<2 s) de SDV-602 y programa de inspección de internos de CK-601.'
          }
        ]
      },
      {
        id: 'bib_fired_heater',
        code: 'BIB-07',
        source: 'CCPS Guidelines for Hazard Evaluation · API STD 560 · NFPA 85 / API RP 556',
        nodeCode: 'N-HTR',
        nodeName: 'Horno / Calentador a Fuego Directo H-701 (Serpentín de Crudo y Gas Combustible)',
        nodeLimits: 'Desde ingreso de crudo con medidor FT-701 hasta salida de serpentín TT-701, tren de gas combustible (SDV-701A/B) y cámara de combustión H-701.',
        designIntent: 'Calentar crudo/aceite térmico de 120 °C a 260 °C mediante quemadores a gas combustible con control de relación aire/combustible y BMS.',
        normalParams: 'T_out = 260 °C | P_tubos = 18 barg | Gas comb. 2.5 barg | BMS certificado SIL 2',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="115" y="14" width="335" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="128" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-HTR (Horno Fuego Directo H-701 · API 560)</text>
          <path d="M225 142 V64 L265 40 H295 L335 64 V142 Z" fill="#1e293b" stroke="#f97316" stroke-width="2.5"/>
          <text x="260" y="128" fill="#fdba74" font-size="11" font-family="monospace" font-weight="bold">H-701</text>
          <path d="M50 92 H242 V74 H318 V92 H510" fill="none" stroke="#38bdf8" stroke-width="3"/>
          <text x="52" y="83" fill="#94a3b8" font-size="9" font-family="monospace">Crudo (FT-701) →</text>
          <text x="412" y="83" fill="#38bdf8" font-size="9" font-family="monospace">260°C (TT-701) →</text>
          <line x1="150" y1="146" x2="280" y2="146" stroke="#ef4444" stroke-width="2.5"/>
          <line x1="280" y1="146" x2="280" y2="136" stroke="#ef4444" stroke-width="2.5"/>
          <polygon points="182,140 196,146 182,152" fill="#ef4444"/><polygon points="210,140 196,146 210,152" fill="#ef4444"/>
          <text x="148" y="136" fill="#fca5a5" font-size="9" font-family="monospace">Gas Comb. SDV-701A/B</text>
          <polygon points="274,114 286,114 280,100" fill="#f97316"/>
        </svg>`,
        scenarios: [
          {
            parameter: 'Flujo',
            guideword: 'NO / NINGUNO',
            deviation: 'NO / NINGUNO FLUJO EN SERPENTÍN (Rotura de Tubo en Horno H-701)',
            cause: 'Parada de bomba de carga o cierre de válvula aguas arriba manteniendo quemadores encendidos a plena carga.',
            causeInstrumentTag: 'FT-701',
            causeInstrumentDetail: 'Pérdida de caudal en tubos radiantes con fuego activo',
            consequence: 'Sobrecalentamiento de pared de tubos (>600 °C), coquización/fluencia lenta (creep), ruptura de tubo con descarga de hidrocarburo dentro de la cámara de fuego e incendio mayor (S5).',
            inherentRisk: { P: 5, A: 4, E: 5, R: 4, F: 'C' },
            safeguards: [
              { text: 'FALL-701 enclavamiento de muy bajo flujo en serpentín cerrando SDV-701A/B (BMS SIL 2)', instrumentTag: 'FT-701B', isIpl: true, pfd: 1e-2, iplType: 'sis' },
              { text: 'TAHH-701 corte por muy alta temperatura de salida de serpentín (TT-701)', instrumentTag: 'TT-701', isIpl: true, pfd: 1e-2, iplType: 'sis' }
            ],
            residualRisk: { P: 5, A: 4, E: 5, R: 4, F: 'A' },
            requireLopa: true,
            recommendations: 'Verificar independencia de transmisores FT-701B y TT-701 respecto al control BPCS y prueba anual del BMS (doble bloqueo y venteo SDV-701A/B).'
          },
          {
            parameter: 'Reacción',
            guideword: 'OTRO QUE',
            deviation: 'FALLA DE LLAMA / EXPLOSIÓN EN CÁMARA DE COMBUSTIÓN (Firebox)',
            cause: 'Apagado de llama por fluctuación de gas combustible seguido de acumulación de gas sin quemar y re-encendido en refractario caliente.',
            causeInstrumentTag: 'BSL-701',
            causeInstrumentDetail: 'Pérdida de llama sin corte inmediato de gas combustible',
            consequence: 'Explosión confinada dentro del firebox de H-701, proyección de refractario/estructura y fatalidades en área de quemadores (S5).',
            inherentRisk: { P: 5, A: 3, E: 5, R: 4, F: 'C' },
            safeguards: [
              { text: 'Detectores de llama UV/IR redundantes (2oo3) + corte doble válvula SDV-701A/B (BMS SIL 2)', instrumentTag: 'BSL-701', isIpl: true, pfd: 1e-2, iplType: 'sis' }
            ],
            residualRisk: { P: 5, A: 3, E: 5, R: 4, F: 'A' },
            requireLopa: true,
            recommendations: 'Verificar secuencia automática de purga de aire (≥4 cambios de volumen) obligatoria en BMS antes de cada encendido.'
          }
        ]
      },
      {
        id: 'bib_teg_contactor',
        code: 'BIB-08',
        source: 'GPSA Engineering Data Book (Sec. 20) · Campbell Gas Conditioning · API RP 521',
        nodeCode: 'N-TEG',
        nodeName: 'Torre Contactora de Deshidratación TEG C-801 (Alta P 65 barg → Regenerador Atmosférico)',
        nodeLimits: 'Desde entrada de gas húmedo a Contactora C-801 (MAWP 75 barg) hasta salida de gas seco, válvula de nivel de glicol rico LV-801 hacia Flash Drum V-802 y PSV-801.',
        designIntent: 'Deshidratar gas natural a 65 barg con TEG pobre (99.2% p/p) hasta punto de rocío de agua < −10 °C y descargar TEG rico a flash drum de baja presión (4 barg).',
        normalParams: 'P_op = 65 barg (MAWP 75 barg) | T = 38 °C | Flash Drum V-802 MAWP = 8 barg (Spec Break 600#→150#)',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="95" y="14" width="380" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="108" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-TEG (Contactora C-801 · 65 barg → Flash 4 barg)</text>
          <rect x="175" y="42" width="56" height="110" rx="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="184" y="100" fill="#f8fafc" font-size="11" font-family="monospace" font-weight="bold">C-801</text>
          <line x1="40" y1="128" x2="175" y2="128" stroke="#38bdf8" stroke-width="3"/>
          <text x="42" y="120" fill="#94a3b8" font-size="9" font-family="monospace">Gas Húmedo 65b →</text>
          <line x1="203" y1="42" x2="203" y2="24" stroke="#38bdf8" stroke-width="2.5"/><line x1="203" y1="24" x2="365" y2="24" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="275" y="20" fill="#38bdf8" font-size="9" font-family="monospace">Gas Seco →</text>
          <line x1="231" y1="138" x2="430" y2="138" stroke="#22c55e" stroke-width="3"/>
          <polygon points="296,131 312,138 296,145" fill="#eab308"/><polygon points="328,131 312,138 328,145" fill="#eab308"/>
          <text x="292" y="125" fill="#fde047" font-size="9" font-family="monospace">LV-801</text>
          <polygon points="366,131 380,138 366,145" fill="#ef4444"/><polygon points="394,131 380,138 394,145" fill="#ef4444"/>
          <text x="358" y="125" fill="#fca5a5" font-size="9" font-family="monospace">XV-801</text>
          <rect x="430" y="108" width="76" height="44" rx="14" fill="#1e293b" stroke="#22c55e" stroke-width="2"/>
          <text x="448" y="134" fill="#86efac" font-size="9.5" font-family="monospace">V-802</text>
          <text x="434" y="102" fill="#fca5a5" font-size="8.5" font-family="monospace">MAWP 8b</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Nivel',
            guideword: 'MENOS',
            deviation: 'MENOS NIVEL EN CONTACTORA (Gas Blow-By 65 barg → Flash Drum 8 barg)',
            cause: 'Válvula de control de nivel de TEG rico LV-801 falla 100% abierta por falla de LIC-801 (transmisor LT-801A).',
            causeInstrumentTag: 'LT-801A, LV-801',
            causeInstrumentDetail: 'Pérdida de sello líquido en fondo de C-801 (Spec Break 600# → 150#)',
            consequence: 'Paso de gas natural a 65 barg hacia Flash Drum V-802 (MAWP 8 barg) y regenerador atmosférico; ruptura catastrófica e incendio de glicol caliente (S5).',
            inherentRisk: { P: 5, A: 4, E: 5, R: 4, F: 'D' },
            safeguards: [
              { text: 'LALL-801B cierre de XV-801 en salida de TEG rico (SIS SIL 2, transmisor independiente LT-801B)', instrumentTag: 'LT-801B', isIpl: true, pfd: 1e-2, iplType: 'sis' },
              { text: 'PSV-802 en Flash Drum V-802 dimensionada para gas blow-by por LV-801 abierta (API 521)', instrumentTag: 'PSV-802', isIpl: true, pfd: 1e-2, iplType: 'relief' }
            ],
            residualRisk: { P: 5, A: 4, E: 5, R: 4, F: 'A' },
            requireLopa: true,
            recommendations: 'Confirmar orificio de PSV-802 para caso de gas blow-by completo de LV-801 y tiempo de cierre de XV-801 (<5 s).'
          }
        ]
      },
      {
        id: 'bib_flare_kod',
        code: 'BIB-09',
        source: 'API RP 521 · API STD 537 (Flare Details) · CCPS',
        nodeCode: 'N-FLR',
        nodeName: 'Sistema de Antorcha y Knock-Out Drum V-901 (Cabezal de Alivio y Sello de Purga)',
        nodeLimits: 'Desde cabezal colector de antorcha hasta KOD V-901, bombas de drenaje P-901, inyección de gas de purga N₂/gas combustible y chimenea/punta de antorcha FL-901.',
        designIntent: 'Separar gotas líquidas (>300 μm) en V-901 y quemar de forma segura los gases aliviados en FL-901 manteniendo presión positiva con gas de purga.',
        normalParams: 'P_cabezal = 0.2 barg (MAWP 3.5 barg) | Purga continua > 0.03 m/s | Pilotos encendidos',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="85" y="14" width="400" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="98" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-FLR (Antorcha FL-901 + KOD V-901 · API 521)</text>
          <line x1="20" y1="95" x2="170" y2="95" stroke="#f97316" stroke-width="3"/>
          <text x="22" y="85" fill="#fdba74" font-size="9" font-family="monospace">Cabezal Alivio →</text>
          <rect x="170" y="66" width="140" height="58" rx="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="220" y="100" fill="#f8fafc" font-size="11.5" font-family="monospace" font-weight="bold">V-901</text>
          <text x="202" y="114" fill="#94a3b8" font-size="8.5" font-family="monospace">KOD (LAH/LAHH)</text>
          <line x1="310" y1="84" x2="430" y2="84" stroke="#f97316" stroke-width="2.5"/>
          <line x1="430" y1="145" x2="430" y2="44" stroke="#cbd5e1" stroke-width="6"/>
          <polygon points="421,44 439,44 430,22" fill="#ef4444"/>
          <text x="444" y="42" fill="#fca5a5" font-size="9.5" font-family="monospace">FL-901</text>
          <line x1="365" y1="132" x2="365" y2="84" stroke="#22c55e" stroke-width="2" stroke-dasharray="3,2"/>
          <text x="330" y="144" fill="#86efac" font-size="9" font-family="monospace">Gas Purga ↑</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Nivel',
            guideword: 'MÁS',
            deviation: 'MÁS NIVEL EN KOD V-901 (Arrastre de Líquido / Lluvia de Fuego)',
            cause: 'Falla de bombas de drenaje P-901 o alivio líquido masivo llenando V-901 por encima del nivel máximo.',
            causeInstrumentTag: 'LT-901, P-901',
            causeInstrumentDetail: 'Pérdida de capacidad de separación líquido-gas en KOD',
            consequence: 'Arrastre de hidrocarburo líquido hacia la punta de antorcha FL-901 provocando lluvia de fuego (flaming rain) sobre la planta e incendio generalizado (S5).',
            inherentRisk: { P: 5, A: 4, E: 4, R: 5, F: 'C' },
            safeguards: [
              { text: 'LAH-901 alarma de alto nivel en sala de control + bomba de respaldo P-901B', instrumentTag: 'LT-901A', isIpl: true, pfd: 1e-1, iplType: 'alarm' },
              { text: 'LAHH-902 enclavamiento de parada de fuentes de alivio líquido (transmisor LT-901B)', instrumentTag: 'LT-901B', isIpl: true, pfd: 1e-2, iplType: 'sis' }
            ],
            residualRisk: { P: 5, A: 4, E: 4, R: 5, F: 'A' },
            requireLopa: true,
            recommendations: 'Verificar volumen de retención de V-901 para 20–30 min de descarga máxima según API RP 521 y autonomía de bombeo P-901A/B.'
          },
          {
            parameter: 'Composición / Fase',
            guideword: 'OTRO QUE',
            deviation: 'INGRESO DE AIRE A CABEZAL DE ANTORCHA (Explosión / Flashback)',
            cause: 'Pérdida de gas de purga continua seguida de enfriamiento de gases calientes generando succión de aire por la punta FL-901.',
            causeInstrumentTag: 'FT-902',
            causeInstrumentDetail: 'Pérdida de caudal mínimo de purga + entrada de O₂ (>5%) al cabezal',
            consequence: 'Formación de mezcla explosiva aire-hidrocarburo dentro del cabezal, retroceso de llama desde pilotos y detonación del cabezal de antorcha (S5).',
            inherentRisk: { P: 5, A: 3, E: 5, R: 4, F: 'C' },
            safeguards: [
              { text: 'Sello molecular / sello líquido en base de antorcha FL-901', instrumentTag: 'SELLO-901', isIpl: true, pfd: 1e-2, iplType: 'passive' },
              { text: 'Alarma de bajo flujo de gas de purga FAL-902 + respaldo automático de N₂', instrumentTag: 'FT-902', isIpl: true, pfd: 1e-1, iplType: 'alarm' }
            ],
            residualRisk: { P: 5, A: 3, E: 5, R: 4, F: 'A' },
            requireLopa: true,
            recommendations: 'Instalar analizador continuo de O₂ en cabezal de antorcha con alarma O2AH (<2% O₂) y verificar respaldo de purga con N₂.'
          }
        ]
      },
      {
        id: 'bib_amine_h2s',
        code: 'BIB-10',
        source: 'GPSA Engineering Data Book (Sec. 21) · API RP 945 · CCPS',
        nodeCode: 'N-AMN',
        nodeName: 'Torre Contactora de Aminas C-1001 (Endulzamiento de Gas Ácido con H₂S)',
        nodeLimits: 'Desde entrada de gas ácido (2% H₂S, 60 barg) hasta Contactora C-1001, salida de gas dulce, amina rica LV-1001 hacia Flash Tank y detectores tóxicos H₂S.',
        designIntent: 'Absorber H₂S y CO₂ con solución MDEA a 60 barg reduciendo H₂S a <4 ppmv sin fuga tóxica ni espumamiento.',
        normalParams: 'P = 60 barg | Gas ácido: 2% H₂S (20.000 ppm, letal) | T = 45 °C',
        diagramSvg: `<svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="95" y="14" width="375" height="148" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="108" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-AMN (Contactora Aminas C-1001 · H₂S Tóxico)</text>
          <rect x="215" y="42" width="58" height="110" rx="18" fill="#1e293b" stroke="#a855f7" stroke-width="2.5"/>
          <text x="220" y="100" fill="#f8fafc" font-size="10.5" font-family="monospace" font-weight="bold">C-1001</text>
          <line x1="35" y1="128" x2="215" y2="128" stroke="#ef4444" stroke-width="3"/>
          <text x="38" y="119" fill="#fca5a5" font-size="9" font-family="monospace">Gas Ácido (H₂S) →</text>
          <line x1="244" y1="42" x2="244" y2="24" stroke="#22c55e" stroke-width="2.5"/><line x1="244" y1="24" x2="430" y2="24" stroke="#22c55e" stroke-width="2.5"/>
          <text x="315" y="20" fill="#86efac" font-size="9" font-family="monospace">Gas Dulce (&lt;4 ppm H₂S) →</text>
          <line x1="273" y1="138" x2="440" y2="138" stroke="#a855f7" stroke-width="2.5"/>
          <text x="310" y="130" fill="#d8b4fe" font-size="9" font-family="monospace">Amina Rica (LV-1001) → Flash</text>
          <circle cx="150" cy="64" r="13" fill="#450a0a" stroke="#ef4444" stroke-width="2"/>
          <text x="139" y="68" fill="#fca5a5" font-size="8.5" font-family="monospace">H2S</text>
          <text x="115" y="90" fill="#fca5a5" font-size="8.5" font-family="monospace">AT-1001 (2oo3)</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Contención / Integridad',
            guideword: 'OTRO QUE',
            deviation: 'FUGA DE GAS ÁCIDO CON H₂S (Corrosión / Falla de Brida — Nube Tóxica)',
            cause: 'Fisuración inducida por aminas/sulfuros (SSC / API 945) o falla de junta en línea de gas ácido de entrada a C-1001.',
            causeInstrumentTag: 'LINE-1001',
            causeInstrumentDetail: 'Mecanismo de daño API 571 (SSC / Amine Cracking) en servicio ácido',
            consequence: 'Liberación de gas a 60 barg con 20.000 ppm de H₂S; nube tóxica letal inmediata (>500 ppm) afectando operadores y edificios cercanos (S5).',
            inherentRisk: { P: 5, A: 3, E: 4, R: 5, F: 'C' },
            safeguards: [
              { text: 'Detectores de gas tóxico H₂S en campo (2oo3, AT-1001) activando ESD y despresurización a antorcha', instrumentTag: 'AT-1001', isIpl: true, pfd: 1e-2, iplType: 'sis' },
              { text: 'Metalurgia NACE MR0175 / PWHT y programa RBI (API 580/945)', instrumentTag: 'RBI-1001', isIpl: true, pfd: 1e-2, iplType: 'passive' }
            ],
            residualRisk: { P: 5, A: 3, E: 4, R: 5, F: 'A' },
            requireLopa: true,
            recommendations: 'Verificar distancias de nube tóxica H₂S en estudio de Facility Siting (API 752) y exigir detectores personales + equipos autónomos SCBA en zona.'
          }
        ]
      },
      {
        id: 'bib_lpg_loading',
        code: 'BIB-11',
        source: 'API STD 2510 · NFPA 58 · CCPS Guidelines for Hazard Evaluation',
        nodeCode: 'N-GLP',
        nodeName: 'Cargadero de Camiones Cisterna de GLP / Propano LA-1101',
        nodeLimits: 'Desde bomba de carga de GLP, válvula ESD-1101, brazo/manguera de carga con acople breakaway BK-1101 hasta cisterna de camión.',
        designIntent: 'Cargar GLP líquido presurizado (12 barg) en camión cisterna con puesta a tierra verificada, freno enclavado y control de peso/nivel al 85%.',
        normalParams: 'P = 12 barg | Fluido: Propano/GLP (gas denso) | Capacidad cisterna: 20 ton',
        diagramSvg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="85" y="14" width="405" height="138" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="98" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-GLP (Cargadero GLP LA-1101 · API 2510)</text>
          <line x1="25" y1="88" x2="295" y2="88" stroke="#38bdf8" stroke-width="3"/>
          <polygon points="122,81 136,88 122,95" fill="#ef4444"/><polygon points="150,81 136,88 150,95" fill="#ef4444"/>
          <text x="108" y="73" fill="#fca5a5" font-size="9" font-family="monospace">ESD-1101</text>
          <rect x="210" y="79" width="38" height="18" rx="4" fill="#22c55e" stroke="#0f172a" stroke-width="1.5"/>
          <text x="214" y="91" fill="#0f172a" font-size="8.5" font-family="monospace" font-weight="bold">BK-01</text>
          <text x="195" y="72" fill="#86efac" font-size="8.5" font-family="monospace">Breakaway</text>
          <rect x="295" y="60" width="165" height="54" rx="22" fill="#1e293b" stroke="#f97316" stroke-width="2.5"/>
          <text x="330" y="91" fill="#fdba74" font-size="11" font-family="monospace" font-weight="bold">Cisterna GLP</text>
          <circle cx="330" cy="124" r="10" fill="#475569"/><circle cx="425" cy="124" r="10" fill="#475569"/>
        </svg>`,
        scenarios: [
          {
            parameter: 'Flujo',
            guideword: 'MÁS',
            deviation: 'ROTURA DE MANGUERA / ARRANQUE DE CAMIÓN CONECTADO (Pull-Away — BLEVE)',
            cause: 'Conductor arranca el camión cisterna antes de desconectar el brazo/manguera de carga de GLP.',
            causeInstrumentTag: 'LA-1101',
            causeInstrumentDetail: 'Error humano de desconexión / falla de bloqueo de barrera',
            consequence: 'Arrancamiento de manguera con fuga masiva de GLP líquido presurizado, nube pesada inflamable, VCE y potencial BLEVE de cisterna de 20 ton (S5).',
            inherentRisk: { P: 5, A: 4, E: 5, R: 5, F: 'C' },
            safeguards: [
              { text: 'Acople de desacople seco de emergencia (Dry-Break / Breakaway Coupling BK-1101)', instrumentTag: 'BK-1101', isIpl: true, pfd: 1e-2, iplType: 'mechanical' },
              { text: 'Interlock mecánico de freno de camión + barrera física / puesta a tierra', instrumentTag: 'ZSC-1101', isIpl: true, pfd: 1e-1, iplType: 'sis' },
              { text: 'Válvula de corte de emergencia ESD-1101 + sistema de diluvio sobre isla de carga', instrumentTag: 'ESD-1101', isIpl: true, pfd: 1e-1, iplType: 'mitigation' }
            ],
            residualRisk: { P: 5, A: 4, E: 5, R: 5, F: 'A' },
            requireLopa: true,
            recommendations: 'Inspeccionar trimestralmente el acople breakaway BK-1101 y verificar funcionamiento de pulsadores ESD remotos en ruta de escape.'
          }
        ]
      },
      {
        id: 'bib_chem_skid',
        code: 'BIB-12',
        source: 'CCPS Guidelines for Hazard Evaluation · API 598 (Check Valves)',
        nodeCode: 'N-CHM',
        nodeName: 'Skid de Inyección Química de Metanol S-1201 (Hacia Línea de Gas 80 barg)',
        nodeLimits: 'Tanque atmosférico de metanol TK-1201, bomba dosificadora P-1201, doble check valve CK-1201A/B y quill de inyección en gasoducto (80 barg).',
        designIntent: 'Inyectar metanol inhibidor de hidratos a 85 barg en gasoducto de alta presión evitando retroceso de gas al tanque atmosférico.',
        normalParams: 'P_tanque = atm | P_gasoducto = 80 barg | Fluido: Metanol (inflamable / tóxico)',
        diagramSvg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="75" y="14" width="405" height="138" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="88" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-CHM (Skid Inyección Metanol S-1201 → 80 barg)</text>
          <rect x="95" y="60" width="76" height="68" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2"/>
          <text x="106" y="98" fill="#f8fafc" font-size="10" font-family="monospace">TK-1201</text>
          <line x1="171" y1="95" x2="465" y2="95" stroke="#22c55e" stroke-width="2.5"/>
          <circle cx="225" cy="95" r="14" fill="#1e293b" stroke="#f97316" stroke-width="2"/>
          <text x="206" y="122" fill="#fdba74" font-size="9" font-family="monospace">P-1201</text>
          <polygon points="290,88 304,95 290,102" fill="#eab308"/><line x1="304" y1="88" x2="304" y2="102" stroke="#eab308" stroke-width="2.5"/>
          <polygon points="340,88 354,95 340,102" fill="#eab308"/><line x1="354" y1="88" x2="354" y2="102" stroke="#eab308" stroke-width="2.5"/>
          <text x="285" y="78" fill="#fde047" font-size="9" font-family="monospace">CK-1201A/B (x2)</text>
          <line x1="465" y1="45" x2="465" y2="145" stroke="#ef4444" stroke-width="5"/>
          <text x="475" y="95" fill="#fca5a5" font-size="9.5" font-family="monospace">Gas 80b</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Flujo',
            guideword: 'INVERSO',
            deviation: 'INVERSO FLUJO (Gas 80 barg hacia Tanque Atmosférico de Metanol)',
            cause: 'Parada de bomba dosificadora P-1201 con fuga/traba en válvula de retención permitiendo retroceso de gas a 80 barg.',
            causeInstrumentTag: 'CK-1201A',
            causeInstrumentDetail: 'Falla de retención en Spec Break 600# → atmosférico (API 598/521)',
            consequence: 'Sobrepresión inmediata y ruptura explosiva del tanque atmosférico de metanol TK-1201, incendio de llama invisible y fatalidad (S4).',
            inherentRisk: { P: 4, A: 3, E: 3, R: 3, F: 'C' },
            safeguards: [
              { text: 'Doble válvula check en serie de diseño diverso (CK-1201A pistón + CK-1201B bola) + inspección anual', instrumentTag: 'CK-1201A/B', isIpl: true, pfd: 1e-2, iplType: 'mechanical' },
              { text: 'PSV térmica/alivio en descarga de bomba P-1201', instrumentTag: 'PSV-1201', isIpl: true, pfd: 1e-2, iplType: 'relief' }
            ],
            residualRisk: { P: 4, A: 3, E: 3, R: 3, F: 'A' },
            requireLopa: false,
            recommendations: 'Mantener estrictamente doble check diversa (API 598) y válvula manual de bloqueo cerrada cuando el skid esté fuera de servicio.'
          }
        ]
      },
      {
        id: 'bib_steam_boiler',
        code: 'BIB-13',
        source: 'ASME BPVC Sec. I · NFPA 85 · CCPS Guidelines for Hazard Evaluation',
        nodeCode: 'N-BLR',
        nodeName: 'Caldera Acuotubular de Vapor B-1301 (Domo de Vapor y Agua de Alimentación)',
        nodeLimits: 'Desde ingreso de agua de alimentación BFW (FV-1301) hasta domo de vapor B-1301 (35 barg), PSV-1301A/B (ASME Sec. I) y enclavamientos de bajo nivel LALL-1301A/B.',
        designIntent: 'Generar vapor saturado a 35 barg manteniendo nivel de agua seguro en el domo para refrigerar continuamente los tubos expuestos a la llama.',
        normalParams: 'P_vapor = 35 barg | T = 244 °C | Doble LALL independiente (1oo2 SIL 2)',
        diagramSvg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:560px;background:#0f172a;border-radius:6px;border:1px solid #334155;">
          <rect x="95" y="14" width="375" height="138" rx="8" fill="none" stroke="#eab308" stroke-width="2" stroke-dasharray="6,4"/>
          <text x="108" y="30" fill="#fde047" font-size="11" font-family="monospace" font-weight="bold">NODO N-BLR (Caldera Vapor B-1301 · ASME Sec. I)</text>
          <line x1="25" y1="80" x2="185" y2="80" stroke="#22c55e" stroke-width="3"/>
          <text x="28" y="72" fill="#86efac" font-size="9" font-family="monospace">BFW (FV-1301) →</text>
          <rect x="185" y="54" width="175" height="52" rx="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <rect x="190" y="80" width="165" height="22" rx="10" fill="#0284c7" opacity="0.4"/>
          <text x="242" y="77" fill="#f8fafc" font-size="11" font-family="monospace" font-weight="bold">Domo B-1301</text>
          <polygon points="266,54 278,54 272,40" fill="#ef4444"/>
          <text x="282" y="48" fill="#fca5a5" font-size="9" font-family="monospace">PSV-1301A/B</text>
          <line x1="360" y1="70" x2="520" y2="70" stroke="#e2e8f0" stroke-width="3"/>
          <text x="422" y="62" fill="#e2e8f0" font-size="9" font-family="monospace">Vapor 35b →</text>
          <text x="195" y="128" fill="#fca5a5" font-size="9.5" font-family="monospace">LALL-1301A/B (1oo2 SIL 2) → Corte Quemador</text>
        </svg>`,
        scenarios: [
          {
            parameter: 'Nivel',
            guideword: 'MENOS',
            deviation: 'MENOS NIVEL EN DOMO DE CALDERA (Tubos Secos / Explosión de Caldera)',
            cause: 'Falla de bombas de agua de alimentación BFW o cierre de válvula FV-1301 por falla de lazo de control de 3 elementos.',
            causeInstrumentTag: 'LT-1301, FV-1301',
            causeInstrumentDetail: 'Pérdida de inventario de agua con quemador activo a plena carga',
            consequence: 'Exposición de tubos al fuego sin enfriamiento, sobrecalentamiento y ruptura violenta de tubos/domo con explosión física de vapor (S5).',
            inherentRisk: { P: 5, A: 2, E: 5, R: 4, F: 'C' },
            safeguards: [
              { text: 'Doble enclavamiento independiente de muy bajo nivel LALL-1301A/B (1oo2 SIL 2) cortando gas combustible', instrumentTag: 'LT-1301A/B', isIpl: true, pfd: 1e-2, iplType: 'sis' },
              { text: 'Alarma de bajo nivel LAL-1301 en DCS + arranque automático de bomba BFW de respaldo', instrumentTag: 'LT-1301C', isIpl: true, pfd: 1e-1, iplType: 'alarm' }
            ],
            residualRisk: { P: 5, A: 2, E: 5, R: 4, F: 'A' },
            requireLopa: true,
            recommendations: 'Realizar purga y prueba funcional semanal de columnas de nivel LALL-1301A/B según NFPA 85 y ASME Sec. I.'
          }
        ]
      }
    ]
  };
})(window);
