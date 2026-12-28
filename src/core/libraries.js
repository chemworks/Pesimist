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

    /* 6 Canonical Bibliography HAZOP / PHA Cases (CCPS, Crawley & Tyler, Kletz, CSB, API 521/2000) */
    bibliographyCases: [
      {
        id: 'bib_hx_tube',
        code: 'BIB-01',
        source: 'CCPS Guidelines for Hazard Evaluation / API 521',
        nodeCode: 'N-HX',
        nodeName: 'Intercambiador Casco y Tubos E-201 (Gas 60 barg / Agua 6 barg)',
        designIntent: 'Enfriar gas de proceso de 120 °C a 40 °C a 60 barg (lado tubos) usando agua de enfriamiento a 6 barg (lado casco, 150#).',
        normalParams: 'P_tubos = 60 barg | P_casco = 6 barg (MAWP 12 barg) | ΔP > 2/3 regla API 521',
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
        id: 'bib_dist_reflux',
        code: 'BIB-02',
        source: 'CCPS / Kister (Distillation Operation) / API 521',
        nodeCode: 'N-COL',
        nodeName: 'Torre Estabilizadora / Destilación T-301 (Circuito de Reflujo)',
        designIntent: 'Condensar vapores de tope y retornar reflujo líquido controlado a T-301 para mantener perfil térmico y TVR/RVP de fondos.',
        normalParams: 'P_tope = 12 barg | T_tope = 55 °C | T_fondo = 165 °C | Reboiler activo',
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
        id: 'bib_tank_overfill',
        code: 'BIB-03',
        source: 'CSB (Caso Buncefield) / CCPS / API 2350',
        nodeCode: 'N-TK1',
        nodeName: 'Tanque Atmosférico de Almacenamiento TK-401 (API 650)',
        designIntent: 'Recibir nafta/condensado estabilizado desde unidad hasta nivel máximo operativo (85%) a presión atmosférica.',
        normalParams: 'P = atm | Fluido: HC Inflamable Clase I | Capacidad: 5.000 m³',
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
      },
      {
        id: 'bib_tank_vacuum',
        code: 'BIB-04',
        source: 'Trevor Kletz (HAZOP and HAZAN) / Crawley & Tyler / API 2000',
        nodeCode: 'N-TK2',
        nodeName: 'Tanque Atmosférico TK-402 (Despacho y Venteo)',
        designIntent: 'Despachar producto con bomba P-402 manteniendo presión interna atmosférica mediante válvula de presión y vacío (PVV-402).',
        normalParams: 'P_dis vacío = -2.5 mbar g | Venteo PVV-402',
        parameter: 'Presión',
        guideword: 'MENOS',
        deviation: 'MENOS PRESIÓN (Colapso por Vacío — Caso Kletz)',
        cause: 'Bombeo de vaciado rápido (o enfriamiento brusco tras vaporizado) con arrestallamas/venteo PVV-402 obstruido por hielo, corrosión o brida ciega olvidada.',
        causeInstrumentTag: 'PVV-402',
        causeInstrumentDetail: 'Obstrucción física de venteo de vacío o condensación súbita de vapor',
        consequence: 'Vacío interno supera resistencia de diseño (-2.5 mbar g), colapso estructural súbito del techo y envolvente del tanque con pérdida de contención (S4).',
        inherentRisk: { P: 3, A: 4, E: 4, R: 3, F: 'C' },
        safeguards: [
          { text: 'Válvula de alivio de vacío dedicada VRV-402 dimensionada según API 2000', instrumentTag: 'VRV-402', isIpl: true, pfd: 1e-2, iplType: 'relief' }
        ],
        residualRisk: { P: 3, A: 4, E: 4, R: 3, F: 'A' },
        requireLopa: false,
        recommendations: 'Incorporar inspección semestral de malla/arrestallamas de PVV-402 y exigir apertura de boca de hombre antes de vaporizado/enfriamiento en SOP.'
      },
      {
        id: 'bib_reactor_runaway',
        code: 'BIB-05',
        source: 'CCPS / Levenspiel / IEC 61882',
        nodeCode: 'N-RX',
        nodeName: 'Reactor Exotérmico CSTR R-501 con Chaqueta de Enfriamiento',
        designIntent: 'Mantener reacción exotérmica controlada a 65 °C removiendo calor mediante agua de enfriamiento en chaqueta.',
        normalParams: 'T_op = 65 °C | T_onset = 95 °C | P_dis = 10 barg',
        parameter: 'Temperatura',
        guideword: 'MÁS',
        deviation: 'MÁS TEMPERATURA (Runaway Térmico — Aceleración Arrhenius)',
        cause: 'Cierre de válvula de agua de enfriamiento TV-501 o pérdida de agitación seguida de acumulación de reactivo no convertido.',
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
      },
      {
        id: 'bib_comp_reverse',
        code: 'BIB-06',
        source: 'Crawley & Tyler / Kletz / API 617',
        nodeCode: 'N-CMP',
        nodeName: 'Compresor Centrífugo de Gas K-601 (Succión y Descarga)',
        designIntent: 'Comprimir gas de proceso desde 15 barg hasta 75 barg con válvula antirretorno en descarga y control antisurge.',
        normalParams: 'P_suc = 15 barg | P_desc = 75 barg | MAWP succión = 25 barg',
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
  };
})(window);
