/* ==========================================================================
   Pesimist — JSON Export / Import (.pesimist.json) & Matrix Templates
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  function sanitizeFilename(name) {
    return (name || 'proyecto_pesimist')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'proyecto_pesimist';
  }

  function downloadBlob(content, filename, mime = 'application/json') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  Pesimist.ExportJson = {
    exportProject(project) {
      const dateStr = new Date().toISOString().slice(0, 10);
      const fname = `${sanitizeFilename(project.meta.name)}_${dateStr}.pesimist.json`;
      downloadBlob(JSON.stringify(project, null, 2), fname, 'application/json');
      return fname;
    },

    exportRiskMatrix(matrix) {
      const fname = `${sanitizeFilename(matrix.name || 'matriz_riesgo')}.matrix.json`;
      downloadBlob(JSON.stringify(matrix, null, 2), fname, 'application/json');
      return fname;
    },

    readJsonFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            resolve(JSON.parse(String(reader.result || '')));
          } catch (e) {
            reject(new Error('El archivo no es un JSON válido.'));
          }
        };
        reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
        reader.readAsText(file);
      });
    }
  };
})(window);
