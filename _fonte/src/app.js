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

/* ---------- ícones e categorias ---------- */
const SVG = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  quem: SVG('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  gosto: SVG('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  valorizo: SVG('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  escolhas: SVG('<path d="M12 21V11"/><path d="M12 11l-6-6M12 11l6-6"/><path d="M6 9V5h4M18 9V5h-4"/>'),
  hoje: SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  possib: SVG('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
  chev: SVG('<path d="M9 6l6 6-6 6"/>'),
  seed: SVG('<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7zM12 13c0-3-2-5-6-5 0 3 2 5 6 5z"/>')
};
const CATS6 = [
  ['quem', 'Quem sou eu', 'Identidade, história pessoal e diferentes partes de mim.', ['partes', 'historia', 'vinculos'], 'blue'],
  ['gosto', 'O que gosto', 'Interesses, preferências e curiosidades.', ['interesses'], 'gold'],
  ['valorizo', 'O que valorizo', 'Valores pessoais, importância e presença atual.', ['valores', 'vivo'], 'teal'],
  ['escolhas', 'Minhas escolhas', 'Autonomia, obrigações, limites, motivações e legitimidade dos desejos.', ['escolhas', 'permito'], 'coral'],
  ['hoje', 'Minha vida hoje', 'Distribuição do tempo, energia, obstáculos e recursos.', ['tempo', 'energia', 'dificil'], 'blue'],
  ['possib', 'Minhas possibilidades', 'Desejos, situações imaginárias e possibilidades para 2027.', ['pudesse', 'futuro'], 'gold']];
const catOf = mod => CATS6.find(c => c[3].includes(mod)) || CATS6[0];
const firstName = () => txt('perfil.nome');

/* ---------- componentes ---------- */
const pressed = b => `aria-pressed="${b ? 'true' : 'false'}"`;
/* escolha única: tocar de novo desmarca */
const single = (key, opts) => `<p class="hint">Escolha uma opção</p><div class="opts">${opts.map(([v, l]) => `<button class="chip" data-act="one" data-k="${esc(key)}" data-v="${v}" ${pressed(G(key) === v)}>${l}</button>`).join('')}</div>`;
const toggle = (key, label, cls = 'many') => `<button class="chip ${cls}" data-act="toggle" data-k="${esc(key)}" ${pressed(G(key))}>${esc(label)}</button>`;
const multi = (key, v, label) => `<button class="chip many" data-act="multi" data-k="${esc(key)}" data-v="${esc(v)}" ${pressed(G(key, []).includes(v))}>${esc(label)}</button>`;
const area = (key, label, ph = 'Posso escrever aqui, do meu jeito…') => `<div><label for="f-${esc(key)}">${esc(label)}</label><textarea id="f-${esc(key)}" data-k="${esc(key)}" placeholder="${ph}">${esc(G(key, ''))}</textarea></div>`;
const adder = (kind, label) => `<form class="row" data-add="${kind}" style="flex-wrap:nowrap"><input type="text" data-k="draft.${kind}" value="${esc(G('draft.' + kind, ''))}" placeholder="${label}" aria-label="${label}" maxlength="80"><button class="btn" type="submit">Acrescentar</button></form>`;
const head = (mod, intro) => `<div class="act-head"><p class="eyebrow">${catOf(mod)[1]}</p><h2>${MODULES[mod][0]}</h2><p>${intro}</p></div>`;
const tabs = (base, cur, opts) => `<div class="seg" role="group" aria-label="Partes desta atividade">${opts.map(([v, l]) => `<button data-go="${base}${v ? '/' + v : ''}" ${pressed(cur === v)}>${l}</button>`).join('')}</div>`;
const pager = (base, i, n, hasFn, endRoute, endLabel = 'Ver descobertas') => {
  const next = i < n - 1 ? base + '/' + (i + 1) : endRoute;
  return `<div class="progress" aria-label="Tela ${i + 1} de ${n}"><div class="pbar"><i style="width:${(i + 1) / n * 100}%"></i></div><span>${i + 1} de ${n}</span></div>
  <div class="actions"><button class="btn primary big" data-go="${next}">${i < n - 1 ? 'Continuar' : endLabel}</button>
  <div class="row between"><button class="link" data-go="${base}/${Math.max(0, i - 1)}" ${i ? '' : 'hidden'}>← Anterior</button><button class="link" data-go="${next}" style="margin-left:auto">Responder depois</button></div></div>`;
};
/* uma pergunta por tela */
function questions(base, prefix, step, endRoute) {
  const qs = QSETS[prefix], i = Math.min(Math.max(+step || 0, 0), qs.length - 1), k = `${prefix}.${i}`;
  return `<section><div class="qcard"><label class="q" for="f-${k}">${qs[i]}</label>
    <textarea id="f-${k}" data-k="${k}" placeholder="Respostas curtas, longas ou em branco: tudo bem.">${esc(G(k, ''))}</textarea>
    <div style="margin-top:12px">${toggle(k + '.ns', 'Ainda não sei', 'many soft')}</div><p class="small muted" style="margin-top:10px">Nenhuma resposta é obrigatória. O que você escreve é salvo sozinho.</p></div>
    ${pager(base, i, qs.length, j => txt(`${prefix}.${j}`) || G(`${prefix}.${j}.ns`), endRoute)}</section>`;
}
const answerCards = (prefix, base, cls = 'gold') => answers(prefix).map(x => `<article class="card ${cls} stack"><p class="small">${x.q}</p>${x.a ? `<p class="quote">${esc(x.a)}</p>` : '<p>Ainda não sei.</p>'}<button class="link" data-go="${base}/${x.k.split('.')[1]}">Rever ou editar</button></article>`).join('');
const early = msg => `<div class="empty">${IC.seed}<p>${msg || 'Ainda não há descobertas aqui. Elas aparecem conforme você responde, no seu tempo.'}</p></div>`;
const chipsOf = (items, cls) => `<div class="tags">${items.map(i => `<span class="chip ${cls}">${esc(i.label)}</span>`).join('')}</div>`;
