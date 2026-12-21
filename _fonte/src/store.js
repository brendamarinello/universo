/* Armazenamento local: IndexedDB (principal) + espelho em localStorage + cópias de recuperação.
   Cada resposta é uma chave independente {v: valor, t: momento}. Editar um campo nunca reescreve os outros. */
const SCHEMA = 1;
const DB_NAME = 'minha-vida-tambem';          // NÃO renomear em atualizações
const LS_KEY = 'minha-vida-tambem:espelho';   // NÃO renomear em atualizações
const MIGRATIONS = { /* 1: s => ({...s, schema: 2}) */ };

const Store = (() => {
  let state = { schema: SCHEMA, epoch: 0, d: {} };
  let db = null, timer = null, locked = false, seq = 0, onStatus = () => {}, onExternal = () => {};

  const valid = s => !!s && typeof s === 'object' && Number.isInteger(s.schema) && !!s.d && typeof s.d === 'object' && !Array.isArray(s.d)
    && Object.values(s.d).every(e => e && typeof e === 'object' && typeof e.t === 'number' && 'v' in e);
  const migrate = s => { while (s.schema < SCHEMA && MIGRATIONS[s.schema]) s = MIGRATIONS[s.schema](s); return s; };
  /* Junta duas versões: época mais nova (restauração/exclusão) vence inteira; senão, chave a chave, a mais recente. */
  const merge = (a, b) => {
    if (!a) return b; if (!b) return a;
    if ((a.epoch || 0) !== (b.epoch || 0)) return (a.epoch || 0) > (b.epoch || 0) ? a : b;
    const d = { ...a.d };
    for (const k in b.d) if (!d[k] || b.d[k].t > d[k].t) d[k] = b.d[k];
    return { schema: Math.max(a.schema, b.schema), epoch: a.epoch || 0, d };
  };

  const open = () => new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('sem IndexedDB'));
    const to = setTimeout(() => rej(new Error('tempo esgotado')), 4000);
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => { clearTimeout(to); r.result.onversionchange = () => r.result.close(); r.result.onclose = () => { db = null; }; res(r.result); };
    r.onerror = () => { clearTimeout(to); rej(r.error); };
  });
  const tx = (mode, fn) => new Promise((res, rej) => {
    const t = db.transaction('kv', mode); let out;
    t.oncomplete = () => res(out); t.onerror = t.onabort = () => rej(t.error);
    fn(t.objectStore('kv'), v => { out = v; });
  });
  const idbGet = k => tx('readonly', (s, done) => { const r = s.get(k); r.onsuccess = () => done(r.result); });
  const idbPut = (k, v) => tx('readwrite', s => s.put(v, k));

  const readMirror = () => { try { const s = JSON.parse(localStorage.getItem(LS_KEY)); return valid(s) ? s : null; } catch (e) { return null; } };
  const writeMirror = () => {
    try { const merged = merge(readMirror(), state); const txt = JSON.stringify(merged);
      localStorage.setItem(LS_KEY, txt); return localStorage.getItem(LS_KEY) === txt; } catch (e) { return false; }
  };

  async function persist() {
    clearTimeout(timer); timer = null;
    if (locked) return false;
    const mine = ++seq;
    let okIdb = false;
    try {
      if (!db) db = await open();
      await tx('readwrite', s => {             // leitura + junção + escrita na mesma transação
        const r = s.get('state');
        r.onsuccess = () => { if (valid(r.result)) state = merge(r.result, state); s.put(state, 'state'); };
      });
      okIdb = true;
    } catch (e) { db = null; }
    const okLs = writeMirror();
    if (mine === seq && !timer) onStatus(okIdb || okLs ? 'ok' : 'fail');
    return okIdb || okLs;
  }

  async function load() {
    let main = null, problem = false;
    try {
      db = await open();
      main = await idbGet('state');
      if (main !== undefined && !valid(main)) { problem = true; await idbPut('corrompido', main); main = null; }
    } catch (e) { db = null; problem = true; }
    const mirror = readMirror();
    let found = merge(main || null, mirror);
    let recovered = false;
    if (!found && db && problem) {
      for (const c of await copies()) { found = c.state; recovered = true; break; }
    }
    if (found) {
      if (found.schema > SCHEMA) { locked = true; state = found; return { locked, available: true }; }
      state = migrate(found);
    }
    const available = !!db || writeMirror();
    if (found && db) {
      try { if (found.schema !== SCHEMA) await idbPut('antes-da-migracao', found); await snapshot('auto'); await persist(); } catch (e) {}
    }
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
    return { available, recovered, locked };
  }

  /* Cópias de recuperação: até 5 automáticas (uma por dia de uso) e 1 antes de cada restauração. */
  async function snapshot(kind) {
    if (!db || !Object.keys(state.d).length) return;
    const list = (await idbGet('copias')) || [];
    const day = new Date().toISOString().slice(0, 10);
    const item = { kind, day, at: Date.now(), state: JSON.parse(JSON.stringify(state)) };
    const autos = list.filter(c => c.kind === 'auto' && !(kind === 'auto' && c.day === day));
    const pre = list.filter(c => c.kind === 'pre');
    if (kind === 'auto') autos.push(item); else pre.splice(0, pre.length, item);
    await idbPut('copias', [...autos.slice(-5), ...pre]);
  }
  async function copies() {
    try { return ((await idbGet('copias')) || []).filter(c => valid(c.state)).sort((a, b) => b.at - a.at); } catch (e) { return []; }
  }

  const sync = async () => {
    let other = readMirror();
    try { if (db) { const m = await idbGet('state'); if (valid(m)) other = merge(other, m); } } catch (e) {}
    if (!other) return;
    const before = JSON.stringify(state);
    state = merge(state, other);
    if (JSON.stringify(state) !== before) onExternal();
  };
  window.addEventListener('storage', e => { if (e.key === LS_KEY && e.newValue) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  const flush = () => { if (!locked) { writeMirror(); if (timer) persist(); } };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else sync(); });

  return {
    load, valid, copies, flush, persist,
    get: (k, def) => { const e = state.d[k]; return e && e.v !== null ? e.v : def; },
    set(k, v, quiet) {
      if (locked) return;
      const prev = state.d[k];
      state.d[k] = { v, t: Math.max(Date.now(), prev ? prev.t + 1 : 0) };
      if (!quiet) onStatus('saving');
      writeMirror();                       // síncrono: preserva texto digitado pela metade
      clearTimeout(timer); timer = setTimeout(persist, 250);
    },
    all: () => Object.fromEntries(Object.entries(state.d).filter(([, e]) => e.v !== null).map(([k, e]) => [k, e.v])),
    export: () => ({ app: 'minha-vida-tambem', schema: SCHEMA, exportedAt: new Date().toISOString(), state: JSON.parse(JSON.stringify(state)) }),
    /* Valida um backup sem alterar nada. */
    check(obj) {
      if (!obj || obj.app !== 'minha-vida-tambem' || !valid(obj.state)) return 'Este arquivo não é um backup válido deste aplicativo.';
      if (obj.state.schema > SCHEMA) return 'Este backup foi feito em uma versão mais nova do aplicativo.';
      return null;
    },
    async replace(next) {
      try { await snapshot('pre'); } catch (e) {}
      state = { ...migrate(JSON.parse(JSON.stringify(next))), epoch: Date.now() };
      return persist();
    },
    async wipe() {
      clearTimeout(timer); timer = null;
      state = { schema: SCHEMA, epoch: Date.now(), d: {} };
      let ok = true;
      try { if (!db) db = await open(); await tx('readwrite', s => { s.clear(); s.put(state, 'state'); }); } catch (e) { ok = false; }
      return writeMirror() && ok;
    },
    listen(a, b) { onStatus = a; onExternal = b; }
  };
})();
