/* ==========================================================================
   Pesimist — Reactive Store, Undo/Redo, Snapshots & IndexedDB + LocalStorage
   ========================================================================== */
(function (global) {
  'use strict';
  const Pesimist = (global.Pesimist = global.Pesimist || {});

  const STORAGE_KEY = 'pesimist_project_v1';
  const LEGACY_KEYS = ['pesimistgo_project_v1', 'psmgo_project_v1'];
  const THEME_KEY = 'pesimist_theme_v1';
  const CUSTOM_CSS_KEY = 'pesimist_custom_css_v1';
  const VALID_THEMES = ['light', 'dark', 'slate', 'contrast', 'warm'];
  const IDB_NAME = 'PesimistDB';
  const IDB_STORE = 'projects';
  const MAX_HISTORY = 40;

  let state = null;
  let undoStack = [];
  let redoStack = [];
  let lastSaveStatus = { ok: true, engine: 'localStorage', error: '' };
  const listeners = new Set();

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (!global.indexedDB) return reject(new Error('IndexedDB no disponible'));
      const req = global.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function saveToIdb(projectObj) {
    return openIdb().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(projectObj, 'current');
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    }));
  }

  function loadFromIdb() {
    return openIdb().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get('current');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    }));
  }

  function loadInitialState() {
    try {
      let raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const k of LEGACY_KEYS) {
          raw = global.localStorage.getItem(k);
          if (raw) break;
        }
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        const res = Pesimist.Schema.validateProject(parsed);
        if (res.ok) return res.data;
      }
    } catch (err) {
      console.warn('[Pesimist] No se pudo leer localStorage:', err);
    }
    return Pesimist.Schema.createDemoProject();
  }

  function persist() {
    state.meta.updatedAt = new Date().toISOString();
    let lsOk = false;
    let lsErr = '';
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      lsOk = true;
    } catch (err) {
      lsErr = err && err.name === 'QuotaExceededError'
        ? 'Límite de localStorage excedido (respaldando en IndexedDB — exporta tu JSON).'
        : String(err && err.message || err);
      console.error('[Pesimist] Error en localStorage:', err);
    }

    lastSaveStatus = { ok: lsOk, engine: lsOk ? 'localStorage+IDB' : 'IndexedDB', error: lsErr };

    // Always mirror asynchronously to IndexedDB (handles large projects/snapshots >5MB)
    saveToIdb(state).then(() => {
      if (!lsOk) {
        lastSaveStatus = { ok: true, engine: 'IndexedDB', error: 'Proyecto grande guardado en IndexedDB (exporta JSON como respaldo).' };
        notify('save_status');
      }
    }).catch((idbErr) => {
      if (!lsOk) {
        lastSaveStatus = { ok: false, engine: 'error', error: `ERROR AL GUARDAR: ${lsErr || idbErr.message}. Exporta JSON de inmediato.` };
        notify('save_status');
      }
    });

    return lsOk;
  }

  function notify(reason) {
    listeners.forEach((fn) => {
      try { fn(state, reason); } catch (e) { console.error(e); }
    });
  }

  const Store = {
    init() {
      state = loadInitialState();
      const savedTheme = global.localStorage.getItem(THEME_KEY) || 'light';
      this.setTheme(savedTheme, false);
      const savedCss = global.localStorage.getItem(CUSTOM_CSS_KEY) || '';
      if (savedCss) this.setCustomCss(savedCss, false);

      // Hydrate from IndexedDB BEFORE persisting so a newer IDB project (>5MB) is never overwritten!
      loadFromIdb().then((idbProj) => {
        if (idbProj && idbProj.meta && idbProj.meta.updatedAt) {
          const idbTime = Date.parse(idbProj.meta.updatedAt) || 0;
          const lsTime = Date.parse(state.meta.updatedAt) || 0;
          if (idbTime > lsTime) {
            const res = Pesimist.Schema.validateProject(idbProj);
            if (res.ok) {
              state = res.data;
              notify('idb_hydrate');
            }
          }
        }
      }).catch(() => {}).finally(() => {
        persist();
      });

      return state;
    },

    getState() { return state; },
    getSaveStatus() { return lastSaveStatus; },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    mutate(mutatorFn, options = {}) {
      const { recordHistory = true, reason = 'update' } = options;
      if (recordHistory) {
        undoStack.push(JSON.stringify(state));
        if (undoStack.length > MAX_HISTORY) undoStack.shift();
        redoStack = [];
      }
      mutatorFn(state);
      persist();
      notify(reason);
    },

    replaceProject(newProject, reason = 'load') {
      undoStack = [];
      redoStack = [];
      state = newProject;
      persist();
      notify(reason);
    },

    saveSnapshot(name, notes = '') {
      const clone = JSON.parse(JSON.stringify(state));
      clone.snapshots = [];
      const snap = {
        id: Pesimist.Schema.uid('snap'),
        name: name || `Instantánea ${(state.snapshots || []).length + 1}`,
        notes: notes || '',
        createdAt: new Date().toISOString(),
        data: clone
      };
      this.mutate((s) => {
        if (!Array.isArray(s.snapshots)) s.snapshots = [];
        s.snapshots.unshift(snap);
      }, { reason: 'snapshot' });
      return snap;
    },

    restoreSnapshot(snapId) {
      const snap = (state.snapshots || []).find((x) => x.id === snapId);
      if (!snap || !snap.data) return false;
      const existingSnaps = state.snapshots;
      const restored = JSON.parse(JSON.stringify(snap.data));
      restored.snapshots = existingSnaps;
      this.mutate((s) => {
        Object.keys(s).forEach((k) => delete s[k]);
        Object.assign(s, restored);
      }, { reason: 'restore_snapshot' });
      return true;
    },

    canUndo() { return undoStack.length > 0; },
    canRedo() { return redoStack.length > 0; },

    undo() {
      if (!undoStack.length) return false;
      redoStack.push(JSON.stringify(state));
      state = JSON.parse(undoStack.pop());
      persist();
      notify('undo');
      return true;
    },

    redo() {
      if (!redoStack.length) return false;
      undoStack.push(JSON.stringify(state));
      state = JSON.parse(redoStack.pop());
      persist();
      notify('redo');
      return true;
    },

    getTheme() { return document.documentElement.getAttribute('data-theme') || 'light'; },

    setTheme(theme, save = true) {
      const t = VALID_THEMES.includes(theme) ? theme : 'light';
      document.documentElement.setAttribute('data-theme', t);
      if (save) {
        try { global.localStorage.setItem(THEME_KEY, t); } catch (_) {}
      }
    },

    toggleTheme() {
      const idx = VALID_THEMES.indexOf(this.getTheme());
      const next = VALID_THEMES[(idx + 1) % VALID_THEMES.length];
      this.setTheme(next, true);
      return next;
    },

    getCustomCss() {
      try { return global.localStorage.getItem(CUSTOM_CSS_KEY) || ''; } catch (_) { return ''; }
    },

    setCustomCss(cssText, save = true) {
      let tag = document.getElementById('pesimist-custom-css');
      if (!tag) {
        tag = document.createElement('style');
        tag.id = 'pesimist-custom-css';
        document.head.appendChild(tag);
      }
      tag.textContent = cssText || '';
      if (save) {
        try { global.localStorage.setItem(CUSTOM_CSS_KEY, cssText || ''); } catch (_) {}
      }
    }
  };

  Pesimist.Store = Store;
})(window);
