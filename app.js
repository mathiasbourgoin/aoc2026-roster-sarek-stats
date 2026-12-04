const fmt = new Intl.NumberFormat('fr-FR');
const money = x => x == null ? '—' : `${x.toFixed(3)} $`;
const val = (x, unit='') => x == null ? '—' : `${fmt.format(x)}${unit}`;
const delta = (x, unit='') => x == null ? '—' : `${x > 0 ? '+' : ''}${val(x, unit)}`;
const el = id => document.getElementById(id);
const escapeHtml = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function chart(days, metric) {
  const complete = days.filter(d => d.roster?.[metric] != null && d.direct?.[metric] != null);
  if (!complete.length) { el('chart').textContent = 'Mesures en préparation.'; return; }
  let r = 0, n = 0;
  const points = complete.map(d => { r += d.roster[metric]; n += d.direct[metric]; return { day:d.day, r, n }; });
  const w = 900, h = 240, left = 54, right = 18, top = 20, bottom = 35;
  const max = Math.max(0.01, ...points.flatMap(p => [p.r, p.n])) * 1.1;
  const x = i => left + i * (w-left-right) / Math.max(1, points.length-1);
  const y = v => h-bottom - v/max * (h-top-bottom);
  const line = key => points.map((p,i) => `${x(i)},${y(p[key])}`).join(' ');
  const axisValue = v => metric === 'cost_usd' ? `${v.toFixed(2)} $` : fmt.format(Math.round(v));
  const grid = [0,.5,1].map(t => `<line class="grid" x1="${left}" x2="${w-right}" y1="${y(max*t)}" y2="${y(max*t)}"/><text class="axis" x="2" y="${y(max*t)+4}">${axisValue(max*t)}</text>`).join('');
  const labels = points.map((p,i) => `<text class="axis" x="${x(i)}" y="${h-9}" text-anchor="middle">J${p.day}</text>`).join('');
  const dots = points.map((p,i) => `<circle cx="${x(i)}" cy="${y(p.r)}" r="4" fill="#68e0c3"/><circle cx="${x(i)}" cy="${y(p.n)}" r="4" fill="#f8ad74"/>`).join('');
  el('chart').innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${grid}<polyline class="line-roster" points="${line('r')}"/><polyline class="line-direct" points="${line('n')}"/>${dots}${labels}</svg>`;
}

function difficultyChart(days) {
  const complete = days.filter(d => d.difficulty != null && d.roster?.wall_seconds != null && d.direct?.wall_seconds != null);
  if (!complete.length) { el('difficulty-chart').textContent = 'Mesures en préparation.'; return; }
  const w=900,h=240,left=54,right=18,top=20,bottom=35;
  const max=Math.max(...complete.flatMap(d => [d.roster.wall_seconds,d.direct.wall_seconds]))*1.1;
  const x = difficulty => left+(difficulty-1)*(w-left-right)/4;
  const y = seconds => h-bottom-seconds/max*(h-top-bottom);
  const grid = [0,.5,1].map(t => `<line class="grid" x1="${left}" x2="${w-right}" y1="${y(max*t)}" y2="${y(max*t)}"/><text class="axis" x="2" y="${y(max*t)+4}">${fmt.format(Math.round(max*t))} s</text>`).join('');
  const labels=[1,2,3,4,5].map(d => `<text class="axis" x="${x(d)}" y="${h-9}" text-anchor="middle">${d}/5</text>`).join('');
  const dots=complete.map(d => `<circle cx="${x(d.difficulty)-5}" cy="${y(d.roster.wall_seconds)}" r="5" fill="#68e0c3"><title>Jour ${d.day}, Roster : ${d.roster.wall_seconds} s</title></circle><circle cx="${x(d.difficulty)+5}" cy="${y(d.direct.wall_seconds)}" r="5" fill="#f8ad74"><title>Jour ${d.day}, direct : ${d.direct.wall_seconds} s</title></circle>`).join('');
  el('difficulty-chart').innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${grid}${labels}${dots}</svg>`;
}

fetch('./data/public.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(data => {
  const days = data.days || [];
  const paired = days.filter(d => d.roster && d.direct);
  el('days-count').textContent = val(paired.length);
  const sum = (arm, key) => paired.length > 0 && paired.every(d => d[arm][key] != null) ? paired.reduce((s,d) => s+d[arm][key],0) : null;
  const difference = key => { const r=sum('roster',key), n=sum('direct',key); return r==null || n==null ? null : r-n; };
  el('time-delta').textContent = delta(difference('wall_seconds'),' s');
  el('token-delta').textContent = delta(difference('total_tokens'));
  const cost = difference('cost_usd');
  el('cost-delta').textContent = cost == null ? '—' : `${cost > 0 ? '+' : ''}${money(cost)}`;
  const overhead = days.reduce((sum,d) => sum + (d.evaluation_overhead?.cost_usd || 0), 0);
  const rescue = days.reduce((sum,d) => sum + (d.rescue_overhead?.cost_usd || 0), 0);
  el('evaluation-overhead').textContent = overhead || rescue ? `Évaluation commune : ${money(overhead)} ; rattrapage : ${money(rescue)} estimés. Exclus des écarts entre bras.` : 'Coût de l’évaluation indépendante : en attente.';
  el('updated').textContent = `Mis à jour le ${data.updated_at || '—'}`;
  if (days.length) el('rows').innerHTML = days.flatMap(d => ['roster','direct'].map(arm => {
    const m=d[arm] || {};
    const aoc = m.aoc_validated_parts == null ? '—' : `${m.aoc_validated_parts}/${m.aoc_expected_parts || 2}${m.agent_verified_parts == null ? '' : ` · agent ${m.agent_verified_parts}/${m.aoc_expected_parts || 2}`}`;
    const defects = m.defects?.length ? `<details><summary>${m.defects.length} limite(s)</summary><ul>${m.defects.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></details>` : '';
    const gpuFit = {none:'Nulle',low:'Faible',medium:'Moyenne',high:'Forte'}[d.gpu_fit] || '—';
    const gpuGate = m.gpu_requirement ? ` · contrainte GPU : ${escapeHtml(m.gpu_requirement)}` : '';
    return `<tr><td><a href="https://adventofcode.com/2026/day/${d.day}">J${d.day} ↗</a></td><td>${d.difficulty ?? '—'}/5</td><td title="${escapeHtml(d.gpu_fit_reason || '')}">${gpuFit}</td><td><span class="tag ${arm}">${arm === 'roster' ? 'Roster' : 'Direct'}</span></td><td>${val(m.wall_seconds,' s')}</td><td>${val(m.total_tokens)}</td><td>${money(m.cost_usd)}</td><td>${aoc}</td><td>${escapeHtml(m.quality || 'En attente')}${defects}</td><td>${escapeHtml(m.sarek || '—')}${gpuGate}</td></tr>`;
  })).join('');
  chart(days, el('metric').value);
  el('metric').addEventListener('change', () => chart(days, el('metric').value));
  difficultyChart(days);
}).catch(() => { el('chart').textContent = 'Données indisponibles.'; el('difficulty-chart').textContent = 'Données indisponibles.'; });
