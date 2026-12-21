/* Meu retrato pessoal: mesma estrutura alimenta a tela e o PDF. */
function portrait() {
  const S = [];
  const sec = (id, title, blocks) => S.push({ id, title, blocks: blocks.filter(Boolean) });
  const chips = (title, items, color) => items.length ? { t: 'chips', title, items: items.map(i => i.label), color } : null;
  const qa = arr => arr.length ? { t: 'qa', items: arr } : null;
  const notes = arr => arr.length ? { t: 'notes', items: arr } : null;
  const ans = (p, idx) => answers(p).filter(x => !idx || idx.includes(+x.k.split('.')[1])).map(x => ({ q: x.q, a: x.a || 'Ainda não sei.' }));
  const vq = []; selValues().forEach(v => VAL_Q.forEach(([k, q]) => txt(`val.${v.id}.${k}`) && vq.push({ q: `${v.label}: ${q}`, a: txt(`val.${v.id}.${k}`) })));
  const both = vvItems().filter(v => G(`vv.${v.id}.imp`, null) !== null && G(`vv.${v.id}.pres`, null) !== null);
  const bars = l => l.length ? { t: 'bars', items: l.map(v => ({ label: v.label, imp: G(`vv.${v.id}.imp`), pres: G(`vv.${v.id}.pres`) })) } : null;
  const cards = cardAnswers().map(c => ({ q: c.title, a: c.a || 'Ainda não sei.' }));

  sec('quem', 'Quem estou descobrindo que sou', [qa([...ans('hist', [6, 7, 8, 9]), ...ans('idq', [2, 3]), ...ans('vin')])]);
  sec('partes', 'As diferentes partes de mim', [withStatus('id', 'rec', 'exp').length ? { t: 'map' } : null, chips('Reconheço em mim', withStatus('id', 'rec'), 'teal'), chips('Gostaria de explorar', withStatus('id', 'exp'), 'gold'), qa(ans('idq', [0, 1]))]);
  sec('interesses', 'Meus interesses atuais', [chips('Gosto e costumo fazer', withStatus('int', 'faco'), 'teal'), chips('Ainda estou descobrindo', withStatus('int', 'ns'), 'blue')]);
  sec('reencontrar', 'O que gostaria de reencontrar', [chips('Gosto, mas não tenho feito (sem obrigação de retomar)', withStatus('int', 'gosto'), 'coral'), qa(ans('hist', [0, 1, 2, 3, 4, 5]))]);
  sec('curiosidades', 'Minhas novas curiosidades', [chips('Tenho curiosidade de experimentar', withStatus('int', 'curio'), 'gold'), qa(cards.filter(c => ['Minha curiosidade', 'Algo que ainda não conheço'].includes(c.q)))]);
  sec('valores', 'Meus valores pessoais', [selValues().length || withStatus('int', 'faco', 'gosto', 'curio').length ? { t: 'stars' } : null, chips('Valores que escolhi', selValues(), 'teal'), qa(vq)]);
  sec('vivo', 'O que valorizo e consigo vivenciar', [bars(both.filter(v => G(`vv.${v.id}.imp`) - G(`vv.${v.id}.pres`) < 3 && G(`vv.${v.id}.pres`) > 0))]);
  sec('espaco', 'O que valorizo e gostaria que tivesse mais espaço', [bars(both.filter(v => G(`vv.${v.id}.imp`) - G(`vv.${v.id}.pres`) >= 3)), notes(gapTexts()), qa(ans('tq', [2]))]);
  sec('tempo', 'Meu tempo: 2026 e 2027', [total(2026) || total(2027) ? { t: 'donuts' } : null, qa(ans('tq', [0, 1, 3, 4, 5]))]);
  sec('desejos', 'Meus desejos e possibilidades', [qa(cards.filter(c => !['Minha curiosidade', 'Algo que ainda não conheço'].includes(c.q)))]);
  sec('energia+', 'O que parece me proporcionar energia', [chips('Energia', withStatus('en', 'rev'), 'teal'), chips('Tranquilidade', withStatus('en', 'tran'), 'blue'), qa(ans('enq', [2]))]);
  sec('energia-', 'O que parece consumir minha energia', [chips('Cansaço ou sobrecarga', withStatus('en', 'can', 'sob'), 'coral'), chips('Ainda estou compreendendo', withStatus('en', 'dep', 'ns'), 'gold'), qa(ans('enq', [0, 1, 3])), notes(energyTexts())]);
  const ch = ITEMS.ch().filter(s => G(`ch.${s.id}.m`, []).length || txt(`ch.${s.id}.sente`) || txt(`ch.${s.id}.gostaria`)).map(s => ({ q: s.label, a: [G(`ch.${s.id}.m`, []).map(m => motive(s.id, m)).join(' · '), txt(`ch.${s.id}.sente`), txt(`ch.${s.id}.gostaria`)].filter(Boolean).join('\n') }));
  sec('escolhas', 'Minhas escolhas e motivações', [notes(choiceTexts()), qa([...ch, ...ans('chq')])]);
  sec('vontades', 'Como me relaciono com minhas próprias vontades', [notes(permitTexts()), qa(ans('des'))]);
  sec('recursos', 'Meus recursos pessoais', [qa(ans('rec'))]);
  const dif = ITEMS.dif().filter(d => G('dif.sel', []).includes(d.id));
  sec('dificuldades', 'O que pode estar dificultando algumas escolhas', [chips('Identificado por mim', dif, 'coral'), txt('dif.outra') ? qa([{ q: 'Outras razões', a: txt('dif.outra') }]) : null]);
  sec('explorar', 'Possibilidades que gostaria de continuar explorando', [chips('Partes de mim', withStatus('id', 'exp'), 'gold'), qa(ans('fut'))]);
  return S;
}

const blockHtml = b => b.t === 'chips' ? `<div><p class="small">${b.title}</p><div class="chips">${b.items.map(i => `<span class="chip ${b.color}">${esc(i)}</span>`).join('')}</div></div>`
  : b.t === 'qa' ? b.items.map(x => `<div class="li"><p class="small">${esc(x.q)}</p><p class="quote">${esc(x.a)}</p></div>`).join('')
  : b.t === 'notes' ? b.items.map(x => `<p class="note">${esc(x)}</p>`).join('')
  : b.t === 'map' ? identityMap() : b.t === 'stars' ? fullStars() + '<p class="small center"><span class="sw" style="background:#62D9D2"></span>Valores &nbsp; <span class="sw" style="background:#F0B94C"></span>Interesses</p>'
  : b.t === 'donuts' ? donuts()
  : b.items.map(v => `<div><b>${esc(v.label)}</b><div class="small">Importância ${v.imp}</div><div class="bar"><i style="width:${v.imp * 10}%;background:#62D9D2"></i></div><div class="small">Presença ${v.pres}</div><div class="bar"><i style="width:${v.pres * 10}%;background:#F0B94C"></i></div></div>`).join('');

const RET_Q = [['reconheco', 'Eu me reconheço nesse retrato?'], ['acrescentaria', 'O que acrescentaria?'], ['outra', 'O que gostaria de escrever de outra forma?']];
V_.retrato = ([view]) => {
  const secs = portrait().filter(s => s.blocks.length), conns = allConnections(), n = discoveries().length;
  let h = `<p class="eyebrow">Sempre aberto a mudanças</p><h2>Meu retrato pessoal</h2><p>${n < 8 ? 'Meu retrato está começando a ser construído.' : 'Um retrato do que registrei até aqui, não uma definição de quem sou.'}</p>` + tabs('retrato', view || '', [['', 'Retrato'], ['conexoes', 'Conexões'], ['pdf', 'Exportar PDF']]);
  if (view === 'conexoes') return h + `<section class="stack"><h3>Conexões que talvez eu ainda não tenha percebido</h3><p class="small">São possibilidades, geradas neste aparelho a partir das suas respostas. Você decide se fazem sentido.</p>${conns.length ? conns.map(c => connectionCard(c, c.stale)).join('') : early('Quando respostas de atividades diferentes conversarem entre si, as conexões aparecem aqui.')}</section>`;
  if (view === 'pdf') { const off = G('ret.pdfoff', []);
    const opts = [...secs.map(s => [s.id, s.title]), ...(conns.length ? [['conexoes', 'Conexões e meus comentários']] : []), ...(RET_Q.some(([k]) => txt('ret.' + k)) ? [['reflexoes', 'Minhas reflexões sobre o retrato']] : [])];
    return h + `<section class="stack"><p>Escolho o que entra. O arquivo é criado neste aparelho e <b>nada é enviado automaticamente</b>. Se eu quiser, posso compartilhar com minha psicóloga.</p>${opts.length ? `<div class="card">${opts.map(([id, t]) => `<label class="check"><input type="checkbox" data-pdf="${id}" ${off.includes(id) ? '' : 'checked'}> ${esc(t)}</label>`).join('')}</div><button class="btn primary" data-act="pdf">Criar PDF</button><div id="pdfout" class="row" aria-live="polite"></div>` : early('Ainda não há respostas para exportar.')}</section>`; }
  return h + `<section class="stack">${!secs.length ? early() : secs.map(s => `<div class="card stack"><h3>${s.title}</h3>${s.blocks.map(blockHtml).join('')}</div>`).join('')}
    <button class="card tile blue" data-go="retrato/conexoes" style="width:100%"><strong>Conexões que talvez eu ainda não tenha percebido</strong><span class="small muted">${conns.length ? 'Há conexões para olhar, confirmar ou corrigir.' : 'Elas aparecem quando houver respostas que as sustentem.'}</span></button>
    <div class="card teal stack">${RET_Q.map(([k, q]) => area('ret.' + k, q)).join('')}</div></section>`;
};

/* ---------- PDF (gerado localmente) ---------- */
const pdfSafe = s => String(s).replace(/→/g, '->').replace(/–|—/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/[^\n\x20-\x7E\xA0-\xFF•]/gu, '').replace(/[ \t]+/g, ' ');
function makePdf(include) {
  const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  let y = 20;
  const need = h => { if (y + h > 280) { doc.addPage(); y = 20; } };
  const text = (s, size = 10.5, color = [30, 40, 60], style = 'normal', x = 18) => {
    doc.setFont('helvetica', style); doc.setFontSize(size);
    for (const line of doc.splitTextToSize(pdfSafe(s), 192 - x)) { need(size * .45); doc.setTextColor(...color); doc.text(line, x, y); y += size * .45; }
    y += 1.5;
  };
  const title = s => { need(22); y += 4; doc.setFillColor(36, 86, 218); doc.rect(18, y - 4.5, 2.5, 6, 'F'); text(s, 13.5, [20, 45, 110], 'bold', 23); y += 1; };
  const bar = (label, v, rgb, suffix, max) => { need(6); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(60, 70, 90); doc.text(pdfSafe(label), 22, y); doc.setFillColor(230, 234, 242); doc.rect(90, y - 3, 90, 3.5, 'F'); doc.setFillColor(...rgb); if (v) doc.rect(90, y - 3, 90 * v / max, 3.5, 'F'); doc.text(suffix, 183, y); y += 5.5; };
  text('Minha vida também', 22, [16, 21, 34], 'bold');
  text('Meu retrato pessoal - ' + new Date().toLocaleDateString('pt-BR'), 11, [80, 90, 110]);
  text('Registro de reflexões pessoais. Não é diagnóstico, teste ou avaliação, e não define quem eu sou.', 9, [100, 110, 130], 'italic');
  for (const s of portrait().filter(s => s.blocks.length && include.includes(s.id))) {
    title(s.title);
    for (const b of s.blocks) {
      if (b.t === 'chips') { text(b.title + ':', 10, [80, 90, 110], 'bold'); text(b.items.join('  •  ')); }
      if (b.t === 'qa') b.items.forEach(x => { text(x.q, 9.5, [80, 90, 110], 'bold'); text(x.a); });
      if (b.t === 'notes') b.items.forEach(x => text(x, 10, [30, 60, 120], 'italic'));
      if (b.t === 'bars') b.items.forEach(v => { need(14); text(v.label, 10, [30, 40, 60], 'bold'); bar('Importância', v.imp, [45, 170, 165], String(v.imp), 10); bar('Presença atual', v.pres, [215, 160, 50], String(v.pres), 10); });
      if (b.t === 'donuts') for (const yr of [2026, 2027]) { text(yr === 2026 ? 'Onde coloquei meu tempo em 2026 (percepção aproximada)' : 'Como gostaria de distribuir em 2027 (possibilidade)', 10, [30, 40, 60], 'bold'); timeCats().filter(c => pct(yr, c.id)).forEach(c => bar(c.label, pct(yr, c.id), yr === 2026 ? [45, 170, 165] : [215, 160, 50], pct(yr, c.id) + '%', 100)); if (total(yr) !== 100) text('Distribuído até agora: ' + total(yr) + '%', 8.5, [100, 110, 130]); }
      if (b.t === 'stars') { const i = withStatus('int', 'faco', 'gosto', 'curio'); if (i.length) { text('Interesses na constelação:', 10, [80, 90, 110], 'bold'); text(i.map(x => x.label).join('  •  ')); } }
    }
  }
  if (include.includes('conexoes')) { title('Conexões e meus comentários'); allConnections().forEach(c => { text(c.title, 11, [20, 45, 110], 'bold'); text(c.text); const r = REACT.find(x => x[0] === G(`conn.${c.id}.r`)); if (r) text('Minha resposta: ' + r[1], 10, [30, 40, 60], 'bold'); if (txt(`conn.${c.id}.c`)) text('Meu comentário: ' + txt(`conn.${c.id}.c`), 10, [30, 40, 60], 'italic'); y += 2; }); }
  if (include.includes('reflexoes')) { title('Minhas reflexões sobre o retrato'); RET_Q.forEach(([k, q]) => { if (txt('ret.' + k)) { text(q, 9.5, [80, 90, 110], 'bold'); text(txt('ret.' + k)); } }); }
  return doc.output('blob');
}
