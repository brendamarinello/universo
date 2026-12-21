/* Visualizações em SVG */
const COL = { teal: '#62D9D2', gold: '#F0B94C', coral: '#F28C59', blue: '#5D91FF' };
const polar = (cx, cy, r, i, n, off = 0) => { const a = -Math.PI / 2 + (i + off) * 2 * Math.PI / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
const wrap = (s, max = 14) => { const out = ['']; for (const w of String(s).split(/\s+/)) { const c = out[out.length - 1]; if (c && (c + ' ' + w).length > max) out.push(w); else out[out.length - 1] = c ? c + ' ' + w : w; } return out.slice(0, 3).map(l => l.length > max + 4 ? l.slice(0, max + 3) + '…' : l); };
const label = (x, y, s, size = 12, fill = '#fff', max = 14) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}">${wrap(s, max).map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.15 : 0}">${esc(l)}</tspan>`).join('')}</text>`;
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/* estrelas: uma para cada descoberta registrada. Nada representa "falta". */
function discoveries() {
  return Object.entries(Store.all()).filter(([k, v]) => v !== '' && v !== false && !(Array.isArray(v) && !v.length)
    && !/^(meta|draft|custom|conn|time\.(hidden|ren)|ret|perfil)\b/.test(k)).map(([k]) => k);
}
function universe() {
  const colors = ['blue', 'teal', 'gold', 'coral', 'blue', 'teal', 'gold', 'coral', 'blue', 'teal'];
  const has = d => d[3].some(m => G('meta.touched.' + m));
  const keys = discoveries().slice(0, 140);
  const stars = keys.map((k, i) => { const h = hash(k), a = (h % 628) / 100, r = 70 + ((h >>> 9) % 135); const c = Object.values(COL)[h % 4];
    return `<circle class="tw" style="animation-delay:${(h % 40) / 10}s" cx="${(220 + r * Math.cos(a)).toFixed(1)}" cy="${(225 + r * Math.sin(a)).toFixed(1)}" r="${1.4 + (h % 3) * .7}" fill="${c}"/>`; }).join('');
  const pts = DIMS.map((d, i) => polar(220, 225, 162, i, DIMS.length));
  const links = pts.map(([x, y], i) => has(DIMS[i]) && has(DIMS[(i + 1) % 10]) ? `<line x1="${x}" y1="${y}" x2="${pts[(i + 1) % 10][0]}" y2="${pts[(i + 1) % 10][1]}" stroke="#F0B94C" stroke-width="1.5" stroke-dasharray="3 5"/>` : '').join('');
  return `<svg class="universe" viewBox="-12 14 464 436" role="group" aria-label="Meu universo pessoal, comigo no centro">
    <defs><radialGradient id="core"><stop offset="0" stop-color="#5D91FF"/><stop offset="1" stop-color="#2456DA"/></radialGradient></defs>
    <g fill="none" stroke="#34496b"><circle cx="220" cy="225" r="162"/><circle cx="220" cy="225" r="112"/><circle cx="220" cy="225" r="66"/>
    ${pts.map(([x, y]) => `<line x1="220" y1="225" x2="${x}" y2="${y}"/>`).join('')}</g>
    <ellipse cx="220" cy="225" rx="200" ry="78" fill="none" stroke="#62D9D2" stroke-opacity=".18" transform="rotate(-24 220 225)"/>
    ${links}${stars}
    <circle cx="220" cy="225" r="55" fill="none" stroke="#62D9D2" stroke-width="1.5"/><circle cx="220" cy="225" r="47" fill="url(#core)"/>
    <text x="220" y="234" text-anchor="middle" font-size="${myName().length > 7 ? 17 : 27}" fill="#fff" style="font-family:Fraunces,Georgia,serif">${esc(myName())}</text>
    ${DIMS.map((d, i) => { const [x, y] = pts[i], c = COL[colors[i]], on = has(d); const ly = i === 0 ? y - 26 : y + 33;
      return `<g class="node" role="button" tabindex="0" data-go="dim/${d[0]}" aria-label="${d[2]}"><circle class="halo" cx="${x}" cy="${y}" r="24" fill="${c}" fill-opacity="${on ? .32 : .16}"/><circle cx="${x}" cy="${y}" r="${on ? 11 : 9}" fill="${c}"/>${on ? `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="${c}"/>` : ''}<text x="${x}" y="${ly + 4}" text-anchor="middle" font-size="13.5" font-weight="600" fill="#fff" stroke="#101522" stroke-width="4" paint-order="stroke">${d[1]}</text></g>`; }).join('')}
  </svg>`;
}

/* rede em anéis, usada no mapa de identidade e na constelação */
function orbitMap(center, nodes, aria) {
  if (!nodes.length) return '';
  const rings = []; let rest = nodes.slice(), r = 112, cap = 8;
  while (rest.length) { rings.push({ r, items: rest.splice(0, cap) }); r += 82; cap += 5; }
  const R = rings[rings.length - 1].r + 58;
  let lines = '', dots = '';
  rings.forEach((ring, ri) => ring.items.forEach((n, i) => {
    const [x, y] = polar(0, 0, ring.r, i, ring.items.length, ri * .5);
    lines += `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="${n.color}" stroke-opacity=".35" ${n.dash ? 'stroke-dasharray="4 5"' : ''}/>`;
    dots += `<circle cx="${x}" cy="${y}" r="17" fill="${n.color}" fill-opacity=".18"/><circle cx="${x}" cy="${y}" r="7" fill="${n.color}"/>${label(x, y + 30, n.label, 13)}`;
  }));
  return `<svg viewBox="${-R} ${-R} ${2 * R} ${2 * R + 16}" style="width:100%;max-width:${Math.min(2 * R, 640)}px;display:block;margin:0 auto" role="img" aria-label="${esc(aria + ': ' + nodes.map(n => n.label).join(', '))}">
    ${rings.map(g => `<circle r="${g.r}" fill="none" stroke="#34496b"/>`).join('')}${lines}<circle r="46" fill="#2456DA" stroke="#62D9D2" stroke-width="2"/>
    <text y="7" text-anchor="middle" font-size="${center.length > 6 ? 15 : 22}" fill="#fff" style="font-family:Fraunces,Georgia,serif">${esc(center)}</text>${dots}</svg>`;
}
const identityMap = () => { const r = withStatus('id', 'rec'), e = withStatus('id', 'exp'); if (!r.length && !e.length) return '';
  return `<div class="card stack">${r.length ? `<div><h4 style="color:var(--teal)">Reconheço em mim</h4><div class="tags" style="margin-top:8px">${r.map(i => `<span class="chip teal">${esc(i.label)}</span>`).join('')}</div></div>` : ''}${e.length ? `<div><h4 style="color:var(--gold)">Gostaria de explorar</h4><div class="tags" style="margin-top:8px">${e.map(i => `<span class="chip gold">${esc(i.label)}</span>`).join('')}</div></div>` : ''}</div>`; };
const valueStars = () => `<div class="card"><div class="tags">${selValues().map((v, i) => `<span class="chip ${['teal', 'blue', 'gold', 'coral'][i % 4]}">${esc(v.label)}</span>`).join('')}</div></div>`;
const fullStars = () => orbitMap('Eu', [...selValues().map(v => ({ label: v.label, color: COL.teal })), ...withStatus('int', 'faco', 'gosto', 'curio').map(i => ({ label: i.label, color: COL.gold, dash: true }))], 'Constelação de valores e interesses');

function donut(year) {
  const cats = timeCats(); let a = 0; const C = 2 * Math.PI * 70; let segs = '';
  cats.forEach((c, i) => { const v = pct(year, c.id) || 0; if (!v) return;
    segs += `<circle cx="100" cy="100" r="70" fill="none" stroke="${TIME_COLORS[i % 12]}" stroke-width="34" stroke-dasharray="${C * v / 100} ${C}" transform="rotate(${-90 + 3.6 * a} 100 100)"><title>${esc(c.label)}: ${v}%</title></circle>`; a += v; });
  return `<figure class="center"><svg viewBox="0 0 200 200" role="img" aria-label="Distribuição de ${year}: ${esc(cats.filter(c => pct(year, c.id)).map(c => c.label + ' ' + pct(year, c.id) + '%').join(', ') || 'ainda sem valores')}">
    <circle cx="100" cy="100" r="70" fill="none" stroke="#26395a" stroke-width="34"/>${segs}
    <text x="100" y="103" text-anchor="middle" font-size="30" fill="#fff" style="font-family:Fraunces,Georgia,serif">${year}</text><text x="100" y="122" text-anchor="middle" font-size="12" fill="#C3D4F2">${total(year)}%</text></svg>
    <figcaption class="small muted">${year === 2026 ? 'Onde coloquei meu tempo' : 'Como gostaria de distribuir'}</figcaption></figure>`;
}
const donuts = () => {
  const used = timeCats().map((c, i) => ({ c, i })).filter(({ c }) => pct(2026, c.id) || pct(2027, c.id));
  return `<div class="pair">${donut(2026)}${donut(2027)}</div>${used.length ? `<div class="legend"><div class="row between small muted" style="border:0"><span>Categoria</span><b>2026 → 2027</b></div>${used.map(({ c, i }) => `<div class="row between"><span><span class="sw" style="background:${TIME_COLORS[i % 12]}"></span>${esc(c.label)}</span><b>${pct(2026, c.id) === null ? '–' : pct(2026, c.id) + '%'} → ${pct(2027, c.id) === null ? '–' : pct(2027, c.id) + '%'}</b></div>`).join('')}</div>` : ''}`;
};
function vvChart() {
  const items = vvItems().filter(v => G(`vv.${v.id}.imp`, null) !== null || G(`vv.${v.id}.pres`, null) !== null);
  if (!items.length) return '';
  const bar = (v, c, n) => v === null ? `<p class="small muted">${n}: sem resposta</p>` : `<div class="row between small"><span>${n}</span><b>${v}</b></div><div class="bar" role="img" aria-label="${n}: ${v} de 10"><i style="width:${v * 10}%;background:${c}"></i></div>`;
  return `<div class="grid wide">${items.map(v => `<div class="card"><h3>${esc(v.label)}</h3>${bar(G(`vv.${v.id}.imp`, null), COL.teal, 'Importância')}${bar(G(`vv.${v.id}.pres`, null), COL.gold, 'Presença atual')}</div>`).join('')}</div>`;
}

/* ---------- constelação de descobertas (Meu retrato) ---------- */
const STAR_T = [['val', 'Valores', '#62D9D2', 'Valor'], ['int', 'Interesses', '#F0B94C', 'Interesse'], ['id', 'Características', '#7FA6FF', 'Característica'], ['des', 'Desejos', '#F28C59', 'Desejo'], ['pos', 'Possibilidades', '#C9A7FF', 'Possibilidade']];
let STARS = [];
function starNodes() {
  const n = [], intSt = Object.fromEntries(INT_OPTS), idSt = Object.fromEntries(PART_OPTS);
  selValues().forEach(v => n.push({ t: 'val', label: v.label, desc: txt(`val.${v.id}.q1`) || v.desc, tags: v.tags }));
  withStatus('int', 'faco', 'gosto', 'curio').forEach(i => n.push({ t: 'int', label: i.label, desc: intSt[G('int.' + i.id)], tags: i.tags }));
  withStatus('id', 'rec', 'exp').forEach(i => n.push({ t: 'id', label: i.label, desc: idSt[G('id.' + i.id)], tags: i.tags }));
  cardAnswers().filter(c => c.a).forEach(c => n.push({ t: 'des', label: c.title, desc: c.a, tags: themesIn(c.a) }));
  answers('fut').filter(x => x.a).forEach(x => n.push({ t: 'pos', label: x.q, desc: x.a, tags: themesIn(x.a) }));
  return n;
}
function constellation() {
  const nodes = starNodes(); STARS = nodes;
  if (!nodes.length) return '';
  const W = 340, H = 340, cx = W / 2, cy = H / 2, types = STAR_T.filter(([t]) => nodes.some(x => x.t === t));
  const span = 2 * Math.PI / types.length;
  types.forEach(([t], ti) => {
    const list = nodes.filter(x => x.t === t), a0 = -Math.PI / 2 + ti * span + span * .12, a1 = a0 + span * .76;
    list.forEach((x, i) => { const k = list.length === 1 ? .5 : i / (list.length - 1), ang = a0 + (a1 - a0) * k, r = 70 + (i % 3) * 30 + (list.length > 9 ? (i % 2) * 8 : 0);
      x.x = cx + Math.cos(ang) * r; x.y = cy + Math.sin(ang) * r; });
  });
  let lines = '', cnt = 0;
  for (let i = 0; i < nodes.length && cnt < 40; i++) for (let j = i + 1; j < nodes.length && cnt < 40; j++)
    if (nodes[i].t !== nodes[j].t && nodes[i].tags.some(t => nodes[j].tags.includes(t))) { (nodes[i].links = nodes[i].links || []).push(j); (nodes[j].links = nodes[j].links || []).push(i);
      lines += `<line x1="${nodes[i].x.toFixed(1)}" y1="${nodes[i].y.toFixed(1)}" x2="${nodes[j].x.toFixed(1)}" y2="${nodes[j].y.toFixed(1)}" stroke="#F0B94C" stroke-opacity=".28" stroke-width="1.2"/>`; cnt++; }
  const col = t => STAR_T.find(x => x[0] === t)[2];
  const dots = nodes.map((x, i) => `<g class="star" data-star="${i}" role="button" tabindex="0" aria-label="${esc(STAR_T.find(s => s[0] === x.t)[3] + ': ' + x.label)}"><circle class="hit" cx="${x.x.toFixed(1)}" cy="${x.y.toFixed(1)}" r="17"/><circle class="dot" cx="${x.x.toFixed(1)}" cy="${x.y.toFixed(1)}" r="${x.links ? 8 : 6.5}" fill="${col(x.t)}"/></g>`).join('');
  return `<div class="const"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Constelação das suas descobertas">
    <circle cx="${cx}" cy="${cy}" r="140" fill="none" stroke="#ffffff10"/><circle cx="${cx}" cy="${cy}" r="90" fill="none" stroke="#ffffff0c"/>
    ${lines}<circle cx="${cx}" cy="${cy}" r="34" fill="#2456DA"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="${myName().length > 7 ? 13 : 18}" fill="#fff" style="font-family:Fraunces,Georgia,serif">${esc(myName())}</text>${dots}</svg>
    <div class="starinfo" id="starinfo" aria-live="polite"><span class="small muted">Toque em uma estrela para ver o que ela representa.</span></div>
    <div class="keys">${types.map(([t, l, c]) => `<span><i style="background:${c}"></i>${l} (${nodes.filter(x => x.t === t).length})</span>`).join('')}${cnt ? '<span><i style="background:#F0B94C;border-radius:2px;height:2px;width:14px"></i>Conexões entre respostas</span>' : ''}</div></div>`;
}
function starInfo(i) {
  const x = STARS[i]; if (!x) return '';
  const typ = STAR_T.find(s => s[0] === x.t)[3];
  const ln = (x.links || []).map(j => STARS[j].label);
  return `<p class="small" style="color:${STAR_T.find(s => s[0] === x.t)[2]};font-weight:700">${esc(typ)}</p><b>${esc(x.label)}</b>${x.desc ? `<p class="small" style="margin-top:4px">${esc(clip(String(x.desc), 220))}</p>` : ''}${ln.length ? `<p class="small" style="margin-top:6px">Conecta-se com: ${esc(list(ln.slice(0, 5)))}</p>` : ''}`;
}
