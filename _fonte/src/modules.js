/* Telas das atividades. Cada função recebe o restante da rota. */
const V_ = {};

/* devolutivas parciais: só a partir do que foi respondido */
function interestText() {
  const g = withStatus('int', 'gosto'), f = withStatus('int', 'faco'), c = withStatus('int', 'curio'), out = [];
  if (f.length) out.push(`Você identificou que gosta de ${names(f.slice(0, 5))} e que costuma vivenciar isso.`);
  if (g.length) out.push(`Também contou que gosta de ${names(g.slice(0, 5))}, embora isso esteja menos presente. Gostar não significa que precise retomar.`);
  if (c.length) out.push(`Há curiosidade em experimentar ${names(c.slice(0, 5))}.`);
  return out.join(' ');
}
V_.interesses = ([step]) => {
  const items = ITEMS.int(), size = 1, pages = Math.ceil(items.length / size);
  if (step === 'descobertas') return head('interesses', 'O que apareceu até agora.') + tabs('interesses', 'descobertas', [['', 'Cartões'], ['descobertas', 'Minhas descobertas']]) + `<section class="stack">${interestText() ? `<p class="note">${esc(interestText())}</p>` : early()}
    ${INT_GROUPS.map(([s, t, c]) => { const l = withStatus('int', s); return l.length ? `<div class="card ${c} stack"><h3>${t}</h3>${chipsOf(l, c)}</div>` : ''; }).join('')}</section>`;
  const i = Math.min(Math.max(+step || 0, 0), pages - 1);
  return head('interesses', 'Uma atividade por vez. Posso pular, voltar ou mudar de ideia.') + tabs('interesses', '', [['', 'Cartões'], ['descobertas', 'Minhas descobertas']]) +
    `<section class="stack">${items.slice(i * size, i * size + size).map(it => `<div class="qcard"><div class="row between" style="flex-wrap:nowrap;margin-bottom:10px"><h3><span aria-hidden="true">${it.icon}</span> ${esc(it.label)}</h3>${it.own ? `<button class="link" data-act="del" data-kind="int" data-id="${it.id}">Remover</button>` : ''}</div>${single('int.' + it.id, INT_OPTS)}</div>`).join('')}
    ${pager('interesses', i, pages, j => items.slice(j * size, j * size + size).some(it => G('int.' + it.id)), 'interesses/descobertas')}${adder('int', 'Outra atividade que me interessa')}</section>`;
};

V_.historia = ([step]) => {
  const view = step === 'descobertas';
  let h = head('historia', 'Sem comparar antes e agora: apenas olhar para o que faz parte de mim.') + tabs('historia', view ? 'descobertas' : '', [['', 'Perguntas'], ['descobertas', 'Cartões de descobertas']]);
  if (!view) return h + questions('historia', 'hist', step, 'historia/descobertas');
  const found = themesIn(answers('hist').map(x => x.a).join('\n'));
  return h + `<section class="stack">${answers('hist').length ? `<p class="note">Você registrou ${answers('hist').filter(x => x.a).length === 1 ? 'uma descoberta' : answers('hist').filter(x => x.a).length + ' descobertas'} sobre sua história.${found.length ? ` Nas suas palavras aparecem menções ligadas a ${list(found.map(t => THEMES[t].name))}. Os trechos originais estão abaixo, para você decidir o que significam.` : ''}</p><div class="grid wide">${answerCards('hist', 'historia')}</div>` : early()}</section>`;
};

V_.partes = ([step, q]) => {
  const items = ITEMS.id(), size = 1, pages = Math.ceil(items.length / size);
  let h = head('partes', 'Não são rótulos fixos. Posso ser muitas coisas, mudar e continuar descobrindo.') + tabs('partes', ['mapa', 'perguntas'].includes(step) ? step : '', [['', 'Dimensões'], ['mapa', 'Meu mapa'], ['perguntas', 'Perguntas opcionais']]);
  if (step === 'perguntas') return h + questions('partes/perguntas', 'idq', q, 'partes/mapa');
  if (step === 'mapa') return h + `<section class="stack">${identityMap() || early('Seu mapa ganha forma quando você marcar algo que reconhece ou que gostaria de explorar.')}${answerCards('idq', 'partes/perguntas')}</section>`;
  const i = Math.min(Math.max(+step || 0, 0), pages - 1);
  return h + `<section class="stack">${items.slice(i * size, i * size + size).map(it => `<div class="qcard"><div class="row between" style="flex-wrap:nowrap;margin-bottom:10px"><h3>${esc(it.label)}</h3>${it.own ? `<button class="link" data-act="del" data-kind="id" data-id="${it.id}">Remover</button>` : ''}</div>${single('id.' + it.id, PART_OPTS)}</div>`).join('')}
    ${pager('partes', i, pages, j => items.slice(j * size, j * size + size).some(it => G('id.' + it.id)), 'partes/mapa', 'Ver meu mapa')}${adder('id', 'Outra parte ou característica minha')}</section>`;
};

V_.valores = ([step, q]) => {
  if (step && step !== 'constelacao') {
    const v = ITEMS.val().find(x => x.id === step);
    if (v) { const i = Math.min(Math.max(+q || 0, 0), 3), [key, question] = VAL_Q[i];
      return head('valores', `<b>${esc(v.label)}:</b> ${esc(v.desc)}`) + `<section class="stack"><div>${toggle(`val.${v.id}.sel`, 'Faz parte dos meus valores')}</div>
      <div class="qcard stack"><label class="q" for="f-val.${v.id}.${key}">${question}</label><textarea id="f-val.${v.id}.${key}" data-k="val.${v.id}.${key}">${esc(G(`val.${v.id}.${key}`, ''))}</textarea></div>
      ${pager('valores/' + v.id, i, 4, j => txt(`val.${v.id}.${VAL_Q[j][0]}`), 'valores/constelacao', 'Ver meus valores')}<button class="link" data-go="valores">← Todos os valores</button></section>`; }
  }
  let h = head('valores', 'Escolho quantos quiser. Não há ordem, e valores não são obrigações. Esta é uma atividade de reflexão, não um teste.') + tabs('valores', step === 'constelacao' ? step : '', [['', 'Escolher'], ['constelacao', 'Meus valores']]);
  const sel = selValues();
  if (step === 'constelacao') return h + `<section class="stack">${sel.length ? `${valueStars()}<p class="small">Toque em um valor para escrever o que ele significa para você.</p><div class="grid">${sel.map(v => `<button class="card tile" data-go="valores/${v.id}"><strong>${esc(v.label)}</strong><span class="small muted">${esc(clip(txt(`val.${v.id}.q1`) || 'Aprofundar, se eu quiser', 90))}</span></button>`).join('')}</div><button class="btn primary" data-go="vivo">Olhar o que valorizo e o que vivo</button>` : early('Seus valores aparecem aqui quando você escolher algum.')}</section>`;
  return h + `<section class="stack"><p class="hint">Pode escolher quantos quiser</p><div class="chips cols">${ITEMS.val().map(v => toggle(`val.${v.id}.sel`, v.label)).join('')}</div>${adder('val', 'Outro valor')}
    ${sel.length ? `<div class="card stack"><h3>Quero saber mais sobre…</h3>${sel.map(v => `<div class="row between"><span><b>${esc(v.label)}</b><br><span class="small muted">${esc(v.desc)}</span></span><button class="link" data-go="valores/${v.id}">Escrever sobre ele</button></div>`).join('')}</div>` : ''}</section>`;
};

V_.vivo = ([step]) => {
  const items = vvItems();
  let h = head('vivo', 'Duas escalas, sem certo ou errado. Deixar em branco não é zero; tocar de novo apaga.') + tabs('vivo', step === 'comparar' ? step : '', [['', 'Responder'], ['comparar', 'Comparar']]);
  if (step === 'comparar') return h + `<section class="stack">${vvChart() || early('A comparação aparece quando eu responder alguma escala.')}${gapTexts().map(t => `<p class="note">${esc(t)}</p>`).join('')}</section>`;
  const areas = `<details ${items.length ? '' : 'open'}><summary>Áreas da vida e valores a observar</summary><div class="stack"><p class="hint">Pode escolher quantos quiser</p><div class="chips cols">${[...AREAS, ...custom('area')].map(a => toggle('area.' + a.id, a.label)).join('')}</div>${adder('area', 'Outra área da vida')}<button class="link" data-go="valores">Escolher valores na bússola</button></div></details>`;
  if (!items.length) return h + `<section class="stack">${areas}</section>`;
  const i = Math.min(Math.max(+step || 0, 0), items.length - 1), v = items[i];
  const scale = (k, cls, q) => `<div><p id="l-${k}"><b>${q}</b></p><div class="scale ${cls}" role="group" aria-labelledby="l-${k}">${Array.from({ length: 11 }, (_, n) => `<button data-act="one" data-k="${k}" data-n="${n}" ${pressed(G(k, null) === n)}>${n}</button>`).join('')}</div></div>`;
  return h + `<section class="stack"><div class="qcard stack"><h3>${esc(v.label)}</h3>${scale(`vv.${v.id}.imp`, 'imp', 'Quanto isso é importante para mim?')}${scale(`vv.${v.id}.pres`, 'pres', 'Quanto consigo vivenciar isso atualmente?')}<p class="small">0 = nada · 10 = muito</p></div>
    ${pager('vivo', i, items.length, j => G(`vv.${items[j].id}.imp`, null) !== null || G(`vv.${items[j].id}.pres`, null) !== null, 'vivo/comparar', 'Comparar')}${areas}</section>`;
};

const timeStatus = y => { const r = 100 - total(y); return r > 0 ? `Faltam ${r}% para completar 100%. Posso continuar depois.` : r < 0 ? `A soma está ${-r}% acima de 100%. Posso ajustar quando quiser.` : '100% distribuídos.'; };
V_.tempo = ([step, q]) => {
  const view = ['2027', 'comparar', 'perguntas', 'categorias'].includes(step) ? step : '';
  let h = head('tempo', 'É uma percepção aproximada, não uma medição exata. Vale evitar contar o mesmo período em duas categorias.') + tabs('tempo', view, [['', 'Meu 2026'], ['2027', 'Meu 2027'], ['comparar', 'Comparar'], ['perguntas', 'Perguntas'], ['categorias', 'Categorias']]);
  if (view === 'perguntas') return h + questions('tempo/perguntas', 'tq', q, 'tempo/comparar');
  if (view === 'comparar') return h + `<section class="stack"><div class="card stack">${donuts()}</div>${[2026, 2027].map(y => total(y) !== 100 ? `<p class="small">${y}: ${timeStatus(y)}</p>` : '').join('')}<p class="note">2027 é uma possibilidade imaginada, não uma meta.</p>${timeTexts().map(t => `<p class="note">${esc(t)}</p>`).join('')}${answerCards('tq', 'tempo/perguntas')}<button class="btn primary" data-go="tempo/perguntas">Refletir sobre os dois</button></section>`;
  if (view === 'categorias') return h + `<section class="stack">${timeCats().map(c => `<div class="row" style="flex-wrap:nowrap"><input type="text" data-ren="${c.id}" value="${esc(c.label)}" aria-label="Nome da categoria"><button class="btn danger" data-act="delcat" data-id="${c.id}">Excluir</button></div>`).join('')}${adder('time', 'Nova categoria')}${G('time.hidden', []).length ? '<button class="link" data-act="restorecats">Mostrar categorias excluídas</button>' : ''}</section>`;
  const y = view === '2027' ? 2027 : 2026;
  return h + `<section class="stack"><h3>${y === 2026 ? 'Onde coloquei meu tempo em 2026?' : 'Como gostaria de distribuir meu tempo em 2027?'}</h3><div id="donuts" class="card">${donuts()}</div><p id="remain" class="note" aria-live="polite">${timeStatus(y)}</p>
    ${timeCats().map((c, i) => { const v = pct(y, c.id), k = `time.${y}.${c.id}`; return `<div class="card"><label for="n-${c.id}"><span class="sw" style="background:${TIME_COLORS[i % 12]}"></span>${esc(c.label)}</label><input type="range" min="0" max="100" step="1" value="${v ?? 0}" data-pct="${k}" data-year="${y}" aria-label="${esc(c.label)} em ${y}">
      <div class="pct"><button class="btn" data-act="step" data-k="${k}" data-year="${y}" data-d="-5" aria-label="Menos 5">−5</button><input id="n-${c.id}" type="number" inputmode="numeric" min="0" max="100" value="${v ?? ''}" placeholder="–" data-pct="${k}" data-year="${y}"><span>%</span><button class="btn" data-act="step" data-k="${k}" data-year="${y}" data-d="5" aria-label="Mais 5">+5</button></div></div>`; }).join('')}
    <button class="btn primary" data-go="tempo/${y === 2026 ? '2027' : 'comparar'}">${y === 2026 ? 'Imaginar 2027' : 'Comparar os dois'}</button></section>`;
};

V_.escolhas = ([step, q]) => {
  const items = ITEMS.ch();
  const view = ['descobertas', 'perguntas'].includes(step) ? step : '';
  let h = head('escolhas', 'Várias motivações podem existir juntas. Cuidar de alguém pode ser uma escolha, uma necessidade, as duas ou outra coisa.') + tabs('escolhas', view, [['', 'Situações'], ['descobertas', 'O que apareceu'], ['perguntas', 'Perguntas opcionais']]);
  if (view === 'perguntas') return h + questions('escolhas/perguntas', 'chq', q, 'escolhas/descobertas');
  if (view === 'descobertas') { const done = items.filter(s => G(`ch.${s.id}.m`, []).length || txt(`ch.${s.id}.sente`) || txt(`ch.${s.id}.gostaria`));
    return h + `<section class="stack">${done.length ? choiceTexts().map(t => `<p class="note">${esc(t)}</p>`).join('') + done.map(s => `<div class="card stack"><h3>${esc(s.label)}</h3><div class="chips">${G(`ch.${s.id}.m`, []).map(m => `<span class="chip">${esc(motive(s.id, m))}</span>`).join('')}</div>${['sente', 'gostaria'].map(f => txt(`ch.${s.id}.${f}`) ? `<p class="quote">${esc(txt(`ch.${s.id}.${f}`))}</p>` : '').join('')}<button class="link" data-go="escolhas/${items.indexOf(s)}">Rever ou editar</button></div>`).join('') : early()}${answerCards('chq', 'escolhas/perguntas')}</section>`; }
  const i = Math.min(Math.max(+step || 0, 0), items.length - 1), s = items[i], m = G(`ch.${s.id}.m`, []);
  return h + `<section class="stack"><div class="qcard stack"><h3 class="q">${esc(s.label)}</h3><p>O que costuma me motivar nessa situação?</p><p class="hint">Pode marcar mais de uma</p><div class="chips">${MOTIVES.map(([v, l]) => multi(`ch.${s.id}.m`, v, l)).join('')}</div>
    ${m.includes('outra') ? area(`ch.${s.id}.outra`, 'Qual é a outra razão?') : ''}
    <details ${txt(`ch.${s.id}.sente`) || txt(`ch.${s.id}.gostaria`) ? 'open' : ''}><summary>Se eu quiser, escrever mais</summary><div class="stack">${area(`ch.${s.id}.sente`, 'Como me sinto quando faço essa escolha?')}${area(`ch.${s.id}.gostaria`, 'O que gostaria de fazer nessa situação?')}</div></details>
    ${s.own ? `<button class="link" data-act="del" data-kind="ch" data-id="${s.id}">Remover esta situação</button>` : ''}</div>
    ${pager('escolhas', i, items.length, j => G(`ch.${items[j].id}.m`, []).length, 'escolhas/descobertas')}${adder('ch', 'Outra situação')}</section>`;
};
const motive = (sid, m) => m === 'outra' && txt(`ch.${sid}.outra`) ? 'Outra razão: ' + clip(txt(`ch.${sid}.outra`), 80) : (MOTIVES.find(x => x[0] === m) || [m, m])[1];

V_.energia = ([step, q]) => {
  const items = ITEMS.en(), size = 1, pages = Math.ceil(items.length / size);
  const view = ['descobertas', 'perguntas'].includes(step) ? step : '';
  let h = head('energia', 'Como costumo me sentir? Pouca energia não é o mesmo que pouco interesse, e algo cansativo também pode ser importante.') + tabs('energia', view, [['', 'Situações'], ['descobertas', 'Meu painel'], ['perguntas', 'Perguntas opcionais']]);
  if (view === 'perguntas') return h + questions('energia/perguntas', 'enq', q, 'energia/descobertas');
  if (view === 'descobertas') return h + `<section class="stack">${energyPanel() || early()}${energyTexts().map(t => `<p class="note">${esc(t)}</p>`).join('')}${answerCards('enq', 'energia/perguntas')}</section>`;
  const i = Math.min(Math.max(+step || 0, 0), pages - 1);
  return h + `<section class="stack">${items.slice(i * size, i * size + size).map(it => `<div class="qcard"><div class="row between" style="flex-wrap:nowrap;margin-bottom:10px"><h3><span aria-hidden="true">${it.icon}</span> ${esc(it.label)}</h3>${it.own ? `<button class="link" data-act="del" data-kind="en" data-id="${it.id}">Remover</button>` : ''}</div>${single('en.' + it.id, EN_OPTS)}</div>`).join('')}
    ${pager('energia', i, pages, j => items.slice(j * size, j * size + size).some(it => G('en.' + it.id)), 'energia/descobertas', 'Ver meu painel')}${adder('en', 'Outra atividade')}</section>`;
};
function energyPanel() {
  const g = EN_GROUPS.map(([st, t, c]) => ({ t, c, l: withStatus('en', ...st) })).filter(x => x.l.length);
  const max = Math.max(1, ...g.map(x => x.l.length));
  return g.length ? g.map(x => `<div class="card ${x.c} stack"><h3>${x.t}</h3><div class="bar" aria-hidden="true"><i style="width:${x.l.length / max * 100}%;background:${COL[x.c] || '#8aa0c8'}"></i></div>${chipsOf(x.l, x.c)}</div>`).join('') : '';
}

V_.pudesse = ([id]) => {
  const c = CARDS.find(x => x[0] === id);
  if (c) return head('pudesse', 'Imaginar não é prometer.') + `<section class="stack"><div class="qcard stack"><p class="icon-big">${c[2]}</p><h3>${c[1]}</h3><label class="q" for="f-pod.${c[0]}">${c[3]}</label><textarea id="f-pod.${c[0]}" data-k="pod.${c[0]}">${esc(G('pod.' + c[0], ''))}</textarea>${toggle(`pod.${c[0]}.ns`, 'Ainda não sei', 'many soft')}</div><div class="row between"><button class="btn ghost" data-go="pudesse">← Outros cartões</button><button class="btn primary" data-go="pudesse/painel">Ver meu painel</button></div></section>`;
  const view = id === 'painel';
  let h = head('pudesse', 'Abro só os cartões que quiser. Nada aqui vira tarefa.') + tabs('pudesse', view ? 'painel' : '', [['', 'Cartões'], ['painel', 'Painel de possibilidades']]);
  if (view) return h + `<section class="stack">${cardAnswers().length ? `<div class="grid wide">${cardAnswers().map(x => `<article class="card gold stack"><h3>${x.icon} ${x.title}</h3><p class="quote">${esc(x.a || 'Ainda não sei.')}</p><button class="link" data-go="pudesse/${x.id}">Rever ou editar</button></article>`).join('')}</div>` : early()}</section>`;
  return h + `<section class="grid">${CARDS.map(x => `<button class="card tile ${txt('pod.' + x[0]) ? 'gold' : ''}" data-go="pudesse/${x[0]}"><span class="ic">${x[2]}</span><strong>${x[1]}</strong></button>`).join('')}</section>`;
};

const simple = (mod, prefix, intro) => ([step]) => {
  const view = step === 'descobertas';
  let h = head(mod, intro) + tabs(mod, view ? 'descobertas' : '', [['', 'Perguntas'], ['descobertas', 'Minhas respostas']]);
  if (!view) return h + questions(mod, prefix, step, mod + '/descobertas');
  return h + `<section class="stack">${answers(prefix).length ? (prefix === 'des' ? permitTexts().map(t => `<p class="note">${esc(t)}</p>`).join('') : '') + `<div class="grid wide">${answerCards(prefix, mod)}</div>` : early()}${prefix === 'fut' ? closing() : ''}</section>`;
};
V_.permito = simple('permito', 'des', 'Sobre o que desejo e sobre como me sinto ao reconhecer minhas vontades. Posso parar quando quiser.');
V_.vinculos = simple('vinculos', 'vin', 'As pessoas fazem parte da minha história, e eu também sou alguém dentro dessas relações.');
V_.futuro = simple('futuro', 'fut', 'Possibilidades, não promessas. Sem prazos nem compromissos.');
const closing = () => `<div class="card teal center stack"><p class="q">“Conhecer a mim mesma também pode ser uma forma de cuidado. Não preciso ter todas as respostas agora.”</p><p>Posso voltar quando quiser. Meu universo continua aberto.</p><button class="btn primary" data-go="retrato">Visitar meu retrato</button></div>`;

V_.dificil = ([step, q]) => {
  const view = ['recursos', 'descobertas'].includes(step) ? step : '';
  let h = head('dificil', 'Marco só o que fizer sentido. Não é preciso resolver nada aqui.') + tabs('dificil', view, [['', 'O que dificulta'], ['recursos', 'O que me ajuda'], ['descobertas', 'O que apareceu']]);
  const sel = ITEMS.dif().filter(d => G('dif.sel', []).includes(d.id));
  if (view === 'recursos') return h + questions('dificil/recursos', 'rec', q, 'dificil/descobertas');
  if (view === 'descobertas') return h + `<section class="stack">${sel.length ? `<div class="card coral stack"><h3>O que identifiquei como dificuldade</h3>${chipsOf(sel, 'coral')}${txt('dif.outra') ? `<p class="quote">${esc(txt('dif.outra'))}</p>` : ''}</div>` : ''}${answers('rec').length ? `<h3>Recursos e possibilidades</h3><div class="grid wide">${answerCards('rec', 'dificil/recursos', 'teal')}</div>` : ''}${!sel.length && !answers('rec').length ? early() : ''}</section>`;
  return h + `<section class="stack"><p class="hint">Pode marcar mais de uma</p><div class="chips cols">${ITEMS.dif().map(d => multi('dif.sel', d.id, d.label)).join('')}</div>${G('dif.sel', []).includes('outras') ? area('dif.outra', 'Quais outras razões?') : ''}${adder('dif', 'Acrescentar com minhas palavras')}<button class="btn primary" data-go="dificil/recursos">Olhar para o que me ajuda</button></section>`;
};
