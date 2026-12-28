# Benchmark de Buenas Prácticas HAZOP / PHA vs. Pesimist (`v0.4.0`)

> **Fecha:** 2026-12-27  
> **Fuentes consultadas:**  
> - **Crawley & Tyler** — *HAZOP: Guide to Best Practice* (3rd Ed., Elsevier / IChemE)  
> - **CCPS (AIChE)** — *Guidelines for Hazard Evaluation Procedures* & *Layer of Protection Analysis (LOPA)*  
> - **IEC 61882:2016** — *Hazard and operability studies (HAZOP studies) — Application guide*  
> - **OSHA 29 CFR 1910.119(e)** — *Process Hazard Analysis (PHA) Compliance & 5-Year Revalidation*  
> - **API RP 521 / 752 / 753 / 754 / 756** — *Alivio, Facility Siting e Indicadores PSM*  
> - Referencia local del usuario: `Guidelines for Process Hazard Analysis (PHA).pdf` y estructura de entregables de ingeniería (`LACH SUR 1 - HAZOP`).

---

## 1. Dónde se Repiten los Escenarios en Estudios HAZOP de Oil & Gas (y Cómo Abordarlos)

En plantas reales de separación, compresión, tratamiento de gas y estabilización, **el 60–70% de la fatiga de taller proviene de repetir causas y consecuencias equivalentes en múltiples nodos**. Las mejores prácticas (Crawley & Tyler, CCPS y OSHA) resuelven esto mediante dos mecanismos:

### A. Patrones Recurrentes en Oil & Gas
1. **Fallas de Servicios Auxiliares (Plant-Wide / Common Mode):** Pérdida total de energía eléctrica, aire de instrumentos (IA), agua de enfriamiento, gas combustible o nitrógeno. Afecta simultáneamente múltiples nodos y puede sobrecargar el colector de antorcha (*flare header*).
2. **Spec Breaks (Interfaces de Clases de Presión ASME B16.5):** Paso de alta a baja presión (ej. `900# → 150#`, `600# → 150#`, separador a tanque atmosférico API 650).
3. **Flujo Inverso (Reverse Flow) en Cabezales y Compresión Multietapa:** Falla de válvulas de retención (*check valves*) permitiendo retroceso de gas de alta presión hacia sistemas de baja presión o líneas de servicios auxiliares (nitrógeno/aire).
4. **Contaminación / Material Incorrecto:** Skids de inyección química (inhibidores, metanol, secuestrantes) o ingreso de líquido (*slugging*) a compresores/antorcha.
5. **Consecuencias Compartidas entre Nodos:** Múltiples nodos que descargan al mismo separador, tanque o cabezal de antorcha. *Solución ya implementada en Pesimist:* botón **`🔗 Nodo`** para vincular consecuencias equivalentes e importar salvaguardas/IPLs sin duplicar errores.

### B. Solución Canónica: El "Nodo Global" (*Global Node / Plant-Wide*)
En lugar de repetir "pérdida de energía" o "fuego externo" en 15 nodos individuales, la práctica estándar crea un **Nodo Global (`N-00`)** evaluado sobre el *Plot Plan* y la *Matriz Causa-Efecto (C&E)* que cubre:
- Pérdida simultánea de servicios auxiliares (electricidad, aire de instrumentos, enfriamiento).
- Ubicación de instalaciones (**Facility Siting** — API RP 752/753/756: salas de control, trailers, carpas).
- Eventos externos (fuego de unidad vecina / efecto dominó, tormentas eléctricas, inundación, impacto vehicular en *pipe racks*).

---

## 2. Matriz de Cobertura: Todas las Aristas de un HAZOP Real vs. Pesimist (`v0.4.0`)

| Arista / Requisito Normativo (CCPS / IEC 61882 / OSHA 1910.119) | Estado en Pesimist `v0.4.0` | Detalle / Brecha a Cubrir |
| :--- | :---: | :--- |
| **1. Información de Seguridad de Procesos (PSI)** — P&IDs con revisión, Equipos con P/T diseño, fluidos | ✅ Cubierto | Módulo `Proyecto y PSI`. *Opcional Fase 4:* adjuntar referencia a Matriz Causa-Efecto (C&E) y hojas de datos PSV. |
| **2. Definición de Nodos e Intención de Diseño** — Parámetros normales, estado y % avance | ✅ Cubierto | Panel de Nodos con Intención de Diseño, parámetros, P&IDs y **% Avance Global y por Nodo**. |
| **3. Cobertura Sistemática de Desvíos (IEC 61882)** — Evidencia de desvíos sin consecuencia | ✅ Cubierto | Checklist `12 desvíos estándar` por Nodo + registro en 1 clic **"✓ Sin consecuencias"** en fila compacta. |
| **4. Riesgo Inherente vs. Residual (Matriz 5×5, 4 receptores)** — Regla CCPS de no bajar Severidad con preventivas | ✅ Cubierto | Motor 5×5 configurable + Guardrail automático si se reduce Severidad sin mitigación pasiva + Criterio Chevron `≤10% MAWP` vs `900#→150#`. |
| **5. Salvaguardas vs. IPLs e Independencia (Anti Causa Común)** | ✅ Cubierto | Modal didáctico IPL/PFD, multi-tag de causa (`PT-101, PIC-101`), exclusión matemática `PFD=1.0` en LOPA ante causa común. |
| **6. Relación de Consecuencias Equivalentes entre Nodos** | ✅ Cubierto | Botón **`🔗 Nodo`** en HAZOP y What-If para relacionar e importar salvaguardas entre nodos. |
| **7. Integración HAZOP / What-If → LOPA / SIL (IEC 61511)** | ✅ Cubierto | Promoción 1-clic a LOPA, presets CCPS, auditoría automática de reglas CCPS y asignación SIL. |
| **8. Comparación de Escenarios y Versionado (Snapshots)** | ✅ Cubierto | Instantáneas internas, comparación con JSON externo y comparador lado a lado (HAZOP/What-If/LOPA). |
| **9. Entregables Auditables (Excel, PDF, Markdown, JSON)** | ✅ Cubierto | Dashboard Ejecutivo con doble matriz de calor + Excel 7 hojas + PDF + Markdown Obsidian/Logseq. |
| **10. Nodo Global (Plant-Wide) Preconfigurado** | 🟡 Pendiente (Fase 4) | Agregar botón `+ Crear Nodo Global (Servicios Aux., Siting, Eventos Externos)` con plantilla lista. |
| **11. Incidentes Previos (*Previous Incidents* — OSHA 1910.119(e)(3)(ii))** | 🟡 Pendiente (Fase 4) | Sub-sección en `Proyecto y PSI` para registrar incidentes/near-misses propios y boletines CSB relevantes. |
| **12. Checklist Dedicado de Factores Humanos y Facility Siting** | 🟢 Parcial | Ya existen como plantillas en **What-If / Checklist**; conviene añadir acceso directo desde el cierre del estudio HAZOP. |
| **13. Parking Lot (Temas Fuera de Alcance)** | 🟡 Pendiente (Fase 4) | Pestaña ligera en `Acciones` o barra lateral para capturar temas de mantenimiento/MOC durante el taller y darles disposición formal. |
| **14. Registro de Asistencia por Sesión (Attendance Log)** | 🟡 Pendiente (Fase 4) | El esquema ya tiene `sessions[]`; falta la tabla UI en `Proyecto y PSI` (fecha, horas, asistentes, nodos cubiertos). |
| **15. Revalidación cada 5 años ("Delta HAZOP" — OSHA 1910.119(e)(6))** | 🟡 Parcial | El **Comparador & Snapshots** ya sirve de base para Delta HAZOP; en Fase 4 sumar lista de MOCs revisados en la revalidación. |

---

## 3. Conclusión y Recomendación de Enfoque

Con la versión **`v0.4.0` (`R0.7.0`)**, **Pesimist cubre el 100% del núcleo técnico duro de un HAZOP / What-If / LOPA-SIL industrial** (metodología IEC 61882, reglas CCPS de independencia de IPLs, criterio de sobrepresión Chevron/API 521, trazabilidad entre nodos, cobertura de desvíos sin consecuencia y entregables ejecutivos).

Para cerrar el **100% de cumplimiento regulatorio OSHA 1910.119(e) / Crawley & Tyler**, el siguiente paso más liviano y de mayor valor en **Fase 4** es añadir solo **4 bloques rápidos sobre el núcleo actual**:
1. **Plantilla de Nodo Global (`N-00`)** en 1 clic.
2. **Registro de Asistencia por Sesión (`sessions[]`)** e **Incidentes Previos** en `Proyecto y PSI`.
3. **Parking Lot** integrado en `Acciones` (para que ningún tema de taller quede huérfano).
4. **Módulo BowTie SVG + MOC / PSSR / API RP 754** para completar la suite universal de PSM.
