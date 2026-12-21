const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const G = (k, d) => Store.get(k, d);
const txt = k => String(G(k, '')).trim();
const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const myName = () => txt('perfil.nome') || 'Eu';
const nameForm = () => `<form class="card gold stack" data-name><label for="nome">Como quero ser chamada?</label><input type="text" id="nome" maxlength="14" autocomplete="off" value="${esc(G('perfil.nome', ''))}"><button class="btn primary" type="submit">Guardar</button><span class="small muted">Fica só neste aparelho.</span></form>`;
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
const list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const names = items => list(items.map(i => low(i.label)));
const clip = (s, n = 160) => s.length > n ? s.slice(0, n).trim() + '…' : s;

/* itens padrão + os acrescentados por ela */
const custom = k => G('custom.' + k, []).map(c => ({ icon: '✦', tags: [], desc: 'Um valor que você acrescentou, com o sentido que tiver para você.', ...c, own: true }));
const ITEMS = {
  int: () => [...INTERESTS, ...custom('int')], id: () => [...PARTS, ...custom('id')], val: () => [...VALUES, ...custom('val')],
  ch: () => [...SITS, ...custom('ch')], en: () => [...ENERGY, ...custom('en')], dif: () => [...DIFFS, ...custom('dif')]
};
const withStatus = (kind, ...st) => ITEMS[kind]().filter(i => st.includes(G(kind + '.' + i.id)));
const selValues = () => ITEMS.val().filter(v => G('val.' + v.id + '.sel'));
const vvItems = () => [...selValues(), ...AREAS.filter(a => G('area.' + a.id)), ...custom('area').filter(a => G('area.' + a.id))];
const timeCats = () => { const hidden = G('time.hidden', []), ren = G('time.ren', {}); return [...TIME_CATS, ...custom('time')].filter(c => !hidden.includes(c.id)).map(c => ({ ...c, label: ren[c.id] || c.label })); };
const pct = (year, id) => G(`time.${year}.${id}`, null);
const total = year => timeCats().reduce((s, c) => s + (pct(year, c.id) || 0), 0);
const answers = (prefix) => QSETS[prefix].map((q, i) => ({ q, k: `${prefix}.${i}`, a: txt(`${prefix}.${i}`), ns: !!G(`${prefix}.${i}.ns`) })).filter(x => x.a || x.ns);
const cardAnswers = () => CARDS.map(c => ({ id: c[0], title: c[1], icon: c[2], q: c[3], a: txt('pod.' + c[0]), ns: !!G(`pod.${c[0]}.ns`) })).filter(x => x.a || x.ns);

/* ---------- componentes ---------- */
const pressed = b => `aria-pressed="${b ? 'true' : 'false'}"`;
/* escolha única: tocar de novo desmarca */
const single = (key, opts) => `<div class="chips">${opts.map(([v, l]) => `<button class="chip" data-act="one" data-k="${esc(key)}" data-v="${v}" ${pressed(G(key) === v)}>${l}</button>`).join('')}</div>`;
const toggle = (key, label) => `<button class="chip" data-act="toggle" data-k="${esc(key)}" ${pressed(G(key))}>${esc(label)}</button>`;
const multi = (key, v, label) => `<button class="chip" data-act="multi" data-k="${esc(key)}" data-v="${esc(v)}" ${pressed(G(key, []).includes(v))}>${esc(label)}</button>`;
const area = (key, label, ph = 'Posso escrever aqui, do meu jeito…') => `<div><label for="f-${esc(key)}">${esc(label)}</label><textarea id="f-${esc(key)}" data-k="${esc(key)}" placeholder="${ph}">${esc(G(key, ''))}</textarea></div>`;
const adder = (kind, label) => `<form class="row" data-add="${kind}" style="flex-wrap:nowrap"><input type="text" data-k="draft.${kind}" value="${esc(G('draft.' + kind, ''))}" placeholder="${label}" aria-label="${label}" maxlength="80"><button class="btn" type="submit">Acrescentar</button></form>`;
const head = (mod, intro) => `<p class="eyebrow">${MODULES[mod][1]} Atividade</p><h2>${MODULES[mod][0]}</h2><p>${intro}</p>`;
const tabs = (base, cur, opts) => `<div class="chips" style="margin-top:14px">${opts.map(([v, l]) => `<button class="chip" data-go="${base}${v ? '/' + v : ''}" ${pressed(cur === v)}>${l}</button>`).join('')}</div>`;
const pager = (base, i, n, hasFn, endRoute, endLabel = 'Ver descobertas') => `
  <div class="dots" aria-label="Ir para outra tela">${Array.from({ length: n }, (_, j) => `<button data-go="${base}/${j}" class="${hasFn(j) ? 'has' : ''}" aria-label="Tela ${j + 1}" ${j === i ? 'aria-current="step"' : ''}></button>`).join('')}</div>
  <div class="row between"><button class="btn ghost" data-go="${base}/${Math.max(0, i - 1)}" ${i ? '' : 'disabled'}>← Anterior</button>
  <button class="btn primary" data-go="${i < n - 1 ? base + '/' + (i + 1) : endRoute}">${i < n - 1 ? 'Seguir →' : endLabel}</button></div>`;
/* uma pergunta por tela */
function questions(base, prefix, step, endRoute) {
  const qs = QSETS[prefix], i = Math.min(Math.max(+step || 0, 0), qs.length - 1), k = `${prefix}.${i}`;
  return `<section class="stack"><div class="card stack"><label class="q" for="f-${k}">${qs[i]}</label>
    <textarea id="f-${k}" data-k="${k}" placeholder="Respostas curtas, longas ou em branco: tudo bem.">${esc(G(k, ''))}</textarea>
    <div class="row between">${toggle(k + '.ns', 'Ainda não sei')}<span class="small muted">Posso pular.</span></div></div>
    ${pager(base, i, qs.length, j => txt(`${prefix}.${j}`) || G(`${prefix}.${j}.ns`), endRoute)}</section>`;
}
const answerCards = (prefix, base, cls = 'gold') => answers(prefix).map(x => `<article class="card ${cls} stack"><p class="small">${x.q}</p>${x.a ? `<p class="quote">${esc(x.a)}</p>` : '<p>Ainda não sei.</p>'}<button class="link" data-go="${base}/${x.k.split('.')[1]}">Rever ou editar</button></article>`).join('');
const early = msg => `<div class="card center"><p class="icon-big">🌌</p><p>${msg || 'Meu retrato está começando a ser construído. As descobertas aparecem aqui conforme eu respondo, no meu tempo.'}</p></div>`;
const chipsOf = (items, cls) => `<div class="chips">${items.map(i => `<span class="chip ${cls}">${esc(i.label)}</span>`).join('')}</div>`;
