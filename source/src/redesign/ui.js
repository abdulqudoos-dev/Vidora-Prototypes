/* Overlays (modal / sheet / menu / toast / command menu) and shared components. */
const layer = () => document.getElementById('layer');

function toast(msg, kind = 'ok', action) {
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  const icn = kind === 'err' ? ic('circle-alert') : kind === 'info' ? ic('info') : ic('check');
  t.innerHTML = `<span class="ti">${icn}</span><span>${msg}</span>${action ? `<button>${action.label}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { action.fn(); close(); };
  document.getElementById('toasts').appendChild(t);
  const close = () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); };
  setTimeout(close, action ? 5200 : 3000);
}

let modalStack = [];
function openModal(html, { cls = '', onMount, onClose, dismiss = true } = {}) {
  const s = document.createElement('div');
  s.className = 'scrim';
  s.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  const api = {
    el: s.firstElementChild,
    close() {
      if (!s.isConnected) return;
      s.classList.add('out'); setTimeout(() => s.remove(), 200);
      modalStack = modalStack.filter(m => m !== api); onClose && onClose();
    }
  };
  s.addEventListener('pointerdown', e => { if (e.target === s && dismiss) api.close(); });
  s.addEventListener('click', e => { if (e.target.closest('[data-close]')) api.close(); });
  layer().appendChild(s); modalStack.push(api);
  onMount && onMount(api.el, api);
  setTimeout(() => { const f = api.el.querySelector('[autofocus]'); f && !isMobile() && f.focus(); }, 60);
  return api;
}
const mHead = (title, sub = '', icon = '') => `<div class="mh">${icon}<div class="grow"><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div><button class="ib" data-close aria-label="Close">${ic('x')}</button></div>`;

function confirmBox({ title, body, ok = 'Delete', danger = true, icon = 'trash-2' }) {
  return new Promise(res => {
    const m = openModal(`<div class="mh"><div class="confirm-ic" ${danger ? '' : 'style="background:var(--acs);color:var(--ac2)"'}>${ic(icon)}</div><div class="grow"><h3>${title}</h3><p>${body}</p></div></div>
      <div class="mf" style="padding-top:22px"><button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'btn-d' : 'btn-p'}" data-ok>${ok}</button></div>`,
      { cls: 'sm', onClose: () => res(false) });
    m.el.querySelector('[data-ok]').onclick = () => { res(true); m.close(); };
  });
}

let openMenuEl = null;
function closeMenu() { if (openMenuEl) { openMenuEl.remove(); openMenuEl = null; } }
function menu(anchor, items, { align = 'right', head = '' } = {}) {
  closeMenu();
  const m = document.createElement('div');
  m.className = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = head + items.map((it, i) => it === '-' ? '<hr>' : `<button data-i="${i}" class="${it.red ? 'red' : ''}" role="menuitem">${it.icon ? ic(it.icon) : ''}<span>${it.label}</span>${it.kbd ? `<span class="kbd" style="margin-left:auto">${it.kbd}</span>` : ''}</button>`).join('');
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  let left = align === 'right' ? r.right - mw : r.left;
  left = Math.max(8, Math.min(left, innerWidth - mw - 8));
  let top = r.bottom + 6; if (top + mh > innerHeight - 8) top = Math.max(8, r.top - mh - 6);
  m.style.left = left + 'px'; m.style.top = top + 'px';
  m.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const it = items[+b.dataset.i]; closeMenu(); it.fn && it.fn(); });
  setTimeout(() => (openMenuEl = m), 0);
}
document.addEventListener('pointerdown', e => { if (openMenuEl && !openMenuEl.contains(e.target)) closeMenu(); });

/* ---------- components ---------- */
function wave(n = 48, seedN = 1, played = 0) {
  let x = seedN * 9301 + 49297, out = '';
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    const r = x / 233280, env = Math.sin((i / n) * Math.PI) * .6 + .4;
    out += `<i style="height:${Math.round((18 + r * 82) * env)}%" class="${i / n < played ? 'on' : ''}"></i>`;
  }
  return `<div class="wave">${out}</div>`;
}
function statusBadge(s, p) {
  if (s === 'ready' || s === 'completed') return `<span class="badge ok"><span class="dot"></span>${s === 'ready' ? 'Ready' : 'Completed'}</span>`;
  if (s === 'training') return `<span class="badge wa"><span class="dot"></span>In Training${p ? ` · ${p}%` : ''}</span>`;
  if (s === 'processing') return `<span class="badge wa"><span class="dot"></span>Processing</span>`;
  return `<span class="badge er"><span class="dot"></span>Failed</span>`;
}
const avatar = (cls = '') => S.user.avatar ? `<img class="av ${cls}" src="${src(S.user.avatar)}" alt="">` : `<span class="av ini ${cls}">${esc(S.user.name[0])}</span>`;
const vAvatar = (v, size = 42) => `<span class="vavatar" style="background:${v.g};width:${size}px;height:${size}px">${esc(v.name[0])}</span>`;
const fmtDur = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

function imgTile(i, { actions = true, cls = '' } = {}) {
  const ar = i.ratio === '16:9' ? 'ar-169' : i.ratio === '1:1' ? 'ar-11' : 'ar-916';
  return `<div class="tile ${ar} ${cls}" data-open-img="${i.id}" tabindex="0">
    <img src="${src(i.src)}" alt="" loading="lazy"><div class="ov"></div>
    ${i.tpl ? `<div class="tt"><span class="badge">${esc(TPL(i.tpl)?.name || '')}</span></div>` : ''}
    ${actions ? `<div class="tacts"><button class="ib" data-act="animate" data-id="${i.id}" title="Animate">${ic('clapperboard', 'sm')}</button><button class="ib" data-act="download" title="Download">${ic('download', 'sm')}</button></div>` : ''}
  </div>`;
}
function vidTile(v, { cls = 'ar-916' } = {}) {
  return `<div class="tile ${cls}" data-open-vid="${v.id}" tabindex="0">
    <img src="${src(v.poster)}" alt="" loading="lazy"><div class="ov"></div>
    <div class="tt"><span class="badge">${v.mode === 'talking' ? ic('mic-vocal', 'sm') + 'Talking' : ic('clapperboard', 'sm') + 'Cinematic'}</span></div>
    <span class="play">${ic('play')}</span><span class="dur">${fmtDur(v.dur)}</span>
  </div>`;
}

/* hover-to-play for any tile that has a clip */
function hoverPlay(root) {
  $$('[data-hover-vid]', root).forEach(t => {
    let v;
    const on = () => { if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.src = src(t.dataset.hoverVid); v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0'; t.insertBefore(v, t.children[1]); } v.play().catch(() => { }); };
    const off = () => v && v.pause();
    t.addEventListener('mouseenter', on); t.addEventListener('mouseleave', off);
  });
}

/* generic fake generation driver */
function simulate(ms, onTick) {
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / ms);
      const eased = 1 - Math.pow(1 - p, 2.2);
      onTick && onTick(eased);
      if (p < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}

/* file picker (photos stay in the browser) */
function pickFile(accept = 'image/*') {
  return new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = accept;
    i.onchange = () => { const f = i.files[0]; if (!f) return res(null); if (f.type.startsWith('image/')) { const r = new FileReader(); r.onload = () => res({ url: r.result, name: f.name }); r.readAsDataURL(f); } else res({ url: URL.createObjectURL(f), name: f.name }); };
    i.click();
  });
}

function openLowCoins(n) {
  const m = openModal(`${mHead('Not enough Creator Coins', `This needs ${n} coins and you have ${fmt(S.user.coins)}. Top up instantly — no plan change needed.`, '<div class="confirm-ic" style="background:var(--was);color:var(--wa)">' + ic('coins') + '</div>')}
    <div class="mf" style="padding-top:22px"><button class="btn" data-close>Not now</button><button class="btn btn-p" data-go="/dashboard/subscriptions#boost">${ic('zap')}Build a Boost</button></div>`, { cls: 'sm' });
  m.el.querySelector('[data-go]').addEventListener('click', () => m.close());
}

function copyText(t, msg = 'Copied to clipboard') { try { navigator.clipboard.writeText(t); } catch (e) { } toast(msg); }

function shareModal(p) {
  const url = `https://www.usevidora.com/share/${p.token}`;
  const m = openModal(`${mHead('Publish everywhere', 'Anyone with the link can watch. Post it straight to your socials.')}
    <div class="mb">
      <div class="row" style="gap:14px"><div class="tile ar-916" style="width:72px;flex:none;border-radius:12px"><img src="${src(p.poster)}" alt=""></div><div class="grow"><b>${esc(p.title)}</b><div class="mu" style="font-size:13px">${fmt(p.views || 0)} views · Public link</div></div></div>
      <div class="inp"><input class="in mono" readonly value="${url}" style="padding-right:96px;font-size:12.5px"><button class="btn btn-sm" style="position:absolute;right:6px" data-cp>${ic('copy')}Copy</button></div>
      <div class="grid g4" style="gap:8px">${[['TikTok', 'smartphone'], ['Instagram', 'camera'], ['YouTube', 'play'], ['X / Twitter', 'at-sign']].map(([n, i]) => `<button class="btn" style="flex-direction:column;height:76px;gap:6px;font-size:12px" data-soc="${n}">${ic(i, 'lg')}${n}</button>`).join('')}</div>
    </div>
    <div class="mf"><button class="btn" data-go="/share/${p.token}">${ic('external-link')}Open share page</button><button class="btn btn-p" data-close>Done</button></div>`);
  m.el.querySelector('[data-cp]').onclick = () => copyText(url, 'Share link copied');
  m.el.querySelectorAll('[data-soc]').forEach(b => b.onclick = () => toast(`Opening ${b.dataset.soc}…`, 'info'));
  m.el.querySelector('[data-go]').addEventListener('click', () => m.close());
}

/* ---------- command menu (⌘K) ---------- */
function openCmdk() {
  if (!S.authed) return;
  const items = [
    ...TOOLS.map(t => ({ g: t.group === 'account' ? 'Account' : 'Go to', label: t.label, icon: t.icon, go: '/dashboard' + (t.id === 'overview' ? '' : '/' + t.id) })),
    { g: 'Create', label: 'New image', icon: 'image-plus', go: '/dashboard/image/new' },
    { g: 'Create', label: 'New video', icon: 'clapperboard', go: '/dashboard/video/new' },
    { g: 'Create', label: 'New talking video', icon: 'mic-vocal', go: '/dashboard/video/new?mode=talking' },
    { g: 'Create', label: 'Clone your voice', icon: 'mic', fn: () => openClone() },
    { g: 'Create', label: 'New identity', icon: 'scan-face', fn: () => openNewIdentity() },
    { g: 'Create', label: 'New editor project', icon: 'film', fn: () => newProject() },
    ...TEMPLATES.map(t => ({ g: 'Templates', label: t.name, icon: t.tool === 'video' ? 'clapperboard' : 'image', go: `/dashboard/${t.tool}/new?tpl=${t.id}` }))
  ];
  let sel = 0, list = items;
  const m = openModal(`<div class="ci">${ic('search')}<input placeholder="Search tools, templates and actions…" autofocus aria-label="Search"><span class="kbd">esc</span></div><div class="cl"></div>`, { cls: 'cmdk' });
  const inp = m.el.querySelector('input'), cl = m.el.querySelector('.cl');
  const draw = () => {
    let g = '';
    cl.innerHTML = list.length ? list.map((it, i) => `${it.g !== g ? `<div class="cg">${(g = it.g)}</div>` : ''}<button class="co ${i === sel ? 'on' : ''}" data-ix="${i}">${ic(it.icon)}${it.label}${i === sel ? '<span class="kbd">↵</span>' : ''}</button>`).join('') : `<div class="empty" style="border:0">${ic('search', 'xl')}<p>No results for “${esc(inp.value)}”</p></div>`;
    const on = cl.querySelector('.co.on'); on && on.scrollIntoView({ block: 'nearest' });
  };
  const run = it => { m.close(); if (it.go) go(it.go); else it.fn(); };
  inp.oninput = () => { const q = inp.value.toLowerCase(); list = items.filter(i => i.label.toLowerCase().includes(q) || i.g.toLowerCase().includes(q)); sel = 0; draw(); };
  inp.onkeydown = e => {
    if (e.key === 'ArrowDown') { sel = Math.min(list.length - 1, sel + 1); draw(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
    if (e.key === 'Enter' && list[sel]) run(list[sel]);
  };
  cl.onclick = e => { const b = e.target.closest('[data-ix]'); b && run(list[+b.dataset.ix]); };
  cl.onmousemove = e => { const b = e.target.closest('[data-ix]'); if (b && +b.dataset.ix !== sel) { sel = +b.dataset.ix; draw(); } };
  draw();
}

/* ---------- mobile create sheet ---------- */
function openCreateSheet() {
  const tools = TOOLS.filter(t => t.group === 'create');
  const m = openModal(`${mHead('What do you want to make?', 'Pick a tool — or ask your Assistant to do it for you.')}
    <div class="mb"><div class="create-sheet">${tools.map(t => `<button data-t="${t.id}" style="--c:${t.c};--cc:${t.cc}"><span class="fi">${ic(t.icon)}</span><span><b>${t.label}</b><br><small>${t.hint}</small></span></button>`).join('')}
    <button data-t="templates" style="--c:rgba(255,255,255,.06);--cc:#fff"><span class="fi">${ic('layout-template')}</span><span><b>Browse templates</b><br><small>Star in a ready-made look</small></span></button></div></div>`);
  m.el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { m.close(); const t = b.dataset.t; go(t === 'templates' ? '/' : t === 'image' || t === 'video' ? `/dashboard/${t}/new` : `/dashboard/${t}`); });
}
