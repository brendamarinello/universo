/* Navegação, eventos, dados e inicialização */
let route = 'inicio', info = {}, pendingRestore = null, statusNow = '';
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const PRIVACY = 'Suas respostas ficam salvas neste navegador e dispositivo. Limpar os dados do navegador, utilizar navegação privada ou trocar de aparelho pode resultar na perda ou indisponibilidade das respostas. Você pode realizar um backup para preservá-las.';
const URGENT = 'Este aplicativo não é monitorado em tempo real, não é canal de atendimento emergencial e não substitui o acompanhamento psicológico. Em uma urgência, procure um serviço de emergência (SAMU 192) ou o CVV (188).';

const tile = (go, icon, title, sub, cls = '') => `<button class="card tile ${cls}" data-go="${go}"><span class="ic" aria-hidden="true">${icon}</span><span><strong>${title}</strong>${sub ? `<br><span class="small muted">${sub}</span>` : ''}</span></button>`;
const modTile = m => tile(m, MODULES[m][1], MODULES[m][0], MODULES[m][2], G('meta.touched.' + m) ? 'teal' : '');

V_.inicio = () => {
  const last = G('meta.last'), has = discoveries().length > 0;
  return `<div class="center"><p class="eyebrow">Meu universo pessoal</p>${universe()}<h1>Minha vida também.</h1><p>Quem sou, o que valorizo e o que ainda gostaria de descobrir.</p>
    <div class="row center" style="margin-top:18px"><button class="btn primary" data-go="descobrir">Explorar meu universo</button>${has && last ? `<button class="btn" data-go="${esc(last)}">Continuar minhas descobertas</button>` : ''}</div>
    <p class="small" style="margin-top:14px">“No meu tempo, sem respostas certas ou erradas.”</p></div>
    ${!txt('perfil.nome') ? `<section>${nameForm()}</section>` : ''}
    ${isIOS && !standalone() ? `<section class="card gold stack"><h3>Antes de começar, no iPhone</h3><p class="small">Para guardar melhor as respostas, toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>, e use sempre o ícone criado. O ícone e o Safari guardam dados separados.${has ? ' Como já há respostas aqui, faça um backup antes e restaure pelo ícone.' : ''}</p>${has ? '<button class="btn" data-go="dados">Fazer backup</button>' : ''}</section>` : ''}
    <section class="grid">${GROUPS.map(([id, t, ic], i) => tile('grupo/' + id, ic, t, '', ['blue', 'gold', 'teal', 'coral'][i])).join('')}</section>
    <section><button class="btn" data-go="retrato" style="width:100%">✧ Meu retrato pessoal</button></section>
    <p class="small center" style="margin-top:22px">${PRIVACY}</p>`;
};
V_.descobrir = () => `<h2>Por onde quero olhar hoje?</h2><p>Qualquer caminho serve. Posso entrar, sair e voltar.</p><section class="grid wide">${GROUPS.map(([id, t, ic, , q], i) => tile('grupo/' + id, ic, t, q, ['blue', 'gold', 'teal', 'coral'][i])).join('')}</section>`;
V_.grupo = ([id]) => { const g = GROUPS.find(x => x[0] === id) || GROUPS[0]; return `<p class="eyebrow">${g[1]}</p><h2>${g[4]}</h2><section class="grid wide">${g[3].map(modTile).join('')}</section>${g[0] === 'desejo' ? `<section>${closing()}</section>` : ''}`; };
V_.dim = ([id]) => { const d = DIMS.find(x => x[0] === id) || DIMS[0]; return `<p class="eyebrow">Dimensão do meu universo</p><h2>${d[2]}</h2><section class="grid wide">${d[3].map(modTile).join('')}</section>`; };

V_.dados = () => `<h2>Meus dados</h2><p>${PRIVACY}</p><p style="margin-top:10px">Não há senha: outras pessoas com acesso a este mesmo navegador podem ver as respostas. Nada é sincronizado entre aparelhos.</p>
  <section>${nameForm()}</section>
  <section class="card stack"><h3>Fazer backup</h3><p class="small">Cria um arquivo com todas as respostas. Ele contém informações pessoais: guarde em um lugar só seu.</p><button class="btn primary" data-act="backup">Criar backup completo</button><div id="bkout" class="row" aria-live="polite"></div></section>
  <section class="card stack"><h3>Restaurar um backup</h3><label for="file">Escolher arquivo de backup</label><input type="file" id="file" accept=".json,application/json"><div id="restore" class="stack" aria-live="polite"></div></section>
  <section class="card stack"><h3>Cópias de recuperação deste aparelho</h3><div id="copies" class="stack"><p class="small">Procurando…</p></div></section>
  <section class="card stack"><h3>Privacidade</h3><p class="small">Sem cadastro, rastreadores ou análise de uso. As respostas não são enviadas a nenhum servidor nem a serviços de inteligência artificial. ${URGENT}</p></section>
  <section style="margin-top:60px"><button class="link" data-go="apagar">Apagar todas as respostas…</button></section>`;
V_.apagar = () => `<h2>Apagar todas as respostas</h2><section class="card coral stack"><p>Isso remove respostas, comentários e cópias de recuperação deste aparelho. Não há como desfazer sem um arquivo de backup.</p><button class="btn" data-act="backup">Fazer um backup antes</button><div id="bkout" class="row"></div>
  <label for="confirm">Para confirmar, escreva APAGAR</label><input type="text" id="confirm" autocomplete="off" autocapitalize="characters"><button class="btn danger" id="wipe" data-act="wipe" disabled>Apagar definitivamente</button><button class="btn primary" data-go="dados">Cancelar e manter tudo</button></section>`;

/* ---------- arquivos ---------- */
function offerFile(box, blob, name) {
  const url = URL.createObjectURL(blob);
  box.innerHTML = `<a class="btn primary" download="${name}" href="${url}">Baixar ${name}</a>`;
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Salvar em Arquivos ou compartilhar';
    b.onclick = () => navigator.share({ files: [file] }).catch(() => {}); box.appendChild(b);
  }
}
const backupInto = box => offerFile(box, new Blob([JSON.stringify(Store.export(), null, 1)], { type: 'application/json' }), `minha-vida-backup-${new Date().toISOString().slice(0, 10)}.json`);

async function showCopies() {
  const box = $('#copies'); if (!box) return;
  const l = await Store.copies();
  box.innerHTML = l.length ? l.map((c, i) => `<div class="row between"><span class="small">${new Date(c.at).toLocaleString('pt-BR')} · ${c.kind === 'pre' ? 'antes de uma restauração' : 'cópia automática'}</span><button class="btn" data-act="copy" data-i="${i}">Ver</button></div>`).join('') + '<div id="copyask"></div>' : '<p class="small">Ainda não há cópias anteriores. Elas são criadas automaticamente ao longo do uso.</p>';
}
function askRestore(box, state, when) {
  pendingRestore = state;
  const n = Object.values(state.d).filter(e => e.v !== null && e.v !== '' && e.v !== false).length;
  box.innerHTML = `<p>Cópia válida de ${esc(when)}, com ${n} registros. Restaurar <b>substitui</b> as respostas atuais.</p><button class="btn" data-act="backup2">Antes, fazer backup do que está aqui</button><div id="bk2" class="row"></div><div class="row"><button class="btn primary" data-act="restore">Substituir pelas respostas desta cópia</button><button class="btn ghost" data-act="cancel">Cancelar</button></div>`;
}

/* ---------- render ---------- */
function render(keep) {
  const [name, ...rest] = route.split('/');
  const view = V_[name] || V_.inicio;
  const focused = keep && document.activeElement, sel = focused && focused.dataset ? { ...focused.dataset } : null, y = scrollY;
  const open = keep ? [...document.querySelectorAll('main details')].map(d => d.open) : [];
  const main = $('main');
  main.style.animation = keep ? 'none' : '';
  let banner = '';
  if (info.locked) banner = '<div class="banner">Estas respostas foram salvas por uma versão mais nova do aplicativo. Para não perder nada, a edição está pausada. Atualize a página.</div>';
  else if (!info.available) banner = '<div class="banner"><b>Não é possível salvar neste navegador.</b> O armazenamento está indisponível (por exemplo, navegação privada ou bloqueio). O que você escrever pode se perder ao fechar. <button class="link" data-go="dados">Exportar respostas agora</button></div>';
  else if (info.recovered) banner = '<div class="banner">Recuperei uma cópia anterior das suas respostas. Vale conferir.</div>';
  main.innerHTML = banner + view(rest);
  if (keep) {
    main.querySelectorAll('details').forEach((d, i) => { if (open[i]) d.open = true; });
    scrollTo(0, y);
    if (sel && sel.act) { const el = [...main.querySelectorAll('[data-act]')].find(e => JSON.stringify({ ...e.dataset }) === JSON.stringify(sel)); el && el.focus({ preventScroll: true }); }
  }
  $('#back').style.visibility = name === 'inicio' ? 'hidden' : 'visible';
  const nav = { inicio: 'inicio', retrato: 'retrato', dados: 'dados', apagar: 'dados' }[name] || 'descobrir';
  document.querySelectorAll('nav button').forEach(b => b.dataset.go === nav ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (name === 'dados') showCopies();
  if (name === 'retrato' && rest[0] === 'conexoes') connections().forEach(c => { if (reacted(c.id)) snap(c.id, c); });
}
/* guarda o texto da devolutiva que ela comentou */
function snap(id, c) { c = c || connections().find(x => x.id === id); if (!c) return; const s = { title: c.title, text: c.text, question: c.question }; if (JSON.stringify(G(`conn.${id}.snap`)) !== JSON.stringify(s)) Store.set(`conn.${id}.snap`, s, true); }

const ACTIVITY = new Set(Object.keys(MODULES));
function go(to) {
  route = to;
  if (location.hash !== '#' + to) history.pushState(null, '', '#' + to);
  remember(); render(); scrollTo(0, 0);
}
function remember() {
  const name = route.split('/')[0];
  if (ACTIVITY.has(name)) { if (G('meta.last') !== route) Store.set('meta.last', route, true); if (!G('meta.visited.' + name)) Store.set('meta.visited.' + name, true, true); }
}
function touch() { const n = route.split('/')[0]; if (ACTIVITY.has(n) && !G('meta.touched.' + n)) Store.set('meta.touched.' + n, true, true); }
function answer(k, v) { Store.set(k, v); if (!/^(draft|ret|conn)\./.test(k)) { touch(); remember(); } }

function setPct(k, year, raw) {
  const id = k.split('.')[2];
  let v = raw === '' ? null : Math.round(Math.min(100, Math.max(0, +raw || 0)));
  if (v !== null) v = Math.min(v, Math.max(0, 100 - (total(year) - (pct(year, id) || 0))));   // nunca passa de 100%
  answer(k, v);
  document.querySelectorAll(`[data-pct="${k}"]`).forEach(el => { if (el.type === 'range') el.value = v ?? 0; else if (el !== document.activeElement || (v !== null && +el.value !== v)) el.value = v ?? ''; });
  $('#donuts').innerHTML = donuts(); $('#remain').textContent = timeStatus(+year);
}

document.addEventListener('click', async e => {
  const g = e.target.closest('[data-go]');
  if (g) return go(g.dataset.go);
  const b = e.target.closest('[data-act]'); if (!b) return;
  const { act, k, v, n, id, kind } = b.dataset;
  if (act === 'back') return history.length > 1 ? history.back() : go('inicio');
  if (act === 'one') { const val = n !== undefined ? +n : v; answer(k, G(k, null) === val ? null : val); return render(true); }
  if (act === 'toggle') { answer(k, !G(k)); return render(true); }
  if (act === 'multi') { let a = G(k, []).slice(); a = a.includes(v) ? a.filter(x => x !== v) : [...a, v];
    if (a.includes(v) && (v === 'nenhuma' || v === 'ns') && k === 'dif.sel') a = [v]; else if (k === 'dif.sel' && v !== 'nenhuma' && v !== 'ns') a = a.filter(x => x !== 'nenhuma' && x !== 'ns');
    answer(k, a); return render(true); }
  if (act === 'react') { answer(`conn.${id}.r`, G(`conn.${id}.r`) === v ? null : v); snap(id); return render(true); }
  if (act === 'del') { Store.set('custom.' + kind, G('custom.' + kind, []).filter(c => c.id !== id)); return render(true); }   // a resposta continua guardada
  if (act === 'delcat') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Confirmar'; return; } answer('time.hidden', [...G('time.hidden', []), id]); return render(true); }
  if (act === 'restorecats') { answer('time.hidden', []); return render(true); }
  if (act === 'step') { const id_ = k.split('.')[2]; return setPct(k, +b.dataset.year, (pct(+b.dataset.year, id_) || 0) + +b.dataset.d); }
  if (act === 'backup') return backupInto($('#bkout'));
  if (act === 'backup2') return backupInto($('#bk2'));
  if (act === 'copy') { const c = (await Store.copies())[+b.dataset.i]; return c && askRestore($('#copyask'), c.state, new Date(c.at).toLocaleString('pt-BR')); }
  if (act === 'cancel') { pendingRestore = null; return render(true); }
  if (act === 'restore' && pendingRestore) { const ok = await Store.replace(pendingRestore); pendingRestore = null; info.recovered = false; go('inicio'); if (!ok) alert('Não foi possível salvar a restauração. Faça um backup antes de fechar.'); return; }
  if (act === 'pdf') { const inc = [...document.querySelectorAll('[data-pdf]:checked')].map(x => x.dataset.pdf); const out = $('#pdfout');
    if (!inc.length) return out.textContent = 'Escolha ao menos uma parte.';
    try { offerFile(out, makePdf(inc), 'meu-retrato-pessoal.pdf'); } catch (err) { out.textContent = 'Não foi possível criar o PDF neste navegador.'; } return; }
  if (act === 'wipe') { const ok = await Store.wipe(); info.recovered = false; go('inicio'); if (!ok) alert('Parte dos dados pode não ter sido apagada. Limpe os dados do site nos ajustes do navegador.'); }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'confirm') return $('#wipe').disabled = t.value.trim().toUpperCase() !== 'APAGAR';
  if (t.dataset.pct) { if (t.type === 'number' && t.value === '' && t.validity.badInput) return; return setPct(t.dataset.pct, +t.dataset.year, t.value); }
  if (t.dataset.ren) return answer('time.ren', { ...G('time.ren', {}), [t.dataset.ren]: t.value.trim() || null });
  if (t.dataset.k) { answer(t.dataset.k, t.value); const c = t.dataset.k.match(/^conn\.(.+)\.c$/); if (c) snap(c[1]); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.pdf) { const off = new Set(G('ret.pdfoff', [])); t.checked ? off.delete(t.dataset.pdf) : off.add(t.dataset.pdf); return Store.set('ret.pdfoff', [...off]); }
  if (t.id === 'file' && t.files[0]) {
    const box = $('#restore'); let obj;
    try { if (t.files[0].size > 5e6) throw 0; obj = JSON.parse(await t.files[0].text()); } catch (err) { obj = null; }
    const problem = Store.check(obj); t.value = '';
    if (problem) return box.innerHTML = `<p class="banner">${problem} Nada foi alterado.</p>`;
    askRestore(box, obj.state, new Date(obj.exportedAt).toLocaleString('pt-BR'));
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.matches('[data-name]')) { Store.set('perfil.nome', $('#nome', e.target).value.trim()); return render(); }
  const kind = e.target.dataset.add; if (!kind) return;
  const input = $('input', e.target), label = input.value.trim(); if (!label) return;
  const item = { id: uid(), label };
  answer('custom.' + kind, [...G('custom.' + kind, []), item]);
  Store.set('draft.' + kind, '', true);
  if (kind === 'val') answer(`val.${item.id}.sel`, true);
  if (kind === 'area') answer('area.' + item.id, true);
  if (kind === 'dif') answer('dif.sel', [...G('dif.sel', []).filter(x => x !== 'nenhuma' && x !== 'ns'), item.id]);
  /* leva à tela onde o novo item aparece */
  const paged = { int: ['interesses', 3], id: ['partes', 3], en: ['energia', 2], ch: ['escolhas', 1] }[kind];
  if (paged) go(`${paged[0]}/${Math.ceil(ITEMS[kind]().length / paged[1]) - 1}`); else render(true);
});
document.addEventListener('keydown', e => { const n = e.target.closest && e.target.closest('g[data-go]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(n.dataset.go); } });
window.addEventListener('popstate', () => { route = location.hash.slice(1) || 'inicio'; if (route.startsWith('nome=')) route = 'inicio'; render(); scrollTo(0, 0); });

function status(s) {
  const el = $('#status'); statusNow = s;
  el.textContent = { saving: 'Salvando…', ok: 'Salvo automaticamente', fail: 'Não foi possível salvar' }[s] || '';
  el.className = s === 'fail' ? 'bad' : '';
  if (s === 'fail' && info.available) { info.available = false; render(true); }
}
(async () => {
  Store.listen(status, () => { const a = document.activeElement; if (!a || !/TEXTAREA|INPUT/.test(a.tagName)) render(true); });
  try { info = await Store.load(); } catch (e) { info = { available: false }; }
  route = location.hash.slice(1) || 'inicio';
  if (route.startsWith('nome=')) {   // o nome vem no link; o trecho após # não é enviado a nenhum servidor
    let n = ''; try { n = decodeURIComponent(route.slice(5)).trim().slice(0, 14); } catch (e) {}
    if (n && !txt('perfil.nome')) Store.set('perfil.nome', n, true);
    route = 'inicio';
  }
  render();
  if ('serviceWorker' in navigator && window.isSecureContext && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
