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
const identityMap = () => orbitMap(myName(), [...withStatus('id', 'rec').map(i => ({ label: i.label, color: COL.teal })), ...withStatus('id', 'exp').map(i => ({ label: i.label, color: COL.gold, dash: true }))], 'Mapa de identidade');
const valueStars = () => orbitMap('Valores', selValues().map((v, i) => ({ label: v.label, color: [COL.teal, COL.blue, COL.gold, COL.coral][i % 4] })), 'Constelação de valores');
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
  return `<div class="pair">${donut(2026)}${donut(2027)}</div>${used.length ? `<div class="stack small">${used.map(({ c, i }) => `<div class="row between"><span><span class="sw" style="background:${TIME_COLORS[i % 12]}"></span>${esc(c.label)}</span><span>${pct(2026, c.id) === null ? '–' : pct(2026, c.id) + '%'} → ${pct(2027, c.id) === null ? '–' : pct(2027, c.id) + '%'}</span></div>`).join('')}</div>` : ''}`;
};
function vvChart() {
  const items = vvItems().filter(v => G(`vv.${v.id}.imp`, null) !== null || G(`vv.${v.id}.pres`, null) !== null);
  if (!items.length) return '';
  const bar = (v, c, n) => v === null ? `<p class="small muted">${n}: sem resposta</p>` : `<div class="row between small"><span>${n}</span><b>${v}</b></div><div class="bar" role="img" aria-label="${n}: ${v} de 10"><i style="width:${v * 10}%;background:${c}"></i></div>`;
  return `<div class="grid wide">${items.map(v => `<div class="card"><h3>${esc(v.label)}</h3>${bar(G(`vv.${v.id}.imp`, null), COL.teal, 'Importância')}${bar(G(`vv.${v.id}.pres`, null), COL.gold, 'Presença atual')}</div>`).join('')}</div>`;
}
