const fmt = new Intl.NumberFormat('fr-FR');
const money = x => x == null ? '—' : `${x.toFixed(3)} $`;
const val = (x, unit='') => x == null ? '—' : `${fmt.format(x)}${unit}`;
const delta = (x, unit='') => x == null ? '—' : `${x > 0 ? '+' : ''}${val(x, unit)}`;
const el = id => document.getElementById(id);

function chart(days) {
  const complete = days.filter(d => d.roster?.cost_usd != null && d.direct?.cost_usd != null);
  if (!complete.length) return;
  let r = 0, n = 0;
  const points = complete.map(d => { r += d.roster.cost_usd; n += d.direct.cost_usd; return { day:d.day, r, n }; });
  const w = 900, h = 240, left = 54, right = 18, top = 20, bottom = 35;
  const max = Math.max(0.01, ...points.flatMap(p => [p.r, p.n])) * 1.1;
  const x = i => left + i * (w-left-right) / Math.max(1, points.length-1);
  const y = v => h-bottom - v/max * (h-top-bottom);
  const line = key => points.map((p,i) => `${x(i)},${y(p[key])}`).join(' ');
  const grid = [0,.5,1].map(t => `<line class="grid" x1="${left}" x2="${w-right}" y1="${y(max*t)}" y2="${y(max*t)}"/><text class="axis" x="2" y="${y(max*t)+4}">${(max*t).toFixed(2)} $</text>`).join('');
  const labels = points.map((p,i) => `<text class="axis" x="${x(i)}" y="${h-9}" text-anchor="middle">J${p.day}</text>`).join('');
  el('chart').innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${grid}<polyline class="line-roster" points="${line('r')}"/><polyline class="line-direct" points="${line('n')}"/>${labels}</svg>`;
}

fetch('./data/public.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(data => {
  const days = data.days || [];
  const paired = days.filter(d => d.roster && d.direct);
  el('days-count').textContent = val(paired.length);
  const sum = (arm, key) => paired.every(d => d[arm][key] != null) ? paired.reduce((s,d) => s+d[arm][key],0) : null;
  const difference = key => { const r=sum('roster',key), n=sum('direct',key); return r==null || n==null ? null : r-n; };
  el('time-delta').textContent = delta(difference('wall_seconds'),' s');
  el('token-delta').textContent = delta(difference('total_tokens'));
  const cost = difference('cost_usd');
  el('cost-delta').textContent = cost == null ? '—' : `${cost > 0 ? '+' : ''}${money(cost)}`;
  el('updated').textContent = `Mis à jour le ${data.updated_at || '—'}`;
  if (days.length) el('rows').innerHTML = days.flatMap(d => ['roster','direct'].map(arm => {
    const m=d[arm] || {};
    return `<tr><td><a href="https://adventofcode.com/2026/day/${d.day}">J${d.day} ↗</a></td><td>${d.difficulty ?? '—'}/5</td><td><span class="tag ${arm}">${arm === 'roster' ? 'Roster' : 'Direct'}</span></td><td>${val(m.wall_seconds,' s')}</td><td>${val(m.total_tokens)}</td><td>${money(m.cost_usd)}</td><td>${m.quality || 'En attente'}</td><td>${m.sarek || '—'}</td></tr>`;
  })).join('');
  chart(days);
}).catch(() => { el('chart').textContent = 'Données indisponibles.'; });
