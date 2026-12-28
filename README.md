<p align="center">
  <img src="src/assets/pesimist-logo.svg" width="96" height="96" alt="Pesimist Logo" />
</p>

# Pesimist — Process Safety Suite / Suite Universal de Seguridad de Procesos (PSM)

**Author / Autor:** `chemworks` — Contact / Contacto: [GitHub Issues](https://github.com/chemworks/Pesimist/issues)  
**Version / Versión:** `v1.2.4` (`R1.2.4`) — **Bilingual ES / EN**  
**Live App (GitHub Pages):** `https://chemworks.github.io/Pesimist/` *(100% client-side, zero plant data leaves your browser)*  
**Tagline:** *"If it can fail, we'll find it first."* / *"Si puede fallar, lo encontraremos antes."*  
**Standards / Estándares:** CCPS RBPS / LOPA (AIChE), IEC 61882 (HAZOP), IEC 61511 (SIL), OSHA 29 CFR 1910.119(e), API RP 520/521/598/752/753/754/2000/2350.

## Uso Rápido (Online o 100% Offline / Portable)
1. **Online (sin instalar nada):** abrir `https://chemworks.github.io/Pesimist/` (todos los estudios se guardan localmente en tu navegador / `.pesimist.json`).
2. **Offline / Portable:** abrir [dist/Pesimist_Portable.html](dist/Pesimist_Portable.html) con doble clic en cualquier navegador moderno (sin servidor, sin internet, sin dependencias externas).
3. **Desarrollo modular:** editar los archivos en `src/` y recompilar el portable ejecutando:
   ```bash
   python3 build/build_portable.py
   ```

## Módulos Incluidos
- **Proyecto y PSI:** Datos de planta, P&IDs, Equipos (P/T diseño), Equipo de estudio, **Registro de Asistencia por Sesión** e **Incidentes Previos** (OSHA 1910.119).
- **Matriz de Riesgo 5×5 Configurable:** 4 receptores (Personas, Ambiente, Activos, Reputación), frecuencias objetivo LOPA y plantillas exportables.
- **HAZOP (IEC 61882):** Nodos con % de avance global/individual, **Nodo Global `N-00`**, Checklist de 12 desvíos estándar + filas *"Sin consecuencias"*, redimensionado y filtro de columnas, multi-tag de instrumento iniciador, guardrails en vivo y vinculador de consecuencias entre nodos (`🔗 Nodo`).
- **What-If / Checklist:** Secciones + plantillas CCPS/OSHA/API con guardrails y promoción directa a LOPA.
- **LOPA / SIL (IEC 61511):** Presets CCPS, modificadores condicionales, **exclusión matemática automática (`PFD = 1.0`) de IPLs con Causa Común** y clonado de alternativas.
- **Acciones y Parking Lot:** Sincronización desde HAZOP/What-If y disposición formal de temas fuera de alcance.
- **Comparador, Snapshots y Revalidación 5 Años (Delta HAZOP):** Instantáneas nombradas, comparación lado a lado de escenarios, comparación contra JSON externo y registro de MOCs.
- **Dashboard Ejecutivo y Reportes:** Doble matriz de calor 5×5 (Inherente vs Residual) + exportación a **Excel (8 hojas `.xls`)**, **PDF imprimible** y **Markdown (Obsidian/Logseq)**.
- **Centro de Ayuda CCPS / AIChE (`F1`):** Criterio Chevron `≤10% MAWP` vs `Spec Break 900#→150#`, guía interactiva de IPL/PFD y **6 Casos Canónicos de Bibliografía** importables en 1 clic.
