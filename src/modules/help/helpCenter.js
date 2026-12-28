/* ==========================================================================
   Pesimist — CCPS / AIChE / Chevron Overpressure / Safeguards Help Center
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});
  Pesimist.Modules = Pesimist.Modules || {};

  const TOPICS = [
    {
      id: 'biblio',
      title: '📚 Casos de Bibliografía (13)',
      badge: 'Completos',
      html: '' // rendered dynamically with 1-click Import buttons
    },
    {
      id: 'overpressure',
      title: 'Criterio Sobrepresión (Chevron / Spec Break)',
      badge: 'Crítico',
      html: `
        <div class="card">
          <div class="card-header"><h3>Criterio de Severidad por Sobrepresión vs. Presión de Diseño (Referencia Chevron / API 521 / ASME VIII)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <p style="margin:0;">No toda sobrepresión implica ruptura catastrófica. En estudios PHA (metodologías corporativas como <strong>Chevron</strong>, <strong>CCPS</strong> y <strong>API 521</strong>), la severidad del escenario depende de la relación entre la <strong>Presión Máxima Alcanzable ($P_{\max}$)</strong> y la <strong>Presión de Diseño / MAWP</strong> del sistema receptor:</p>
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:175px;">Relación $P_{\\max}$ vs MAWP</th>
                  <th style="width:160px;">Ejemplo Típico</th>
                  <th>Comportamiento Mecánico Esperado</th>
                  <th style="width:165px;">Criterio de Severidad / LOPA</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="mono"><strong>≤ 110% MAWP</strong><br><span class="muted">(+10% sobre P. diseño)</span></td>
                  <td>Bomba con shut-off cercano a MAWP; acumulación normal ASME VIII (10%).</td>
                  <td>El recipiente/cañería opera dentro del margen de acumulación admisible de código. <strong>La pérdida de contención (LOPC) no es creíble</strong> salvo corrosión severa previa.</td>
                  <td><span class="risk-pill risk-low" style="cursor:default;min-width:auto;">Severidad Baja (S1–S2)</span><div class="muted" style="margin-top:4px;">Usualmente no requiere LOPA; verificar integridad.</div></td>
                </tr>
                <tr>
                  <td class="mono"><strong>110% – 133% MAWP</strong><br><span class="muted">(hasta P. prueba hidro)</span></td>
                  <td>Sobrepresión moderada por bloqueo o expansión térmica controlada.</td>
                  <td>Por debajo de la presión de prueba hidrostática (1.3× MAWP en ASME VIII / 1.5× en ASME B31.3). Posible <strong>fuga menor por juntas/bridas</strong> o sellos, ruptura catastrófica improbable.</td>
                  <td><span class="risk-pill risk-medium" style="cursor:default;min-width:auto;">Severidad Media (S2–S3)</span><div class="muted" style="margin-top:4px;">Evaluar fuga de junta y fluido tóxico/inflamable.</div></td>
                </tr>
                <tr>
                  <td class="mono"><strong>133% – 150% MAWP</strong></td>
                  <td>Falla de control en sistema de presión intermedia.</td>
                  <td>Supera prueba hidrostática; fluencia incipiente en bridas/boquillas y <strong>fuga significativa creíble</strong>.</td>
                  <td><span class="risk-pill risk-high" style="cursor:default;min-width:auto;">Severidad Alta (S3–S4)</span><div class="muted" style="margin-top:4px;">Evaluar PSV y posible LOPA.</div></td>
                </tr>
                <tr>
                  <td class="mono"><strong>&gt; 150% MAWP / Spec Break</strong><br><span class="muted">(ej. Serie 900# → 150#)</span></td>
                  <td>Gas de alta presión <strong>ASME 900# (~150 barg)</strong> ingresando a separador/cañería <strong>ASME 150# (~19 barg)</strong> o tanque API 650.</td>
                  <td>Relación $P_{\\max} / \\text{MAWP} \\gg 1.5$ (hasta 6×–8×). Supera límite de fluencia y rotura del material: <strong>ruptura catastrófica creíble (LOPC Mayor, VCE, Jet Fire)</strong>.</td>
                  <td><span class="risk-pill risk-extreme" style="cursor:default;min-width:auto;">Catastrófico (S4–S5)</span><div class="muted" style="margin-top:4px;"><strong>LOPA obligatorio</strong>. Requiere PSV dimensionada + HIPPS / SIF SIL 2–3.</div></td>
                </tr>
              </tbody>
            </table>
            <div style="background:var(--bg-surface-alt);padding:10px 14px;border-radius:var(--radius-md);border-left:4px solid var(--accent-primary);font-size:12.5px;">
              <strong>Nota práctica de taller:</strong> Al evaluar un <em>Spec Break</em> (cambio de rating de bridas ASME B16.5, ej. 900# → 150# o 600# → 150#), siempre verificar: (1) si la PSV aguas abajo tiene capacidad para la válvula reguladora 100% abierta (API 521), y (2) si existe un enclavamiento independiente (HIPPS / PAHH) con transmisor y válvula dedicados.
            </div>
          </div>
        </div>
      `
    },
    {
      id: 'checkvalves',
      title: '🔁 Retenciones (API 598 / 521)',
      badge: 'API 598',
      html: `
        <div class="card">
          <div class="card-header"><h3>Criterio de Fugas en Válvulas de Retención (Check Valves) — API 598 &amp; API RP 521</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <div style="background:var(--risk-high-bg);color:var(--risk-high-fg);padding:10px 14px;border-radius:var(--radius-md);border:1px solid var(--risk-high-solid);font-size:12.5px;">
              <strong>⚠ Criterio Clave en HAZOP / LOPA (API 598 &amp; API RP 521):</strong> Una válvula de retención (<em>check valve</em>) con asiento metálico <strong>NO es hermética ni siquiera siendo nueva de fábrica</strong>. Depende de la contrapresión para sellar y puede quedar trabada por sólidos, corrosión o golpe de ariete (<em>slam</em>). Por ello, <strong>una sola check valve no debe acreditarse como única protección</strong> ante sobrepresión severa o contaminación crítica.
            </div>

            <div>
              <strong>1. Tasas de Fuga Admisibles de Fábrica en Prueba de Asiento (API 598):</strong>
              <table class="data-table" style="margin-top:6px;">
                <thead>
                  <tr>
                    <th>Tipo de Asiento</th>
                    <th>Prueba con Líquido (Agua, 1.1× Rating)</th>
                    <th>Prueba con Gas (Aire / N₂ a ~80 psig)</th>
                    <th>Ejemplo 4" (DN 100)</th>
                    <th>Ejemplo 8" (DN 200)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Asiento Metálico</strong><br><span class="muted">(Metal-Seated Check)</span></td>
                    <td class="mono"><strong>3 × NPS</strong> cc/min<br><span class="muted">(mL/min)</span></td>
                    <td class="mono"><strong>0.042 × NPS</strong> m³/h<br><span class="muted">(1.5 × NPS SCFH)</span></td>
                    <td class="mono">12 cc/min (líq)<br>0.168 m³/h / 6 SCFH (gas)</td>
                    <td class="mono">24 cc/min (líq)<br>0.336 m³/h / 12 SCFH (gas)</td>
                  </tr>
                  <tr>
                    <td><strong>Asiento Resiliente</strong><br><span class="muted">(Soft-Seated: PTFE/Elastómero)</span></td>
                    <td class="mono"><strong>0 gotas</strong><br><span class="muted">(hermética nueva)</span></td>
                    <td class="mono"><strong>0 burbujas</strong><br><span class="muted">(bubble-tight nueva)</span></td>
                    <td class="mono">0 (en banco)</td>
                    <td class="mono">0 (en banco; vigilar degradación por T / H₂S / sólidos)</td>
                  </tr>
                </tbody>
              </table>
              <div class="muted" style="margin-top:6px;font-size:12px;">
                <strong>Atención en sistemas bloqueados:</strong> Aunque pase la prueba API 598, una fuga de gas de <code>6–12 SCFH</code> o líquido de <code>12–24 cc/min</code> acumulada durante horas puede presurizar un sistema cerrado aguas arriba o contaminar un cabezal de servicios (N₂ / aire / agua).
              </div>
            </div>

            <div>
              <strong>2. Modos de Falla Reales en Servicio (API RP 521 — Flujo Inverso):</strong>
              <ul style="margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:12.5px;">
                <li><strong>Slam / Golpe de ariete:</strong> Al detenerse una bomba o compresor, el retroceso rápido golpea el disco y daña el eje/asiento (muy frecuente en <em>swing checks</em>).</li>
                <li><strong>Baja presión diferencial:</strong> Al inicio del flujo inverso no hay suficiente ΔP para apretar el disco metálico contra el asiento.</li>
                <li><strong>Sólidos, sarro, hidratos o corrosión:</strong> Trabamiento del disco en posición parcialmente abierta (fuga total, muy por encima de API 598).</li>
              </ul>
            </div>

            <div>
              <strong>3. Recomendaciones de Mitigación para HAZOP / LOPA / Diseño:</strong>
              <table class="data-table" style="margin-top:6px;">
                <thead><tr><th style="width:210px;">Medida de Mitigación</th><th>Aplicación Recomendada</th></tr></thead>
                <tbody>
                  <tr><td><strong>1. Check Valve + SDV / XV automática</strong></td><td><strong>Estándar en compresores (API 617/618) y bombas críticas:</strong> válvula de corte rápido (&lt;2–5 s) enclavada al paro del equipo o a bajo/inverso flujo.</td></tr>
                  <tr><td><strong>2. Doble Check Valve de diseño diverso</strong></td><td>Dos retenciones en serie de distinto principio (ej. <em>Nozzle/Axial Check</em> + <em>Dual-Plate</em>) para evitar causa común, con plan de inspección periódica (Integridad Mecánica).</td></tr>
                  <tr><td><strong>3. Selección dinámica (API 594)</strong></td><td>Usar <em>Nozzle / Axial-Flow Check</em> (cierre rápido asistido por resorte) en lugar de <em>Swing Check</em> en descargas de alta energía para evitar <em>slam</em> y <em>chattering</em>.</td></tr>
                  <tr><td><strong>4. PSV en lado baja presión (API 521)</strong></td><td>Dimensionar la PSV aguas arriba / succión para falla de retención cuando la presión aguas abajo supera la MAWP (Spec Break).</td></tr>
                  <tr><td><strong>5. Aislamiento de mantenimiento</strong></td><td><strong>Nunca confiar en una check valve</strong> para mantenimiento seguro; exigir Doble Bloqueo y Purga (DBB / API 6D) o brida ciega.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 'safeguards',
      title: 'Cómo Bajan el Riesgo las Salvaguardas',
      badge: 'Punto a Punto',
      html: `
        <div class="card">
          <div class="card-header"><h3>Guía Punto a Punto: Reducción de Riesgo por Tipo de Salvaguarda (CCPS / IEC 61511)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <div style="background:var(--risk-high-bg);color:var(--risk-high-fg);padding:10px 14px;border-radius:var(--radius-md);border:1px solid var(--risk-high-solid);font-size:12.5px;">
              <strong>⚠ REGLA DE ORO (Error más común en HAZOP):</strong> Las salvaguardas <strong>preventivas</strong> (BPCS, Alarmas, Shutdown/SIF, PSV) <strong>SOLO reducen la FRECUENCIA (columnas A–E)</strong>, <strong>NUNCA reducen la SEVERIDAD (filas 1–5)</strong>. Si la PSV o el Shutdown fallan, el accidente ocurre con la misma severidad inherente. Solo barreras <em>mitigadoras pasivas</em> (dique, muro cortafuego, diluvio) pueden mitigar la magnitud de la consecuencia si está demostrado.
            </div>

            <table class="data-table">
              <thead>
                <tr>
                  <th>Tipo de Salvaguarda</th>
                  <th>¿Qué reduce?</th>
                  <th>Reducción típica (Matriz / LOPA)</th>
                  <th>Condiciones obligatorias CCPS para acreditarla</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1. Lazo BPCS independiente</strong><br><span class="muted">(Control básico de proceso)</span></td>
                  <td><strong>Frecuencia</strong></td>
                  <td class="mono">−1 columna F<br><strong>PFD = 1E-1</strong> (RRF 10)</td>
                  <td>Debe ser <strong>100% independiente</strong> de la causa iniciadora (otro transmisor y otra válvula). Máximo <strong>1 crédito BPCS</strong> por escenario.</td>
                </tr>
                <tr>
                  <td><strong>2. Alarma en Sala de Control + Operador</strong><br><span class="muted">(PAH / LAH / TAH)</span></td>
                  <td><strong>Frecuencia</strong></td>
                  <td class="mono">−1 columna F<br><strong>PFD = 1E-1</strong> (RRF 10)</td>
                  <td>(a) Transmisor independiente de la causa, (b) alarma priorizada/auditada, (c) procedimiento claro de respuesta y (d) tiempo disponible <strong>&gt; 10–15 min</strong> para actuar.</td>
                </tr>
                <tr>
                  <td><strong>3. Shutdown / SIF (SIS)</strong><br><span class="muted">(PAHH / LALL → XV)</span></td>
                  <td><strong>Frecuencia</strong></td>
                  <td class="mono">SIL 1: −1 col (1E-1)<br>SIL 2: −2 col (1E-2)<br>SIL 3: −3 col (1E-3)</td>
                  <td>Logic solver de seguridad dedicado (separado del BPCS), sensor y válvula de corte independientes, con <strong>pruebas funcionales periódicas</strong> documentadas (IEC 61511).</td>
                </tr>
                <tr>
                  <td><strong>4. Válvula de Seguridad (PSV) / Disco de Ruptura</strong></td>
                  <td><strong>Frecuencia</strong></td>
                  <td class="mono">−2 columnas F<br><strong>PFD = 1E-2</strong> (RRF 100)</td>
                  <td>Dimensionada para <strong>ese escenario específico</strong> (API 520/521), descarga a lugar seguro (antorcha), sin válvulas de bloqueo cerradas (CSO/LO) y con plan de calibración vigente.</td>
                </tr>
                <tr>
                  <td><strong>5. Dique / Contención Secundaria</strong><br><span class="muted">(Mitigación pasiva)</span></td>
                  <td><strong>Frec. de escalamiento / Severidad ambiental</strong></td>
                  <td class="mono"><strong>PFD = 1E-2</strong> (RRF 100)</td>
                  <td>Volumen ≥ 110% del tanque mayor, drenaje normalmente cerrado e integridad estructural verificada.</td>
                </tr>
                <tr>
                  <td><strong>6. Procedimiento genérico, EPP, cartel, capacitación</strong></td>
                  <td><strong>NO acredita IPL</strong></td>
                  <td class="mono">0 columnas F<br><strong>PFD = 1.0</strong></td>
                  <td>Se listan como salvaguardas administrativas de referencia, pero <strong>NO reducen frecuencia en LOPA</strong> ni sustituyen barreras de ingeniería.</td>
                </tr>
              </tbody>
            </table>

            <div style="background:var(--bg-surface-alt);padding:10px 14px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:12.5px;">
              <strong>Chequeo de Instrumento Compartido (Anti Causa Común):</strong> Antes de acreditar una Alarma o un Shutdown junto a un control BPCS, pregunta siempre: <em>"¿Están conectados al mismo transmisor (ej. PT-101), mismo PLC o misma válvula?"</em>. Si comparten hardware, <strong>una sola falla anula ambas barreras</strong> → en Pesimist ingresa el <strong>Tag del Instrumento</strong> en cada salvaguarda y el sistema te alertará automáticamente.
            </div>
          </div>
        </div>
      `
    },
    {
      id: 'hazop',
      title: 'HAZOP (IEC 61882 / CCPS)',
      badge: 'PHA',
      html: `
        <div class="card">
          <div class="card-header"><h3>Metodología HAZOP — Reglas de Oro (CCPS / IEC 61882)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <p style="margin:0;">El estudio <strong>HAZOP (Hazard and Operability Study)</strong> examina sistemáticamente cada <strong>Nodo</strong> del proceso aplicando combinaciones de <strong>Palabras Guía × Parámetros</strong> para identificar desviaciones respecto a la <em>Intención de Diseño</em>.</p>
            <div class="grid-2">
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
                <strong>1. Causa Raíz Creíble</strong>
                <p class="muted" style="margin:6px 0 0;">Falla única creíble dentro del nodo (ej. "PV-201 falla abierta por pérdida de señal"). Registrar el Tag del instrumento iniciador para detectar causa común.</p>
              </div>
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
                <strong>2. Consecuencia SIN Salvaguardas</strong>
                <p class="muted" style="margin:6px 0 0;">Peor escenario creíble asumiendo que fallan todas las salvaguardas activas. Determina el <strong>Riesgo Inherente</strong>.</p>
              </div>
            </div>
            <table class="data-table">
              <thead><tr><th>Palabra Guía</th><th>Significado Técnico</th><th>Ejemplos Típicos en Proceso</th></tr></thead>
              <tbody>
                <tr><td class="mono"><strong>NO / NINGUNO</strong></td><td>Negación completa de la intención</td><td>Sin flujo (bomba apagada, válvula bloqueada, línea tapada)</td></tr>
                <tr><td class="mono"><strong>MÁS</strong></td><td>Incremento cuantitativo</td><td>Más presión (spec break, salida bloqueada, fuego), Más temperatura, Más nivel</td></tr>
                <tr><td class="mono"><strong>MENOS</strong></td><td>Disminución cuantitativa</td><td>Menos nivel (gas blow-by), Menos flujo (cavitación), Menos presión (vacío)</td></tr>
                <tr><td class="mono"><strong>INVERSO</strong></td><td>Opuesto lógico a la intención</td><td>Flujo inverso por falla de válvula check o mayor presión aguas abajo</td></tr>
                <tr><td class="mono"><strong>ASÍ COMO / OTRO QUE</strong></td><td>Contaminación o sustitución</td><td>Ingreso de agua/H₂S/aire al hidrocarburo, falla de tubo en intercambiador</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `
    },
    {
      id: 'whatif',
      title: 'What-If / Checklist (CCPS)',
      badge: 'PHA',
      html: `
        <div class="card">
          <div class="card-header"><h3>Metodología What-If / Checklist (CCPS Guidelines for Hazard Evaluation)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <p style="margin:0;">Combina tormenta de ideas estructurada (<strong>"¿Qué pasaría si...?"</strong>) con <strong>Checklists</strong> normativos (CCPS, OSHA 1910.119, API 752/753).</p>
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;">
              <li><strong>Ideal para:</strong> Servicios auxiliares, factores humanos, modificaciones menores (MOC), arranque/parada, almacenamiento y Facility Siting.</li>
              <li><strong>Pregunta obligatoria de taller:</strong> <em>"¿Las salvaguardas mencionadas comparten transmisor, controlador o válvula con el equipo que falló?"</em></li>
            </ul>
          </div>
        </div>
      `
    },
    {
      id: 'lopa',
      title: 'LOPA / SIL (CCPS & IEC 61511)',
      badge: 'Cuantitativo',
      html: `
        <div class="card">
          <div class="card-header"><h3>Análisis de Capas de Protección (LOPA) y Asignación SIL (IEC 61511)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <div style="background:var(--bg-surface-alt);padding:12px 16px;border-radius:var(--radius-md);border-left:4px solid var(--accent-primary);">
              <div class="mono" style="font-size:14px;font-weight:700;">f_mitigada = f_iniciadora × ∏(Modificadores Condicionales) × ∏(PFD_IPL)</div>
              <div class="mono" style="font-size:13px;margin-top:4px;color:var(--text-secondary);">RRF_requerido = f_mitigada / f_objetivo &nbsp;&nbsp;|&nbsp;&nbsp; PFD_SIF_requerida = 1 / RRF_requerido</div>
            </div>
            <div class="grid-2">
              <div>
                <strong>Tabla IEC 61511 — Niveles SIL (Baja Demanda)</strong>
                <table class="data-table" style="margin-top:6px;">
                  <thead><tr><th>Nivel</th><th>PFD Promedio</th><th>RRF</th><th>Votación</th></tr></thead>
                  <tbody>
                    <tr><td><span class="risk-pill risk-medium" style="min-width:60px;cursor:default;">SIL 1</span></td><td class="mono">10⁻² a &lt; 10⁻¹</td><td class="mono">10 – 100</td><td class="mono">1oo1</td></tr>
                    <tr><td><span class="risk-pill risk-high" style="min-width:60px;cursor:default;">SIL 2</span></td><td class="mono">10⁻³ a &lt; 10⁻²</td><td class="mono">100 – 1,000</td><td class="mono">1oo2 / 2oo3</td></tr>
                    <tr><td><span class="risk-pill risk-extreme" style="min-width:60px;cursor:default;">SIL 3</span></td><td class="mono">10⁻⁴ a &lt; 10⁻³</td><td class="mono">1,000 – 10,000</td><td class="mono">2oo3 + div.</td></tr>
                  </tbody>
                </table>
              </div>
              <div>
                <strong>Frecuencias Iniciadoras CCPS</strong>
                <table class="data-table" style="margin-top:6px;">
                  <thead><tr><th>Evento Iniciador</th><th>f_i (/año)</th></tr></thead>
                  <tbody>
                    ${Pesimist.Libraries.ccpsInitiatingEvents.slice(0, 6).map((e) => `
                      <tr><td style="font-size:12px;">${e.label}</td><td class="mono"><strong>${Pesimist.RiskEngine.fmtSci(e.freq)}</strong></td></tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 'bowtie',
      title: '⧖ Manual BowTie (CCPS)',
      badge: 'Paso a Paso',
      html: `
        <div class="card">
          <div class="card-header"><h3>Manual Práctico de BowTie — Cómo Armarlo Paso a Paso (CCPS / Energy Institute)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <p style="margin:0;">Basado en el libro canónico <strong>CCPS &amp; Energy Institute — <em>Bow Ties in Risk Management: A Concept Book for Process Safety</em></strong>. Un BowTie visualiza en un solo mapa cómo se controla un riesgo mayor antes (<strong>Prevención</strong>) y después (<strong>Mitigación</strong>) de perder el control.</p>

            <div class="grid-2">
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border-left:4px solid #eab308;">
                <strong>Paso 1 · Peligro (Hazard)</strong>
                <p class="muted" style="margin:4px 0 0;">Es la <em>fuente de energía o sustancia necesaria para operar</em> que tiene potencial de daño. Debe redactarse en estado normal/controlado.<br><em>✓ Bien:</em> "Gas hidrocarburo a 110 barg en Unidad U-100".<br><em>✕ Mal:</em> "Explosión" o "Fuga de gas" (eso es Evento Tope o Consecuencia).</p>
              </div>
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border-left:4px solid #dc2626;">
                <strong>Paso 2 · Evento Tope (Top Event)</strong>
                <p class="muted" style="margin:4px 0 0;">El <strong>instante exacto en que se pierde el control del Peligro</strong> (típicamente Pérdida de Contención Primaria — LOPC). Es el nudo central.<br><em>✓ Bien:</em> "Pérdida de contención primaria en separador V-101".<br><em>✕ Mal:</em> "Válvula falla abierta" (muy temprano) o "Fatalidad" (muy tarde).</p>
              </div>
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border-left:4px solid #38bdf8;">
                <strong>Paso 3 · Amenazas (Threats — Izquierda)</strong>
                <p class="muted" style="margin:4px 0 0;">Causas iniciadoras creíbles y específicas capaces por sí solas de llevar al Evento Tope (vienen directo de tu HAZOP).<br><em>✓ Bien:</em> "PV-201 falla abierta (Spec Break 900#→150#)".<br><em>✕ Mal:</em> "Falla de alarma" (eso es falla de barrera, no amenaza).</p>
              </div>
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border-left:4px solid #ef4444;">
                <strong>Paso 4 · Consecuencias (Derecha)</strong>
                <p class="muted" style="margin:4px 0 0;">Efectos finales indeseados que ocurren si el Evento Tope escala sin mitigación.<br><em>✓ Bien:</em> "Explosión de nube de vapor (VCE) con múltiples fatalidades", "Jet Fire en sala de bombas", "Derrame mayor fuera de límites".</p>
              </div>
            </div>

            <div>
              <strong>Paso 5 · Barreras Preventivas (Izquierda) y Mitigadoras (Derecha):</strong>
              <p class="muted" style="margin:4px 0 8px;">Según CCPS, toda barrera en un BowTie debe ser <strong>Eficaz</strong> (frena el escenario por sí sola), <strong>Independiente</strong> (sin causa común) y <strong>Auditable</strong> (se puede probar/inspeccionar):</p>
              <table class="data-table">
                <thead><tr><th>Lado del BowTie</th><th>Objetivo</th><th>Ejemplos Válidos</th><th>Lo que NO es una Barrera</th></tr></thead>
                <tbody>
                  <tr><td><strong>Izquierda (Preventivas)</strong></td><td>Evitar que la Amenaza cause el Evento Tope (LOPC).</td><td>PSV dimensionada, SIF PAHH/LALL (SIS), Lazo BPCS independiente, Alarma con operador (&gt;10 min), Diseño mecánico.</td><td>EPP, carteles, "tener cuidado", capacitación genérica, procedimientos sin verificación.</td></tr>
                  <tr><td><strong>Derecha (Mitigadoras)</strong></td><td>Frenar el escalamiento tras ocurrir la LOPC o reducir daño.</td><td>Dique de contención 110%, Detección F&amp;G + ESD/Blowdown, Diluvio/rociadores, Muro cortafuego, Clasificación de áreas eléctricas.</td><td>Seguro contra incendios, investigación post-incidente.</td></tr>
                </tbody>
              </table>
            </div>

            <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:12.5px;">
              <strong>Paso 6 · Factores de Degradación (Degradation Factors):</strong> Condiciones que debilitan o anulan una barrera sin causar el accidente por sí solas (ej.: <em>válvula de bloqueo bajo PSV cerrada</em>, <em>corrosión en disco</em>, <em>mismo transmisor PT-101 compartido = Causa Común</em>, <em>SIF en bypass</em>). En el editor de Pesimist puedes anotar el Factor de Degradación en cada barrera y marcar su estado (<strong>✓ Efectiva</strong>, <strong>⚠ Degradada</strong> o <strong>⛔ Fallida / Causa Común</strong>).
            </div>
          </div>
        </div>
      `
    },
    {
      id: 'sif',
      title: '🧮 Manual SIF / SIL (IEC 61511)',
      badge: 'Desde Cero',
      html: `
        <div class="card">
          <div class="card-header"><h3>Manual Desde Cero: Qué es SIF, SIL, PFDavg, Votación (1oo2/2oo3) y SRS</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <p style="margin:0;">Cuando en <strong>LOPA</strong> descubres que las protecciones normales (control BPCS, alarmas, PSV) no alcanzan para bajar el riesgo a un nivel tolerable, necesitas un <strong>Sistema Instrumentado de Seguridad (SIS)</strong> que ejecute una <strong>SIF</strong>.</p>
            <div class="grid-2">
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border-left:4px solid var(--accent-primary);">
                <strong>¿Qué es una SIF (Función Instrumentada de Seguridad)?</strong>
                <p class="muted" style="margin:6px 0 0;">Es un <strong>lazo automático dedicado de emergencia</strong> formado siempre por 3 partes independientes del control normal:<br>
                1. <strong>Sensor</strong> (ej. transmisor de presión <code>PT-103</code>).<br>
                2. <strong>Logic Solver</strong> (PLC de seguridad certificado SIS).<br>
                3. <strong>Elemento Final</strong> (válvula de corte <code>XV-201</code> o corte de motor).</p>
              </div>
              <div style="background:var(--bg-surface-alt);padding:12px;border-radius:var(--radius-md);border-left:4px solid #f97316;">
                <strong>¿Qué es el SIL (Nivel de Integridad de Seguridad)?</strong>
                <p class="muted" style="margin:6px 0 0;">Es la <strong>nota de confiabilidad</strong> que exige LOPA para esa SIF:<br>
                • <strong>SIL 1:</strong> falla menos de 1 vez cada 10 emergencias (<code>PFD &lt; 0.1</code>).<br>
                • <strong>SIL 2:</strong> falla menos de 1 vez cada 100 emergencias (<code>PFD &lt; 0.01</code>).<br>
                • <strong>SIL 3:</strong> falla menos de 1 vez cada 1.000 emergencias (<code>PFD &lt; 0.001</code>).</p>
              </div>
            </div>
            <table class="data-table">
              <thead><tr><th style="width:170px;">Parámetro en Pantalla</th><th>Qué significa en palabras simples</th><th>Valores típicos en Oil &amp; Gas</th></tr></thead>
              <tbody>
                <tr><td><strong>Votación (<code>1oo1</code>, <code>1oo2</code>, <code>2oo3</code>)</strong></td><td>Cuántos equipos deben coincidir para disparar el paro:<br>• <code>1oo1</code>: 1 solo equipo (económico, menor seguridad).<br>• <code>1oo2</code>: 2 equipos, basta que 1 detecte peligro (muy seguro, riesgo de falso paro).<br>• <code>2oo3</code>: 3 equipos, disparan si 2 coinciden (alta seguridad + sin falsos paros).</td><td class="mono">SIL 1: 1oo1<br>SIL 2: 1oo2 / 2oo3<br>SIL 3: 2oo3 + 1oo2 válvulas</td></tr>
                <tr><td><strong>λ_DU (Fallas peligrosas no detectadas / hora)</strong></td><td>Con qué frecuencia el instrumento o válvula se queda "trabado" en falla peligrosa sin que el PLC se dé cuenta. Viene en el certificado SIL del fabricante.</td><td class="mono">Transmisor: 5E-7 /h<br>PLC SIS: 1E-7 /h<br>Válvula XV: 1.2E-6 /h</td></tr>
                <tr><td><strong>T_I (Intervalo de Prueba Funcional)</strong></td><td>Cada cuántos años haces una prueba real en campo para verificar que el sensor lee y la válvula cierra. A menor T_I, más confiable es la SIF.</td><td class="mono">1 a 2 años (8.760–17.520 h)</td></tr>
                <tr><td><strong>Factor β (Causa Común)</strong></td><td>Porcentaje de fallas que afectan a los dos equipos redundantes a la vez (ej. misma calibración errónea, corrosión, temperatura).</td><td class="mono">0.05 (5%) a 0.10 (10%)</td></tr>
                <tr><td><strong>SRS (Especificación)</strong></td><td>Documento oficial (<em>Safety Requirements Specification</em>) que le entregas a Instrumentación para comprar, programar y probar la SIF.</td><td>Botón <strong>📄 Descargar SRS</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `
    },
    {
      id: 'ce',
      title: '⊞ Manual Causa–Efecto (C&E)',
      badge: 'Desde Cero',
      html: `
        <div class="card">
          <div class="card-header"><h3>Manual Desde Cero: Cómo Leer y Armar una Matriz Causa–Efecto (C&amp;E)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <p style="margin:0;">La <strong>Matriz Causa–Efecto (C&amp;E)</strong> es el plano lógico de seguridad de la planta: le dice al PLC de seguridad (SIS/ESD) y a Operaciones exactamente <strong>qué equipos deben detenerse o cerrarse automáticamente cuando ocurre una condición peligrosa</strong>.</p>
            <div class="grid-3">
              <div style="background:var(--bg-surface-alt);padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
                <strong>Filas = CAUSAS (Iniciadores)</strong>
                <p class="muted" style="margin:4px 0 0;">Condiciones de disparo con su Tag y Setpoint: ej. <code>PAHH-103</code> (18 barg), <code>LALL-101C</code> (15%), <code>ESD-100</code> (pulsador), <code>FG-101</code> (gas ≥40% LEL).</p>
              </div>
              <div style="background:var(--bg-surface-alt);padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
                <strong>Columnas = EFECTOS (Acciones)</strong>
                <p class="muted" style="margin:4px 0 0;">Elementos finales que actúan para llevar la planta a estado seguro: cerrar <code>XV-201</code>, parar bombas <code>P-101A/B</code>, abrir blowdown <code>BDV-101</code>.</p>
              </div>
              <div style="background:var(--bg-surface-alt);padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
                <strong>Intersección = ACCIÓN</strong>
                <p class="muted" style="margin:4px 0 0;"><strong>X</strong> = Disparo inmediato.<br><strong>D</strong> = Con retardo (<em>Delay</em>, ej. 5 s).<br><strong>L</strong> = Enclavado (<em>Latch</em>: requiere reset manual del operador).</p>
              </div>
            </div>
            <div style="background:var(--bg-surface-alt);padding:10px 14px;border-radius:var(--radius-md);border-left:4px solid var(--accent-primary);font-size:12.5px;">
              <strong>Relación con HAZOP y LOPA:</strong> Cada vez que en un HAZOP o LOPA acreditas un enclavamiento automático (ej. <em>"LALL-101C cierra XV-102"</em>), debes verificar que esa <strong>X</strong> exista en la Matriz Causa–Efecto. Si no está en la C&amp;E, ¡en la planta real no va a actuar!
            </div>
          </div>
        </div>
      `
    },
    {
      id: 'fmea',
      title: '⚙ Manual FMEA / FMECA',
      badge: 'Desde Cero',
      html: `
        <div class="card">
          <div class="card-header"><h3>Manual Desde Cero: FMEA / FMECA y Cálculo de RPN (Equipos Rotativos y Packages)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <p style="margin:0;">Mientras <strong>HAZOP</strong> analiza desviaciones de flujo/presión en cañerías y recipientes, <strong>FMEA (Análisis de Modos de Falla y Efectos)</strong> desarma una máquina o equipo complejo <strong>componente por componente</strong> (ej. sello mecánico, rodamiento, acople, bomba de lubricación de un compresor o bomba API 610).</p>
            <div style="background:var(--bg-surface-alt);padding:10px 14px;border-radius:var(--radius-md);border-left:4px solid var(--accent-primary);">
              <strong class="mono">RPN (Número de Prioridad de Riesgo) = Severidad (S) × Ocurrencia (O) × Detección (D)</strong>
              <div class="muted" style="margin-top:3px;">Escala de 1 a 10 en cada factor (RPN mínimo = 1, máximo = 1.000). <strong>&lt;40 Bajo</strong> · <strong>40–79 Medio</strong> · <strong>80–149 Alto</strong> · <strong>≥150 Crítico (acción prioritaria)</strong>.</div>
            </div>
            <table class="data-table">
              <thead><tr><th style="width:90px;">Puntaje</th><th>Severidad (S) — Gravedad del efecto</th><th>Ocurrencia (O) — Frecuencia de falla</th><th>Detección (D) — Facilidad de detectar ANTES</th></tr></thead>
              <tbody>
                <tr><td class="mono"><strong>1 – 2</strong></td><td>Sin efecto o molestia mínima operativa.</td><td>Casi imposible (&lt; 1 vez en 20 años).</td><td>Detección automática inmediata en DCS (alarma + paro).</td></tr>
                <tr><td class="mono"><strong>3 – 5</strong></td><td>Parada menor de equipo / reparación local sin fuga peligrosa.</td><td>Ocasional (1 vez cada 3–10 años).</td><td>Detectable por ruta de inspección / vibraciones / manómetro.</td></tr>
                <tr><td class="mono"><strong>6 – 8</strong></td><td>Fuga de hidrocarburo / daño severo de máquina / lesión posible.</td><td>Frecuente (1 vez al año o por campaña).</td><td>Difícil de detectar; solo visible cuando la falla ya está avanzada.</td></tr>
                <tr><td class="mono"><strong>9 – 10</strong></td><td>Catastrófico (incendio, explosión, fatalidad, LOPC mayor).</td><td>Muy frecuente (varias veces al año).</td><td><strong>Sin control de detección:</strong> falla súbita sin aviso previo.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `
    },
    {
      id: 'pidmarkup',
      title: '🖍 Manual Marcador P&ID',
      badge: 'Guía Uso',
      html: `
        <div class="card">
          <div class="card-header"><h3>Manual Rápido: Cómo Marcar Nodos en tu P&amp;ID (Node Coloring)</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
            <ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;">
              <li>Selecciona el <strong>Nodo</strong> arriba y pulsa <strong>📂 Cargar P&amp;ID</strong> para subir una captura <code>PNG/JPG/SVG</code> de tu plano real (o usa el diagrama SVG precargado).</li>
              <li>Elige <strong>🖍 Resaltador Nodo</strong> y un color distinto por nodo (ej. Amarillo = N-01, Cian = N-02, Rojo = Spec Break / PSV) y pinta encima de la cañería y equipos que pertenecen a ese nodo.</li>
              <li>Cambia a <strong>📍 Colocar Pin</strong> para marcar puntos críticos con texto (ej. <em>"Spec Break 900#→150#"</em> o <em>"Causa común PT-101"</em>).</li>
              <li>Pulsa <strong>⬇ Descargar P&amp;ID Marcado (.png)</strong> para adjuntar el plano coloreado como anexo oficial del informe HAZOP.</li>
            </ol>
          </div>
        </div>
      `
    },
    {
      id: 'rbps',
      title: 'CCPS RBPS (20 Elementos) & API',
      badge: 'Estándares',
      html: `
        <div class="card">
          <div class="card-header"><h3>Marco RBPS de CCPS (AIChE) y Normativa API</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <table class="data-table">
              <thead><tr><th>Norma API / CCPS</th><th>Alcance Técnico Clave</th></tr></thead>
              <tbody>
                <tr><td class="mono"><strong>CCPS RBPS</strong></td><td>4 Pilares y 20 Elementos: Cultura, Normas, Competencia, Participación, Grupos de Interés, PSI, HIRA (HAZOP/What-If/LOPA), Procedimientos, PTW, Integridad Mecánica, Contratistas, Capacitación, MOC, PSSR, Conducta de Operaciones, Emergencias, Incidentes (RCA), Métricas, Auditorías y Revisión Gerencial.</td></tr>
                <tr><td class="mono"><strong>API RP 754</strong></td><td>Indicadores Tier 1 (LOPC mayor ≥500 kg inflamable / ≥USD 100k), Tier 2 (LOPC menor ≥50 kg), Tier 3 (demandas SIS/PSV/SOL), Tier 4 (disciplina operativa).</td></tr>
                <tr><td class="mono"><strong>API RP 752 / 753 / 756</strong></td><td>Facility Siting: edificios permanentes, trailers portátiles y carpas frente a VCE, radiación térmica y nube tóxica.</td></tr>
                <tr><td class="mono"><strong>API RP 520 / 521 / 526</strong></td><td>Sistemas de alivio (PSV), escenarios de sobrepresión y despresurización de emergencia (50% P_dis o 100 psig en 15 min).</td></tr>
                <tr><td class="mono"><strong>API RP 580 / 581 / 571</strong></td><td>Inspección Basada en Riesgo (RBI: PoF × CoF) y mecanismos de daño (HTHA, CUI, Cl-SCC, SSC/HIC, Creep).</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `
    },
    {
      id: 'compare',
      title: 'Snapshots y Comparación',
      badge: 'Guía Uso',
      html: `
        <div class="card">
          <div class="card-header"><h3>Guardar Instantáneas y Comparar Escenarios</h3></div>
          <div class="card-body">
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;">
              <li><strong>Guardar Instantánea (Snapshot):</strong> Congela el estado completo (ej. <em>"Caso Base Rev. 0"</em>) antes de añadir barreras o rediseños.</li>
              <li><strong>Comparar 2 Escenarios:</strong> Contrasta HAZOP, What-If o LOPA lado a lado, viendo Δ de riesgo y factor de reducción en frecuencia mitigada.</li>
            </ul>
          </div>
        </div>
      `
    }
  ];

  let activeTopicId = 'overpressure';

  function importBibliographyCase(caseId) {
    const c = (Pesimist.Libraries.bibliographyCases || []).find((x) => x.id === caseId);
    if (!c) return;
    let newNodeId = null;
    const scList = Array.isArray(c.scenarios) ? c.scenarios : [c];
    Pesimist.Store.mutate((s) => {
      let node = s.modules.hazop.nodes.find((n) => n.code === c.nodeCode);
      if (!node) {
        newNodeId = Pesimist.Schema.uid('node');
        node = {
          id: newNodeId,
          code: c.nodeCode,
          name: c.nodeName,
          nodeLimits: c.nodeLimits || '',
          designIntent: c.designIntent,
          normalParams: c.normalParams,
          pids: c.source,
          diagramSvg: c.diagramSvg || '',
          status: 'en_taller'
        };
        s.modules.hazop.nodes.push(node);
      } else {
        newNodeId = node.id;
        if (c.diagramSvg && !node.diagramSvg) node.diagramSvg = c.diagramSvg;
        if (c.nodeLimits && !node.nodeLimits) node.nodeLimits = c.nodeLimits;
      }
      scList.forEach((sc) => {
        s.modules.hazop.scenarios.push({
          id: Pesimist.Schema.uid('sc'),
          nodeId: node.id,
          parameter: sc.parameter,
          guideword: sc.guideword,
          deviation: sc.deviation,
          cause: sc.cause,
          causeInstrumentTag: sc.causeInstrumentTag || '',
          causeInstrumentDetail: sc.causeInstrumentDetail || '',
          consequence: sc.consequence,
          inherentRisk: { ...sc.inherentRisk },
          safeguards: (sc.safeguards || []).map((g) => ({
            id: Pesimist.Schema.uid('sg'),
            text: g.text,
            instrumentTag: g.instrumentTag || '',
            sharedInstrument: false,
            isIpl: Boolean(g.isIpl),
            pfd: g.pfd,
            iplType: g.iplType || 'other'
          })),
          residualRisk: { ...sc.residualRisk },
          requireLopa: Boolean(sc.requireLopa),
          recommendations: sc.recommendations,
          notes: `Caso importado de bibliografía: ${c.source}`
        });
      });
    });
    if (Pesimist.Modules.Hazop && Pesimist.Modules.Hazop.focusNode && newNodeId) {
      Pesimist.Modules.Hazop.focusNode(newNodeId);
    }
    Pesimist.UI.closeModal();
    Pesimist.UI.toast(`Nodo ${c.nodeCode} (${scList.length} desvío${scList.length > 1 ? 's' : ''} + P&ID) importado a HAZOP.`);
    Pesimist.App.navigate('hazop');
  }

  function renderBiblioHtml() {
    const cases = Pesimist.Libraries.bibliographyCases || [];
    const { esc } = Pesimist.UI;
    return `
      <div class="card">
        <div class="card-header" style="flex-wrap:wrap;gap:8px;">
          <h3>Casos Completos de Bibliografía HAZOP (Nodos + Diagramas P&amp;ID + Múltiples Desviaciones)</h3>
          <div class="row">
            <span class="badge mono">${cases.length} nodos canónicos</span>
            <button type="button" class="btn btn-sm btn-primary" id="btn-load-all-bib">📦 Cargar TODOS como Estudio Completo (15 Nodos + LOPA + BowTie)</button>
          </div>
        </div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
          <p class="muted" style="margin:0;">Cada ejemplo incluye la <strong>referencia exacta del libro/norma</strong>, los <strong>límites físicos del Nodo</strong> marcados en su <strong>diagrama P&amp;ID vectorial</strong>, la intención de diseño y sus desviaciones completas. Pulsa <strong>📥 Importar Nodo + P&amp;ID</strong> para cargarlo en tu estudio.</p>
          ${cases.map((c) => {
            const scList = Array.isArray(c.scenarios) ? c.scenarios : [c];
            return `
              <div class="card" style="margin:0;">
                <div class="card-header" style="padding:10px 14px;">
                  <div class="row" style="flex-wrap:wrap;">
                    <span class="badge mono" style="color:var(--accent-primary);">${esc(c.code)} · ${esc(c.nodeCode)}</span>
                    <strong>${esc(c.nodeName)}</strong>
                  </div>
                  <button type="button" class="btn btn-sm btn-primary" data-import-bib="${c.id}">📥 Importar Nodo + P&amp;ID (${scList.length})</button>
                </div>
                <div class="card-body" style="padding:12px 14px;font-size:12.5px;display:flex;flex-direction:column;gap:10px;">
                  <div class="grid-2" style="align-items:center;">
                    <div style="display:flex;flex-direction:column;gap:5px;">
                      <div><strong>Referencia bibliográfica:</strong> <span class="badge">${esc(c.source)}</span></div>
                      <div><strong>Límites del Nodo:</strong> ${esc(c.nodeLimits || '—')}</div>
                      <div><strong>Intención de Diseño:</strong> ${esc(c.designIntent)}</div>
                      <div class="mono muted">${esc(c.normalParams)}</div>
                    </div>
                    <div style="text-align:center;">
                      ${c.diagramSvg || ''}
                    </div>
                  </div>
                  <table class="data-table" style="font-size:12px;">
                    <thead><tr><th style="width:160px;">Desviación</th><th>Causa (Tag)</th><th>Consecuencia (sin salvaguardas)</th><th>Salvaguardas / IPL</th></tr></thead>
                    <tbody>
                      ${scList.map((sc) => `
                        <tr>
                          <td><strong>${esc(sc.deviation)}</strong></td>
                          <td>${esc(sc.cause)} ${sc.causeInstrumentTag ? `<span class="badge mono">${esc(sc.causeInstrumentTag)}</span>` : ''}</td>
                          <td>${esc(sc.consequence)}</td>
                          <td>${(sc.safeguards || []).map((g) => `<div style="margin-bottom:2px;">${g.isIpl ? '<strong>[IPL]</strong> ' : ''}${esc(g.instrumentTag)}: ${esc(g.text)}</div>`).join('')}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderTabsAndContent(targetEl, topicId) {
    activeTopicId = topicId || activeTopicId;
    const topic = TOPICS.find((t) => t.id === activeTopicId) || TOPICS[0];

    targetEl.innerHTML = `
      <div class="row" style="flex-wrap:wrap;margin-bottom:16px;gap:6px;">
        ${TOPICS.map((t) => `
          <button type="button" class="btn btn-sm ${t.id === topic.id ? 'btn-primary' : ''}" data-help-tab="${t.id}">
            ${t.title} <span class="badge" style="margin-left:4px;font-size:10px;">${t.badge}</span>
          </button>
        `).join('')}
      </div>
      <div>${topic.id === 'biblio' ? renderBiblioHtml() : topic.html}</div>
    `;

    targetEl.querySelectorAll('[data-help-tab]').forEach((btn) => {
      btn.addEventListener('click', () => renderTabsAndContent(targetEl, btn.dataset.helpTab));
    });
    targetEl.querySelectorAll('[data-import-bib]').forEach((btn) => {
      btn.addEventListener('click', () => importBibliographyCase(btn.dataset.importBib));
    });
    const loadAllBtn = targetEl.querySelector('#btn-load-all-bib');
    if (loadAllBtn) {
      loadAllBtn.addEventListener('click', () => {
        if (confirm('¿Cargar el Estudio Maestro Completo con los 10 Nodos + Diagramas P&ID + LOPA + BowTie + C&E + SIF? (Exporta tu JSON antes si tienes trabajo propio)')) {
          Pesimist.Store.replaceProject(Pesimist.Schema.createFullBibliographyProject(), 'full_bib');
          Pesimist.UI.closeModal();
          Pesimist.UI.toast('Estudio Maestro Completo (10 Nodos con Diagramas P&ID) cargado.');
          Pesimist.App.navigate('hazop');
        }
      });
    }
  }

  function render(container) {
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Centro de Ayuda y Bibliografía CCPS / AIChE</h1>
          <p>Referencia técnica integrada: criterio de sobrepresión Chevron/API 521, reducción por salvaguardas, independencia de instrumentos, LOPA/SIL y RBPS.</p>
        </div>
      </div>
      <div id="help-center-root"></div>
    `;
    renderTabsAndContent(container.querySelector('#help-center-root'), activeTopicId);
  }

  function openContextualHelp(topicId = 'overpressure') {
    activeTopicId = topicId;
    Pesimist.UI.openModal({
      title: 'Guía Técnica CCPS / AIChE — Pesimist',
      large: true,
      bodyHtml: `<div id="help-modal-root"></div>`,
      footerHtml: `<button type="button" class="btn btn-primary" id="help-modal-ok">Entendido</button>`,
      onMount(backdrop, close) {
        renderTabsAndContent(backdrop.querySelector('#help-modal-root'), topicId);
        backdrop.querySelector('#help-modal-ok').addEventListener('click', close);
      }
    });
  }

  Pesimist.Modules.Help = { render, openContextualHelp };
})(window);
