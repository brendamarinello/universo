/* Síntese local por regras transparentes. Nada é enviado para fora. Só usa o que foi respondido.
   Texto livre nunca é interpretado: apenas se reconhece a menção de palavras, sempre mostrando o trecho original. */
const THEMES = {
  aprender: { name: 'aprendizado', re: /\b(estud\w*|aprend\w*|curso\w*|faculdade|idioma\w*|ler|leitura|livro\w*)/i },
  conexao: { name: 'amizade e conexão', re: /\b(amig\w*|amizade\w*|conversar|conhecer pessoas|companhia|encontrar gente|pessoas novas)/i },
  liberdade: { name: 'liberdade e autonomia', re: /\b(liberdade|livre|autonomia|independ\w*|escolher)/i },
  cuidado: { name: 'cuidado', re: /\b(cuidar|cuidado|cuidando|ajudar)\b/i },
  criar: { name: 'criação', re: /\b(pintar|pintura|desenh\w*|escrever|artesanato|m[úu]sica|fotograf\w*|cozinhar|criar|dan[çc]\w*|cantar)/i },
  natureza: { name: 'natureza', re: /\b(natureza|praia|mar\b|planta\w*|parque|trilha|campo|jardim)/i },
  explorar: { name: 'explorar lugares e experiências', re: /\b(viaj\w*|viagem|conhecer (um |novos )?lugar\w*|passear)/i },
  calma: { name: 'tranquilidade', re: /\b(calma|sossego|tranquil\w*|descans\w*|sil[êe]ncio)/i }
};
const themesIn = s => Object.keys(THEMES).filter(t => THEMES[t].re.test(s));
const openAnswers = () => {
  const out = [];
  const ROUTE = { hist: 'historia', idq: 'partes/perguntas', tq: 'tempo/perguntas', chq: 'escolhas/perguntas', enq: 'energia/perguntas', des: 'permito', rec: 'dificil/recursos', vin: 'vinculos', fut: 'futuro' };
  for (const p in QSETS) answers(p).forEach(x => x.a && out.push({ q: x.q, a: x.a, route: `${ROUTE[p]}/${x.k.split('.')[1]}`, set: p }));
  cardAnswers().forEach(x => x.a && out.push({ q: x.title, a: x.a, route: 'pudesse/' + x.id, set: 'pod' }));
  ITEMS.val().forEach(v => VAL_Q.forEach(([k, q], i) => txt(`val.${v.id}.${k}`) && out.push({ q: `${v.label}: ${q}`, a: txt(`val.${v.id}.${k}`), route: `valores/${v.id}/${i}`, set: 'val' })));
  ITEMS.ch().forEach((s, i) => ['sente', 'gostaria'].forEach(f => txt(`ch.${s.id}.${f}`) && out.push({ q: s.label, a: txt(`ch.${s.id}.${f}`), route: 'escolhas/' + i, set: 'ch' })));
  return out;
};

function gapTexts() {
  return vvItems().map(v => ({ v, i: G(`vv.${v.id}.imp`, null), p: G(`vv.${v.id}.pres`, null) }))
    .filter(x => x.i !== null && x.p !== null && x.i - x.p >= 3).sort((a, b) => (b.i - b.p) - (a.i - a.p)).slice(0, 4)
    .map(x => `Você indicou ${low(x.v.label)} como algo importante (${x.i}) e percebe que hoje está menos presente (${x.p}). O que gostaria de compreender melhor sobre isso?`);
}
function timeTexts() {
  return timeCats().filter(c => pct(2026, c.id) !== null && pct(2027, c.id) !== null && Math.abs(pct(2027, c.id) - pct(2026, c.id)) >= 5).slice(0, 4)
    .map(c => { const a = pct(2026, c.id), b = pct(2027, c.id); return `Em "${c.label}", você percebeu ${a}% em 2026 e imaginou ${b}% para 2027: um pouco ${b > a ? 'mais' : 'menos'} de espaço. Isso continua fazendo sentido para você?`; });
}
function choiceTexts() {
  const with_ = m => ITEMS.ch().filter(s => G(`ch.${s.id}.m`, []).some(x => m.includes(x)));
  const own = with_(['quero', 'gosto', 'importante']), press = with_(['preciso', 'decepcionar', 'culpa', 'habito', 'semopcao']), both = own.filter(s => press.includes(s)), out = [];
  if (own.length) out.push(`Você relacionou querer, gostar ou considerar importante a: ${names(own.slice(0, 5))}.`);
  if (press.length) out.push(`Necessidade sentida, receio, culpa, hábito ou falta de outra possibilidade apareceram em: ${names(press.slice(0, 5))}.`);
  if (both.length) out.push(`Em ${names(both.slice(0, 3))}, essas motivações aparecem juntas. Elas podem coexistir. Como você percebe essa diferença na sua experiência?`);
  return out;
}
function energyTexts() {
  const out = [];
  INTERESTS.filter(i => INT_EN[i.id] && ['faco', 'gosto'].includes(G('int.' + i.id)) && ['can', 'sob'].includes(G('en.' + INT_EN[i.id])))
    .forEach(i => out.push(`Você identificou "${low(i.label)}" como algo de que gosta, e também relatou cansaço nessa situação. Gostar de algo e ter energia para vivê-lo são experiências diferentes.`));
  const tired = withStatus('en', 'can', 'sob'), good = withStatus('en', 'rev', 'tran');
  if (tired.length && selValues().some(v => v.id === 'cuidado') && tired.some(t => t.id === 'cuidar')) out.push('Cuidar apareceu entre seus valores e também entre o que pode cansar. Algo pode ser importante e cansativo ao mesmo tempo.');
  if (good.length) out.push(`${good.length === 1 ? 'Uma experiência apareceu' : 'Algumas experiências apareceram'} como fonte de energia ou tranquilidade: ${names(good.slice(0, 5))}.`);
  return out;
}
function permitTexts() {
  const out = [], want = txt('des.3'), hard = txt('des.4'), need = txt('des.7'), feel = txt('des.1');
  if (want && hard) out.push('Você escreveu sobre algo que gostaria de escolher sem se justificar e também sobre um desejo difícil de compartilhar. Talvez seja interessante olhar como as duas respostas se relacionam. Ou não: você decide.');
  if (need) out.push('Você descreveu algo que sente que precisa acontecer antes de dedicar mais tempo a si. Essa resposta está preservada abaixo, para revisitar quando quiser.');
  if (feel && !out.length) out.push('Você começou a registrar como se sente ao fazer algo para si.');
  return out;
}

/* ---------- conexões entre módulos ---------- */
const src = (mod, label, answer, route) => ({ mod, label, answer, route });
function themeSources(t) {
  const s = [], has = it => it.tags.includes(t);
  selValues().filter(has).forEach(v => s.push(src('val', 'Valor escolhido', v.label, 'valores/constelacao')));
  [['faco', 'Interesse presente'], ['gosto', 'Gosto que está menos presente'], ['curio', 'Curiosidade']].forEach(([st, l]) => { const x = withStatus('int', st).filter(has); if (x.length) s.push(src('int', l, x.map(i => i.label).join(', '), 'interesses/descobertas')); });
  [['rec', 'Parte de mim que reconheço'], ['exp', 'Parte de mim a explorar']].forEach(([st, l]) => { const x = withStatus('id', st).filter(has); if (x.length) s.push(src('id', l, x.map(i => i.label).join(', '), 'partes/mapa')); });
  openAnswers().filter(o => THEMES[t] && THEMES[t].re.test(o.a)).slice(0, 4).forEach(o => s.push(src('txt-' + o.set, o.q, '“' + clip(o.a) + '”', o.route)));
  return s;
}
const mods = s => new Set(s.map(x => x.mod)).size;

function connections() {
  const out = [];
  const add = (id, title, text, question, sources) => out.push({ id, title, text, question, sources });
  const val = id => selValues().find(v => v.id === id);
  const kinds = s => list([...new Set(s.map(x => x.mod.startsWith('txt') ? 'no que você escreveu' : { val: 'nos valores', int: 'nos interesses', id: 'nas partes de si' }[x.mod] || 'nas respostas'))]);

  /* Aprendizado */
  let s = themeSources('aprender');
  if (mods(s) >= 2) add('aprendizado', 'Aprendizado e curiosidade', `O aprendizado apareceu em diferentes momentos: ${kinds(s)}. Talvez essa seja uma dimensão de si que gostaria de conhecer melhor.`, 'Você se reconhece nisso?', s);

  /* Autonomia e liberdade */
  s = themeSources('liberdade');
  const limits = DIFFS.filter(d => ['limites', 'nao', 'decidir'].includes(d.id) && G('dif.sel', []).includes(d.id));
  if (limits.length) s.push(src('dif', 'Dificuldade que identifiquei', limits.map(d => d.label).join(', '), 'dificil'));
  if (txt('pod.liberdade') && !s.some(x => x.route === 'pudesse/liberdade')) s.push(src('txt-pod', 'Minha liberdade', '“' + clip(txt('pod.liberdade')) + '”', 'pudesse/liberdade'));
  if (mods(s) >= 2) add('autonomia', 'Autonomia e liberdade', `Escolher com liberdade aparece em mais de um lugar das suas respostas.${limits.length ? ` Você também relatou ${names(limits)}. Essas respostas podem estar relacionadas, ou não.` : ''}`, 'Você se reconhece nessa conexão?', s);

  /* Conexão e pertencimento */
  s = themeSources('conexao');
  const social = pct(2026, 'social'), friendGap = vvItems().some(v => ['amizade', 'conexao', 'pertencimento', 'a_social'].includes(v.id) && G(`vv.${v.id}.imp`, 0) - G(`vv.${v.id}.pres`, 10) >= 3);
  if (social !== null) s.push(src('tempo', 'Vida social em 2026', social + '%', 'tempo'));
  if (txt('pod.amizade') && !s.some(x => x.route === 'pudesse/amizade')) s.push(src('txt-pod', 'Uma nova amizade', '“' + clip(txt('pod.amizade')) + '”', 'pudesse/amizade'));
  if (mods(s) >= 2) add('conexao', 'Conexão e pertencimento', `Relações e companhia aparecem em diferentes atividades.${friendGap ? ' Você também indicou que algo ligado a isso é importante e hoje encontra menos espaço.' : ''} Talvez seja uma dimensão que gostaria de conhecer melhor.`, 'Como isso soa para você?', s);

  /* Cuidado e escolhas pessoais */
  const careSits = ITEMS.ch().filter(x => x.tags.includes('cuidado') && G(`ch.${x.id}.m`, []).some(m => ['preciso', 'decepcionar', 'culpa', 'semopcao'].includes(m)));
  const careTired = ['can', 'sob'].includes(G('en.cuidar'));
  const careValued = val('cuidado') || ITEMS.ch().some(x => x.tags.includes('cuidado') && G(`ch.${x.id}.m`, []).some(m => ['quero', 'gosto', 'importante'].includes(m)));
  if (careValued && (careSits.length || careTired)) {
    s = [];
    if (val('cuidado')) s.push(src('val', 'Valor escolhido', 'Cuidado', 'valores/cuidado'));
    ITEMS.ch().filter(x => x.tags.includes('cuidado') && G(`ch.${x.id}.m`, []).length).forEach(x => s.push(src('ch', x.label, G(`ch.${x.id}.m`, []).map(m => motive(x.id, m)).join(' · '), 'escolhas/' + ITEMS.ch().findIndex(y => y.id === x.id))));
    if (careTired) s.push(src('en', 'Energia ao cuidar de alguém', EN_OPTS.find(o => o[0] === G('en.cuidar'))[1], 'energia/descobertas'));
    add('cuidado', 'Cuidado e escolhas pessoais', `O cuidado apareceu como algo significativo. Ao mesmo tempo, em algumas respostas ele vem junto de ${list([careSits.length && 'obrigação, receio, culpa ou falta de alternativa', careTired && 'cansaço'].filter(Boolean))}. Essas experiências podem coexistir.`, 'Como você percebe a diferença entre cuidar por escolha e por obrigação?', s);
  }

  /* Interesses que continuam presentes */
  const present = withStatus('int', 'faco'), alive = present.filter(i => ['rev', 'tran'].includes(G('en.' + INT_EN[i.id])) || selValues().some(v => v.tags.some(t => i.tags.includes(t))));
  if (alive.length) { s = [src('int', 'Interesses presentes', alive.map(i => i.label).join(', '), 'interesses/descobertas')];
    selValues().filter(v => alive.some(i => v.tags.some(t => i.tags.includes(t)))).forEach(v => s.push(src('val', 'Valor relacionado', v.label, 'valores/constelacao')));
    alive.filter(i => ['rev', 'tran'].includes(G('en.' + INT_EN[i.id]))).forEach(i => s.push(src('en', 'Energia: ' + i.label, EN_OPTS.find(o => o[0] === G('en.' + INT_EN[i.id]))[1], 'energia/descobertas')));
    add('presentes', 'Interesses que continuam presentes', `Há interesses que seguem vivos no seu dia a dia, como ${names(alive.slice(0, 4))}, e que se ligam a outras respostas suas.`, 'O que eles contam sobre você?', s); }

  /* Desejos e legitimidade */
  const wishes = cardAnswers().filter(c => c.a), legit = answers('des').filter(a => a.a), guilt = DIFFS.filter(d => ['culpa', 'decepcionar', 'querer'].includes(d.id) && G('dif.sel', []).includes(d.id));
  if ((wishes.length || withStatus('int', 'curio').length) && (legit.length || guilt.length)) { s = [];
    wishes.slice(0, 3).forEach(w => s.push(src('pod', w.title, '“' + clip(w.a) + '”', 'pudesse/' + w.id)));
    if (withStatus('int', 'curio').length) s.push(src('int', 'Curiosidades', withStatus('int', 'curio').map(i => i.label).join(', '), 'interesses/descobertas'));
    legit.slice(0, 3).forEach(a => s.push(src('des', a.q, '“' + clip(a.a) + '”', 'permito/' + a.k.split('.')[1])));
    if (guilt.length) s.push(src('dif', 'Dificuldade que identifiquei', guilt.map(d => d.label).join(', '), 'dificil'));
    add('legitimidade', 'Desejos e legitimidade', `Você registrou desejos ou curiosidades e também falou sobre como se relaciona com as próprias vontades.${guilt.length ? ` Entre as dificuldades, marcou ${names(guilt)}.` : ''}`, 'Lendo lado a lado, o que você percebe?', s); }

  /* Energia e possibilidades */
  const liked = withStatus('int', 'gosto', 'curio'), tired = INTERESTS.filter(i => INT_EN[i.id] && ['gosto', 'curio', 'faco'].includes(G('int.' + i.id)) && ['can', 'sob'].includes(G('en.' + INT_EN[i.id])));
  if (tired.length || (liked.length && G('dif.sel', []).includes('energia'))) { s = [src('int', 'Interesses e curiosidades', (tired.length ? tired : liked).map(i => i.label).join(', '), 'interesses/descobertas')];
    tired.forEach(i => s.push(src('en', 'Energia: ' + i.label, EN_OPTS.find(o => o[0] === G('en.' + INT_EN[i.id]))[1], 'energia/descobertas')));
    if (G('dif.sel', []).includes('energia')) s.push(src('dif', 'Dificuldade que identifiquei', 'Falta de energia', 'dificil'));
    add('energia', 'Energia e possibilidades', 'Há coisas que despertam interesse e, ao mesmo tempo, a energia aparece como algo a considerar. Pouca energia não quer dizer falta de interesse.', 'Faz sentido para você?', s); }

  /* Identidade e papéis */
  const roles = withStatus('id', 'rec').filter(i => i.tags.includes('papel')), beyond = withStatus('id', 'rec', 'exp').filter(i => !i.tags.includes('papel'));
  if (roles.length && beyond.length) { s = [src('id', 'Papéis que reconheço', roles.map(i => i.label).join(', '), 'partes/mapa'), src('int', 'Outras partes de mim', beyond.map(i => i.label).join(', '), 'partes/mapa')];
    if (txt('idq.2')) s.push(src('txt-idq', PART_Q[2], '“' + clip(txt('idq.2')) + '”', 'partes/perguntas/2'));
    add('papeis', 'Identidade e papéis', `Você se reconhece em ${names(roles.slice(0, 4))} e também nomeou outras partes de si, como ${names(beyond.slice(0, 4))}. Umas não anulam as outras.`, 'Qual delas você gostaria de olhar com mais calma?', s); }

  /* Valores e tempo */
  const pairs = selValues().flatMap(v => timeCats().filter(c => c.tags.some(t => v.tags.includes(t)) && (pct(2026, c.id) !== null || pct(2027, c.id) !== null)).map(c => ({ v, c })));
  if (pairs.length) { s = [];
    pairs.slice(0, 5).forEach(({ v, c }) => s.push(src('val', 'Valor ' + v.label + ' e ' + c.label, `2026: ${pct(2026, c.id) ?? 'sem resposta'}${pct(2026, c.id) !== null ? '%' : ''} · 2027: ${pct(2027, c.id) ?? 'sem resposta'}${pct(2027, c.id) !== null ? '%' : ''}`, 'tempo/comparar')));
    s.push(src('tempo', 'Meus gráficos', 'Distribuição percebida e imaginada', 'tempo/comparar'));
    add('tempo', 'Valores e distribuição do tempo', `Alguns dos seus valores podem ter relação com categorias do seu tempo, como ${list([...new Set(pairs.map(p => low(p.c.label)))].slice(0, 3))}. A porcentagem de tempo sozinha não diz o quanto um valor está presente.`, 'Como você vê essa relação?', s); }

  /* outros temas recorrentes */
  [['criar', 'Criação e expressão'], ['natureza', 'Natureza'], ['explorar', 'Explorar lugares e experiências'], ['calma', 'Tranquilidade']].forEach(([t, title]) => {
    const x = themeSources(t); if (mods(x) >= 2 && x.length >= 3) add('tema-' + t, title, `Este tema voltou em momentos diferentes: ${kinds(x)}.`, 'Ele tem algum significado especial para você?', x); });
  return out;
}

const REACT = [['sim', 'Faz sentido para mim'], ['parte', 'Faz sentido em parte'], ['nao', 'Não me reconheço nessa conexão'], ['ns', 'Ainda não sei']];
const reacted = id => G(`conn.${id}.r`) || txt(`conn.${id}.c`);
function connectionCard(c, stale) {
  const no = G(`conn.${c.id}.r`) === 'nao';
  return `<article class="card ${no ? '' : 'blue'} stack"><h3>${esc(c.title)}</h3>${stale ? '<p class="small">Com as respostas atuais, esta conexão não aparece mais. Guardei o que você disse sobre ela.</p>' : ''}<p>${esc(c.text)}</p>${no ? '<p class="small">Anotado: você não se reconhece nesta conexão.</p>' : ''}<p><b>${esc(c.question || '')}</b></p>
    ${c.sources && c.sources.length ? `<details><summary>Respostas que contribuíram</summary><div class="stack">${c.sources.map(s => `<div><p class="small">${esc(s.label)}</p><p class="quote">${esc(s.answer)}</p><button class="link" data-go="${s.route}">Abrir resposta original</button></div>`).join('')}</div></details>` : ''}
    <div class="chips">${REACT.map(([v, l]) => `<button class="chip" data-act="react" data-id="${c.id}" data-v="${v}" ${pressed(G(`conn.${c.id}.r`) === v)}>${l}</button>`).join('')}</div>
    <details ${txt(`conn.${c.id}.c`) ? 'open' : ''}><summary>Quero acrescentar algo</summary>${area(`conn.${c.id}.c`, 'Com minhas palavras')}</details></article>`;
}
/* conexões atuais + as que ela já comentou e deixaram de ter respostas que as sustentem */
function allConnections() {
  const cur = connections(), ids = new Set(cur.map(c => c.id));
  const old = Object.keys(Store.all()).map(k => (k.match(/^conn\.(.+)\.snap$/) || [])[1]).filter(id => id && !ids.has(id) && reacted(id)).map(id => ({ id, ...G(`conn.${id}.snap`), sources: [], stale: true }));
  return [...cur, ...old];
}
