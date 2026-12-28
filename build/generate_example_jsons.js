#!/usr/bin/env node
/**
 * Generates 1 standalone, complete .pesimist.json file for EACH of the 10
 * diagrammed HAZOP/PSM examples in datos/ejemplos/.
 */
const fs = require('fs');
const path = require('path');

global.window = global;
require('../src/core/libraries.js');
require('../src/core/riskEngine.js');
require('../src/core/schema.js');

const outDir = path.join(__dirname, '..', 'datos', 'ejemplos');
fs.mkdirSync(outDir, { recursive: true });

const { createEmptyProject, createDemoProject, validateProject, uid } = window.Pesimist.Schema;
const demo = createDemoProject();

function saveExample(filename, proj) {
  const res = validateProject(proj);
  if (!res.ok) throw new Error(`Validation failed for ${filename}: ${res.error}`);
  const snapCopy = JSON.parse(JSON.stringify(proj));
  snapCopy.snapshots = [];
  proj.snapshots = [{
    id: uid('snap'),
    name: `Caso Base — ${proj.meta.revision}`,
    notes: 'Instantánea inicial del ejemplo.',
    createdAt: new Date().toISOString(),
    data: snapCopy
  }];
  fs.writeFileSync(path.join(outDir, filename), JSON.stringify(proj, null, 2), 'utf8');
  console.log(`OK: datos/ejemplos/${filename} (${proj.modules.hazop.scenarios.length} HAZOP, ${proj.modules.lopa.studies.length} LOPA, ${proj.modules.bowtie.diagrams.length} BowTie)`);
}

// Example 1: Spec Break 900# -> 150# + V-101 (Node 1 from demo)
{
  const p = createEmptyProject();
  p.meta.name = 'Ejemplo 01 — Spec Break 900# → 150# y Separador Trifásico V-101';
  p.meta.facility = 'Planta Separación U-100';
  p.meta.unit = 'Separación Trifásica (V-101)';
  p.meta.revision = 'Rev. 0';
  p.psi.pids = [demo.psi.pids[0]];
  p.psi.equipment = demo.psi.equipment.filter((e) => ['V-101', 'PV-201', 'PSV-101'].includes(e.tag));
  p.team = demo.team;
  p.modules.hazop.nodes = [demo.modules.hazop.nodes[0]];
  p.modules.hazop.scenarios = demo.modules.hazop.scenarios.filter((s) => s.nodeId === 'node_1');
  p.modules.lopa.studies = demo.modules.lopa.studies;
  p.modules.bowtie.diagrams = demo.modules.bowtie.diagrams;
  p.modules.causeEffect = demo.modules.causeEffect;
  p.modules.sif = demo.modules.sif;
  p.actions = demo.actions.filter((a) => ['act_1', 'act_2'].includes(a.id));
  saveExample('01_Spec_Break_900_a_150_V101.pesimist.json', p);
}

// Example 2: Bombas P-101A/B + Criterio Chevron <=10% MAWP + FMEA (Node 2 from demo)
{
  const p = createEmptyProject();
  p.meta.name = 'Ejemplo 02 — Bombas Condensado P-101A/B (Criterio Chevron ≤10% MAWP y Dead-Head)';
  p.meta.facility = 'Planta Separación U-100';
  p.meta.unit = 'Bombeo de Condensado (P-101A/B → E-101)';
  p.meta.revision = 'Rev. 0';
  p.psi.pids = [demo.psi.pids[1]];
  p.psi.equipment = demo.psi.equipment.filter((e) => ['P-101A/B', 'E-101'].includes(e.tag));
  p.team = demo.team;
  p.modules.hazop.nodes = [demo.modules.hazop.nodes[1]];
  p.modules.hazop.scenarios = demo.modules.hazop.scenarios.filter((s) => s.nodeId === 'node_2');
  p.modules.fmea = demo.modules.fmea;
  p.actions = demo.actions.filter((a) => a.id === 'act_3');
  saveExample('02_Bombas_Condensado_P101_Chevron_MAWP.pesimist.json', p);
}

// Examples 3..10: Each of the 8 Canonical Bibliography Cases as a standalone project!
const fileNames = {
  bib_hx_tube:      '03_Intercambiador_Rotura_Tubo_E201_API521.pesimist.json',
  bib_dist_reflux:  '04_Torre_Estabilizadora_Reflujo_T301_Kister.pesimist.json',
  bib_tank_overfill:'05_Tanque_Atmosferico_Sobrellenado_TK401_Buncefield.pesimist.json',
  bib_tank_vacuum:  '06_Tanque_Atmosferico_Vacio_TK402_Kletz.pesimist.json',
  bib_reactor_runaway:'07_Reactor_Exotermico_Runaway_R501_CCPS.pesimist.json',
  bib_comp_reverse: '08_Compresor_Centrifugo_Flujo_Inverso_K601_API617.pesimist.json',
  bib_fired_heater: '09_Horno_Fuego_Directo_H701_API560.pesimist.json',
  bib_teg_contactor:'10_Contactora_TEG_Gas_BlowBy_C801_GPSA.pesimist.json',
  bib_flare_kod:    '11_Sistema_Antorcha_Flare_KOD_V901_API521.pesimist.json',
  bib_amine_h2s:    '12_Endulzamiento_Aminas_Contactora_H2S_C1001_GPSA.pesimist.json',
  bib_lpg_loading:  '13_Brazo_Carga_Camiones_GLP_BLEVE_API2510.pesimist.json',
  bib_chem_skid:    '14_Skid_Inyeccion_Quimica_Contaminacion_S1201_CCPS.pesimist.json',
  bib_steam_boiler: '15_Caldera_Vapor_Bajo_Nivel_B1301_ASME_I.pesimist.json'
};

(window.Pesimist.Libraries.bibliographyCases || []).forEach((c, idx) => {
  const p = createEmptyProject();
  const num = String(idx + 3).padStart(2, '0');
  p.meta.name = `Ejemplo ${num} (${c.code}) — ${c.nodeName}`;
  p.meta.facility = 'Planta de Referencia Bibliográfica';
  p.meta.unit = c.nodeCode;
  p.meta.standard = c.source;
  p.meta.revision = 'Rev. 0';
  p.psi.pids = [{ id: uid('pid'), code: `PID-${c.nodeCode}-001`, title: c.nodeName, rev: 'Rev. 0' }];
  p.psi.equipment = [{ id: uid('eq'), tag: c.nodeCode, name: c.nodeName, type: 'Equipo Principal', pDesign: c.normalParams, tDesign: '', fluid: 'Proceso' }];
  p.team = demo.team;

  const nodeId = uid('node');
  p.modules.hazop.nodes = [{
    id: nodeId,
    code: c.nodeCode,
    name: c.nodeName,
    nodeLimits: c.nodeLimits || '',
    designIntent: c.designIntent,
    normalParams: c.normalParams,
    pids: c.source,
    diagramSvg: c.diagramSvg || '',
    status: 'en_taller'
  }];

  const scList = Array.isArray(c.scenarios) ? c.scenarios : [c];
  scList.forEach((sc, si) => {
    const scId = uid('sc');
    const sgs = (sc.safeguards || []).map((g) => ({
      id: uid('sg'),
      text: g.text,
      instrumentTag: g.instrumentTag || '',
      sharedInstrument: false,
      isIpl: Boolean(g.isIpl),
      pfd: g.pfd,
      iplType: g.iplType || 'other'
    }));

    p.modules.hazop.scenarios.push({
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
      safeguards: sgs,
      residualRisk: { ...sc.residualRisk },
      requireLopa: Boolean(sc.requireLopa),
      recommendations: sc.recommendations,
      notes: `Fuente: ${c.source}`
    });

    if (sc.recommendations) {
      p.actions.push({
        id: uid('act'),
        code: `REC-${String(si + 1).padStart(3, '0')}`,
        origin: 'HAZOP',
        originId: scId,
        description: sc.recommendations,
        owner: 'Ing. Procesos / I&C',
        discipline: 'Procesos',
        priority: 'Alta',
        dueDate: '2027-03-01',
        status: 'Abierta',
        closureNotes: ''
      });
    }

    if (sc.requireLopa) {
      const maxS = Math.max(sc.inherentRisk.P || 0, sc.inherentRisk.A || 0, sc.inherentRisk.E || 0, sc.inherentRisk.R || 0) || 5;
      const sevObj = p.riskMatrix.severities.find((x) => x.level === maxS) || p.riskMatrix.severities[4];
      p.modules.lopa.studies.push({
        id: uid('lopa'),
        code: `LOPA-${String(p.modules.lopa.studies.length + 1).padStart(2, '0')}`,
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
        modifiers: [{ id: uid('mod'), label: 'Probabilidad de ignición / exposición', prob: 0.3 }],
        ipls: sgs.filter((g) => g.isIpl).map((g) => ({
          id: uid('lipl'), text: g.text, instrumentTag: g.instrumentTag, pfd: g.pfd, iplType: g.iplType, enabled: true
        })),
        notes: `Generado desde ${c.code} (${c.source}).`
      });
    }
  });

  // Auto-generate 1 BowTie for the primary scenario of each example
  const sc0 = scList[0];
  p.modules.bowtie.diagrams.push({
    id: uid('bt'),
    code: `BT-${num}`,
    hazard: `${c.nodeCode}: ${c.nodeName}`,
    topEvent: sc0.deviation,
    threats: [{
      id: uid('th'),
      text: sc0.cause,
      barriers: (sc0.safeguards || []).filter((g) => g.iplType !== 'passive' && g.iplType !== 'mitigation').map((g) => ({
        id: uid('br'), text: g.text, type: g.isIpl ? 'IPL' : 'Salvaguarda', pfd: String(g.pfd), tag: g.instrumentTag || '', status: 'Efectiva', degradation: ''
      }))
    }],
    consequences: [{
      id: uid('co'),
      text: sc0.consequence,
      severity: 5,
      barriers: (sc0.safeguards || []).filter((g) => g.iplType === 'passive' || g.iplType === 'mitigation').map((g) => ({
        id: uid('br'), text: g.text, type: 'Mitigación', pfd: String(g.pfd), tag: g.instrumentTag || '', status: 'Efectiva', degradation: ''
      }))
    }]
  });

  saveExample(fileNames[c.id] || `${num}_${c.id}.pesimist.json`, p);
});
