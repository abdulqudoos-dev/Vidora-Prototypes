/* Subscriptions · History logs · Account settings */
let boostAmt = 100;
function boostCalc(a) { const tier = BOOST_TIERS.find(t => a >= t.min && a <= t.max) || BOOST_TIERS[0]; const base = Math.round(a * 20); const bonus = Math.round(base * tier.bonus / 100); return { base, bonus, pct: tier.bonus, total: base + bonus }; }
function viewSubs() {
  const p = plan(), used = p.coins - S.user.coins;
  const b = boostCalc(boostAmt);
  return `<div class="page">
    <div class="ph"><div><div class="eyebrow">${ic('gem', 'sm')}Subscriptions</div><h1>Premium Access</h1><p>Vidora is a premium AI studio. Choose the plan that protects your margins and scales your creative output.</p></div></div>
    <section class="plan-now">
      <div class="row" style="gap:18px;align-items:center;flex-wrap:wrap">
        <div style="width:58px;height:58px;border-radius:18px;background:var(--grad);display:grid;place-items:center;color:#fff">${ic(p.icon, 'lg')}</div>
        <div class="grow" style="min-width:200px"><span class="eyebrow">Current Plan</span><div style="font-family:var(--fd);font-size:26px;font-weight:700;letter-spacing:-.03em">${p.name} <span class="mu" style="font-size:16px;font-weight:500">· $${p.price}/mo</span></div><div class="mu" style="font-size:13.5px">Renews on ${new Date(NOW + 12 * D).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} · ${fmt(p.coins)} coins every month</div></div>
        <div style="min-width:220px;flex:1;max-width:340px"><div class="row between" style="font-size:13px;margin-bottom:8px"><span class="row" style="gap:6px"><span class="coin"></span><b data-coins class="num">${fmt(S.user.coins)}</b> <span class="mu">Creator Coins left</span></span><span class="mu num">${Math.max(0, used) ? fmt(Math.max(0, used)) + ' used' : ''}</span></div><div class="bar"><i data-coinbar style="width:${Math.min(100, S.user.coins / p.coins * 100)}%"></i></div></div>
      </div>
      <div class="row wrap"><button class="btn" data-act="billing">${ic('credit-card')}Manage Billing</button><a class="btn btn-p" href="#boost" data-act="to-boost">${ic('zap')}Boost coins</a></div>
    </section>

    <section class="sec"><div class="sec-h"><h3>Plans</h3><span class="mu" style="font-size:13px">Billed monthly · cancel anytime</span></div>
      <div class="plans">${PLANS.map(x => `<div class="plan ${x.pop ? 'pop' : ''}">
        ${x.id === p.id ? `<span class="badge ok cur">${ic('check', 'sm')}Current Plan</span>` : x.pop ? `<span class="badge ac cur">Most popular</span>` : ''}
        <div class="pi2">${ic(x.icon)}</div><h3>${x.name}</h3>
        <div class="price"><b>$${x.price}</b><span>/ Month</span></div>
        <p>${x.desc}</p>
        <ul>${x.feats.map(f => `<li class="${f.startsWith('Everything') ? 'h' : ''}">${ic(f.startsWith('Everything') ? 'sparkles' : 'check')}<span>${f}</span></li>`).join('')}</ul>
        ${x.id === p.id ? `<button class="btn btn-lg btn-b" disabled>Your current plan</button>` : `<button class="btn btn-lg btn-b ${x.pop || PLANS.indexOf(x) > PLANS.indexOf(p) ? 'btn-p' : ''}" data-act="change-plan" data-id="${x.id}">${PLANS.indexOf(x) > PLANS.indexOf(p) ? 'Upgrade to ' + x.name : 'Switch to ' + x.name}</button>`}
      </div>`).join('')}</div>
    </section>

    <section class="sec" id="boost"><div class="sec-h"><h3>Build Your Own Boost</h3></div>
      <div class="boost">
        <div class="col" style="gap:18px">
          <p class="mu">Running low mid-project? Pick any amount and get Creator Coins instantly — no subscription change needed.</p>
          <label class="amt"><span style="opacity:.5">$</span><input inputmode="numeric" value="${boostAmt}" data-boost-in aria-label="Boost amount"></label>
          <span class="hint">Tap the amount to type any value, or drag the slider below</span>
          <div><input type="range" class="range" min="10" max="500" step="5" value="${boostAmt}" style="--p:${(boostAmt - 10) / 490 * 100}%" data-boost aria-label="Boost amount slider">
            <div class="tiers">${BOOST_TIERS.map(t => `<span class="${boostAmt >= t.min && boostAmt <= t.max ? 'on' : ''}">$${t.min}+ · ${t.bonus ? '+' + t.bonus + '% bonus' : 'no bonus'}</span>`).join('')}</div></div>
          <div class="chips">${[25, 50, 100, 250, 500].map(v => `<button class="chip ${v === boostAmt ? 'on' : ''}" data-act="boost-q" data-v="${v}">$${v}</button>`).join('')}</div>
        </div>
        <div class="receipt" data-receipt>${receiptHtml(b)}</div>
      </div>
    </section>

    <section class="sec"><div class="sec-h"><h3>What coins buy</h3><span class="mu" style="font-size:13px">Typical costs</span></div>
      <div class="costs">${[['Image', COST.image, 'image'], ['5s video', COST.video5, 'clapperboard'], ['Talking video', COST.talking, 'mic-vocal'], ['Voiceover', COST.voice, 'audio-lines']].map(([l, n, i]) => `<div><span class="mu row" style="gap:8px;font-size:13px">${ic(i, 'sm')}${l}</span><b><span class="coin"></span>${n}</b></div>`).join('')}</div>
    </section>

    <section class="sec faq"><div class="sec-h"><h3>Questions</h3></div>
      ${[['What are Creator Coins?', 'Coins are how Vidora meters generation. Each image, video, voiceover or song uses a set number of coins, shown on the Generate button before you spend anything.'], ['Do unused coins roll over?', 'Plan coins refresh every month. Boost coins never expire, and are used only after your monthly coins run out.'], ['Can I use what I make commercially?', 'Yes — commercial use is included on every plan, including talking videos in your own cloned voice.'], ['What happens if a generation fails?', 'You’re refunded automatically. Failed attempts show in History and in “Pick up a stuck one” on your dashboard.']].map(([q, a]) => `<details><summary>${q}${ic('plus')}</summary><p>${a}</p></details>`).join('')}
    </section>
  </div>`;
}
function receiptHtml(b) {
  return `<div class="rr"><span>Boost amount</span><b>$${boostAmt}</b></div><div class="rr"><span>Base coins</span><b>${fmt(b.base)}</b></div><div class="rr"><span>Bonus ${b.pct ? `(${b.pct}%)` : ''}</span><b style="color:${b.pct ? 'var(--ok)' : ''}">+${fmt(b.bonus)}</b></div><div class="hr"></div>
    <div class="rr" style="align-items:center"><span>You get</span><span class="tot"><span class="coin lg"></span>${fmt(b.total)}</span></div>
    <button class="btn btn-p btn-lg btn-b" data-act="buy-boost">${ic('zap')}Buy for $${boostAmt}</button><span class="hint" style="text-align:center">Coins land instantly. Never expire.</span>`;
}
function mountSubs() {
  const r = $('[data-boost]'), inp = $('[data-boost-in]'); if (!r) return;
  const upd = v => { boostAmt = Math.max(10, Math.min(500, Math.round(v) || 10)); r.value = boostAmt; r.style.setProperty('--p', (boostAmt - 10) / 490 * 100 + '%'); if (document.activeElement !== inp) inp.value = boostAmt; $('[data-receipt]').innerHTML = receiptHtml(boostCalc(boostAmt)); $$('.tiers span').forEach((s, i) => s.classList.toggle('on', boostAmt >= BOOST_TIERS[i].min && boostAmt <= BOOST_TIERS[i].max)); $$('[data-act=boost-q]').forEach(c => c.classList.toggle('on', +c.dataset.v === boostAmt)); };
  r.addEventListener('input', () => upd(+r.value));
  inp.addEventListener('input', () => { const v = +inp.value.replace(/\D/g, ''); inp.value = inp.value.replace(/\D/g, ''); if (v >= 10) upd(v); });
  inp.addEventListener('blur', () => { upd(+inp.value); inp.value = boostAmt; });
  $('#view').addEventListener('click', e => { const q = e.target.closest('[data-act=boost-q]'); if (q) upd(+q.dataset.v); });
  if (location.hash.includes('#boost') || route().anchor === 'boost') setTimeout(() => $('#boost')?.scrollIntoView({ behavior: 'smooth' }), 120);
}
function buyBoost() {
  const b = boostCalc(boostAmt);
  const m = openModal(`${mHead('Confirm your Boost', 'Secure checkout · charged to Visa •••• 4242')}<div class="mb"><div class="receipt">${receiptHtml(b).replace(/<button[\s\S]*$/, '')}</div></div><div class="mf"><button class="btn" data-close>Cancel</button><button class="btn btn-p" data-ok>${ic('lock')}Pay $${boostAmt}</button></div>`, { cls: 'sm' });
  m.el.querySelector('[data-ok]').onclick = async e => { e.currentTarget.classList.add('busy'); await sleep(1200); S.user.coins += b.total; save(); updateCoins(); m.close(); toast(`${fmt(b.total)} Creator Coins added`); };
}
function changePlan(id) {
  const x = PLANS.find(p => p.id === id), up = PLANS.indexOf(x) > PLANS.indexOf(plan());
  confirmBox({ title: `${up ? 'Upgrade' : 'Switch'} to ${x.name}?`, body: `$${x.price}/month · ${fmt(x.coins)} Creator Coins every month. ${up ? 'You’ll get the extra coins right away; we’ll prorate the difference.' : 'Takes effect at the end of your billing period.'}`, ok: up ? `Upgrade · $${x.price}/mo` : 'Switch plan', danger: false, icon: x.icon }).then(ok => {
    if (!ok) return; if (up) S.user.coins += x.coins - plan().coins; S.user.plan = x.id; save(); render(); toast(`You’re on ${x.name} now`);
  });
}

/* ---------- History ---------- */
let hist = { q: '', svc: new Set(), st: new Set(), page: 0 };
const PER = 8;
function histFiltered() {
  const q = hist.q.toLowerCase();
  return historyRows().filter(r => (!q || r.prompt.toLowerCase().includes(q) || SERVICE[r.service].label.toLowerCase().includes(q)) && (!hist.svc.size || hist.svc.has(r.service)) && (!hist.st.size || hist.st.has(r.status)));
}
function viewHistory() {
  return `<div class="page"><div class="ph"><div><div class="eyebrow">${ic('history', 'sm')}History</div><h1>History logs</h1><p>Every image, video, and voiceover you’ve generated — in one place.</p></div><div class="row acts2"><button class="ib bd" data-act="refresh" title="Refresh">${ic('refresh-cw')}</button><button class="btn" data-act="export-csv">${ic('download')}Export CSV</button></div></div>
    <div class="toolbar">
      <div class="inp">${ic('search')}<input class="in" placeholder="Search by prompt or type..." value="${esc(hist.q)}" data-hq aria-label="Search history"></div>
      <button class="btn" data-act="hist-filter">${ic('filter')}Filters${hist.svc.size + hist.st.size ? `<span class="badge ac" style="height:20px">${hist.svc.size + hist.st.size}</span>` : ''}</button>
      <div class="chips" data-hchips>${histChips()}</div>
    </div>
    <div id="histBody">${histBody()}</div></div>`;
}
function histChips() { return [...hist.svc].map(s => `<button class="chip on" data-act="hist-rm" data-k="svc" data-v="${s}">${SERVICE[s].label}${ic('x', 'sm')}</button>`).join('') + [...hist.st].map(s => `<button class="chip on" data-act="hist-rm" data-k="st" data-v="${s}">${s[0].toUpperCase() + s.slice(1)}${ic('x', 'sm')}</button>`).join('') + (hist.svc.size + hist.st.size ? `<button class="chip" data-act="hist-clear">Clear all</button>` : ''); }
function histBody() {
  const all = histFiltered(), pages = Math.max(1, Math.ceil(all.length / PER)); hist.page = Math.min(hist.page, pages - 1);
  const rows = all.slice(hist.page * PER, hist.page * PER + PER);
  if (!all.length) return `<div class="empty"><div class="ei">${ic('search', 'lg')}</div><h4>No matching generations</h4><p>Try a different search, or clear your filters.</p><button class="btn" data-act="hist-clear">Clear filters</button></div>`;
  const thumb = r => r.poster ? `<img class="thumb" src="${src(r.poster)}" alt="">` : `<span class="thumb">${ic('audio-lines')}</span>`;
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th style="width:64px">Output</th><th>Service</th><th>Details</th><th>Status</th><th>Credits</th><th>Date</th><th style="text-align:right">Actions</th></tr></thead><tbody>
    ${rows.map(r => `<tr data-act="hist-open" data-id="${r.id}"><td>${thumb(r)}</td><td><span class="svc">${ic(SERVICE[r.service].icon, 'sm')}${SERVICE[r.service].label}</span></td><td><div class="pr trunc">${esc(r.prompt)}</div></td><td>${statusBadge(r.status)}</td><td><span class="row num" style="gap:6px"><span class="coin"></span>${r.status === 'failed' ? '0' : r.credits}</span></td><td class="mu" style="white-space:nowrap">${ago(r.created)}</td><td style="text-align:right"><button class="ib sm" title="View details" data-act="hist-open" data-id="${r.id}">${ic('arrow-up-right', 'sm')}</button></td></tr>`).join('')}
    </tbody></table><div class="pager"><span>Showing ${hist.page * PER + 1}–${Math.min(all.length, hist.page * PER + PER)} of ${all.length}</span><div class="row"><button class="btn btn-sm" data-act="hist-page" data-d="-1" ${hist.page ? '' : 'disabled'}>${ic('chevron-left', 'sm')}Previous</button><button class="btn btn-sm" data-act="hist-page" data-d="1" ${hist.page < pages - 1 ? '' : 'disabled'}>Next${ic('chevron-right', 'sm')}</button></div></div></div>
    <div class="hcards">${rows.map(r => `<button class="hcard" data-act="hist-open" data-id="${r.id}">${thumb(r)}<div class="grow" style="min-width:0"><div class="row between" style="gap:8px"><b style="font-size:13.5px">${SERVICE[r.service].label}</b>${statusBadge(r.status)}</div><div class="mu trunc" style="font-size:12.5px;margin-top:4px">${esc(r.prompt)}</div><div class="mu2" style="font-size:11.5px;margin-top:4px">${ago(r.created)} · ${r.status === 'failed' ? 0 : r.credits} coins</div></div></button>`).join('')}
      <div class="row between" style="margin-top:6px"><button class="btn btn-sm" data-act="hist-page" data-d="-1" ${hist.page ? '' : 'disabled'}>Previous</button><span class="mu" style="font-size:12.5px">${hist.page + 1} / ${pages}</span><button class="btn btn-sm" data-act="hist-page" data-d="1" ${hist.page < pages - 1 ? '' : 'disabled'}>Next</button></div></div>`;
}
function mountHistory() {
  const q = $('[data-hq]'); q && q.addEventListener('input', () => { hist.q = q.value; hist.page = 0; $('#histBody').innerHTML = histBody(); });
  S.notif = 0; save(); $$('.notif .d, .nv .pip').forEach(e => e.remove());
}
function histRefresh() { $('#histBody').innerHTML = histBody(); $('[data-hchips]').innerHTML = histChips(); const fb = $('[data-act=hist-filter]'); fb.innerHTML = `${ic('filter')}Filters${hist.svc.size + hist.st.size ? `<span class="badge ac" style="height:20px">${hist.svc.size + hist.st.size}</span>` : ''}`; }
function histFilterMenu(btn) {
  const m = openModal(`${mHead('Filters')}<div class="mb">
    <div class="fld"><span class="lbl">Service</span><div class="chips">${Object.entries(SERVICE).map(([k, v]) => `<button class="chip ${hist.svc.has(k) ? 'on' : ''}" data-k="svc" data-v="${k}">${ic(v.icon)}${v.label}</button>`).join('')}</div></div>
    <div class="fld"><span class="lbl">Status</span><div class="chips">${['completed', 'processing', 'failed'].map(k => `<button class="chip ${hist.st.has(k) ? 'on' : ''}" data-k="st" data-v="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div>
  </div><div class="mf"><button class="btn" data-clear>Clear all</button><button class="btn btn-p" data-close>Show results</button></div>`, { cls: 'sm', onClose: () => { hist.page = 0; histRefresh(); } });
  m.el.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (c) { const s = hist[c.dataset.k]; s.has(c.dataset.v) ? s.delete(c.dataset.v) : s.add(c.dataset.v); c.classList.toggle('on'); } if (e.target.closest('[data-clear]')) { hist.svc.clear(); hist.st.clear(); $$('[data-k]', m.el).forEach(x => x.classList.remove('on')); } });
}
function histOpen(id) {
  const r = historyRows().find(x => x.id === id); if (!r) return;
  const s = document.createElement('div'); s.className = 'scrim'; s.style.cssText = 'place-items:stretch;padding:0';
  const isVid = r.service === 'video' && r.ref, isImg = r.service === 'image';
  s.innerHTML = `<aside class="drawer r" role="dialog" aria-label="Generation details">
    <div class="row between"><div><span class="eyebrow">${SERVICE[r.service].label}</span><h3 style="font-size:22px;margin-top:6px">Generation details</h3></div><button class="ib" data-x aria-label="Close">${ic('x')}</button></div>
    ${r.status === 'processing' ? `<div class="tip" style="background:var(--was);border-color:rgba(255,181,71,.2)">${ic('loader-circle')}<div>This generation is still in progress. It’ll update automatically when it’s done.</div></div>` : ''}
    ${r.status === 'failed' ? `<div class="tip" style="background:var(--ers);border-color:rgba(255,92,122,.2)">${ic('circle-alert')}<div><b>Generation failed</b>The model timed out. Your coins were refunded.</div></div>` : ''}
    <div class="col" style="gap:8px"><span class="lbl">Output</span>${r.poster ? `<div class="tile ${isImg && r.ref.ratio === '16:9' ? 'ar-169' : isImg && r.ref.ratio === '1:1' ? 'ar-11' : 'ar-45'}" style="cursor:default">${isVid ? `<video src="${src(r.ref.vid)}" poster="${src(r.poster)}" autoplay muted loop playsinline></video>` : `<img src="${src(r.poster)}" alt="" ${r.status !== 'completed' ? 'style="filter:grayscale(1) brightness(.4)"' : ''}>`}</div>` : `<div class="vrow" data-vrow><button class="pb" data-act="play-row">${ic('play', 'sm')}</button>${wave(56, 4)}</div>`}</div>
    <div class="col" style="gap:8px"><span class="lbl">Prompt <button class="btn btn-sm btn-g" data-act="copy-text" data-t="${esc(r.prompt)}">${ic('copy')}Copy</button></span><div class="pcopy">${esc(r.prompt)}</div></div>
    <dl class="kv card pad" style="margin:0"><dt>Status</dt><dd>${statusBadge(r.status)}</dd><dt>Service</dt><dd>${SERVICE[r.service].label}</dd><dt>Credits</dt><dd>${r.status === 'failed' ? '0 (refunded)' : r.credits}</dd><dt>Created</dt><dd>${new Date(r.created).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</dd><dt>ID</dt><dd class="mono">gen_${r.id}</dd></dl>
    <div class="row wrap" style="margin-top:auto">${r.status === 'completed' ? `<button class="btn" data-act="download">${ic('download')}Download</button>${isImg ? `<button class="btn btn-p" data-act="animate" data-id="${r.id}">${ic('clapperboard')}Animate</button>` : isVid ? `<button class="btn btn-p" data-act="to-studio" data-id="${r.id}">${ic('film')}Open in Studio</button>` : ''}` : r.status === 'failed' ? `<button class="btn btn-p" data-go="/dashboard/video/new?retry=1">${ic('refresh-cw')}Try again</button>` : ''}</div>
  </aside>`;
  const close = () => { s.classList.add('out'); setTimeout(() => s.remove(), 200); };
  s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-x]') || e.target.closest('[data-go],[data-act=animate],[data-act=to-studio]')) close(); });
  layer().appendChild(s);
}

/* ---------- Settings ---------- */
let setTab = 'profile';
function viewSettings() {
  const u = S.user, p = plan();
  const nav = [['profile', 'user-round', 'Profile'], ['creations', 'layers', 'Your Creations'], ['security', 'shield', 'Security'], ['billing', 'credit-card', 'Plan & billing']];
  return `<div class="page"><div class="ph"><div><div class="eyebrow">${ic('settings', 'sm')}Settings</div><h1>Account settings</h1><p>Manage your profile, security, and see your account at a glance.</p></div></div>
    <div class="set-grid">
      <nav class="set-nav">${nav.map(([k, i, l]) => `<button class="nv ${setTab === k ? 'on' : ''}" data-act="set-tab" data-k="${k}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>
      <div class="col" style="gap:18px" id="setBody">${setBody()}</div>
    </div></div>`;
}
function setBody() {
  const u = S.user, p = plan();
  if (setTab === 'profile') return `<section class="set-card"><div class="hd"><h3>Profile</h3><p>This is how you appear on share pages.</p></div>
      <div class="row" style="gap:18px"><div class="avatar-big">${u.avatar ? `<img src="${src(u.avatar)}" alt="">` : esc(u.name[0])}</div><div class="col" style="gap:8px"><b>${esc(u.name)}</b><div class="row"><button class="btn btn-sm" data-act="avatar-change">${ic('camera')}Change</button>${u.avatar ? `<button class="btn btn-sm btn-g" data-act="avatar-rm">Remove</button>` : ''}</div></div></div>
      <form class="col" style="gap:16px" data-form="profile">
        <div class="grid g2"><div class="fld"><label class="lbl" for="pname">Name</label><input class="in" id="pname" name="name" placeholder="Your name" value="${esc(u.name)}"></div>
        <div class="fld"><label class="lbl" for="puser">Username <small>(can’t be changed)</small></label><div class="inp">${ic('at-sign')}<input class="in" id="puser" value="${esc(u.username)}" readonly></div></div></div>
        <div class="fld"><label class="lbl" for="pmail">Email address</label><div class="inp">${ic('mail')}<input class="in" id="pmail" value="${esc(u.email)}" readonly></div><span class="hint">Verified ${ic('badge-check', 'sm')}</span></div>
        <div class="row" style="justify-content:flex-end"><button class="btn btn-p" type="submit">Save changes</button></div>
      </form></section>
    <section class="set-card"><div class="hd"><h3>Account at a glance</h3></div><div class="stats" style="margin:0">${[['Creations', S.images.length + S.videos.length + S.audio.length, 'layers'], ['Images', S.images.length, 'image'], ['Videos', S.videos.length, 'clapperboard'], ['Voiceovers', S.audio.length, 'audio-lines']].map(([l, n, i]) => `<div class="stat" style="background:var(--bg2)"><span class="si">${ic(i)}</span><div><b>${n}</b><span>${l}</span></div></div>`).join('')}</div>
      <div class="mu" style="font-size:13px">Member since ${new Date(u.joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} · ${p.name} plan</div></section>`;
  if (setTab === 'creations') return `<section class="set-card"><div class="hd"><h3>Recent creations</h3><p>Your latest images and videos.</p></div><div class="grid g6">${[...S.images.slice(0, 4).map(i => imgTile({ ...i, ratio: '9:16' }, { actions: false })), ...S.videos.slice(0, 2).map(v => vidTile(v))].join('') || '<p class="mu">Nothing generated yet — your images, videos and voiceovers will show up here.</p>'}</div></section>
    <section class="set-card"><div class="hd"><h3>Rendered Videos</h3></div><div class="col" style="gap:8px">${S.projects.filter(p => p.rendered).map(p => `<div class="pubrow" style="background:var(--bg2)"><div class="tile"><img src="${src(p.cover)}" alt=""></div><div class="grow"><b>${esc(p.name)}.mp4</b><div class="mu" style="font-size:12.5px">${fmtDur(p.dur)} · ${ago(p.updated)}</div></div><button class="ib" title="Download" data-act="download">${ic('download')}</button></div>`).join('') || '<p class="mu">No editor exports yet — videos you render in the Editing Studio will show up here.</p>'}</div></section>
    <section class="set-card"><div class="hd"><h3>Your references</h3></div><div class="row" style="gap:12px;overflow-x:auto">${S.refs.map(refBubble).join('') || '<p class="mu">No references yet — train one from your photos to put a person or subject into your images.</p>'}</div></section>
    <section class="set-card"><div class="hd"><h3>Your voices</h3></div><div class="col" style="gap:8px">${S.voices.map((v, i) => voiceRow(v, i)).join('') || '<p class="mu">No cloned voices yet — record or upload a sample in VoiceSync to reuse it anywhere.</p>'}</div></section>`;
  if (setTab === 'security') return `<section class="set-card"><div class="hd"><h3>Change password</h3><p>Use at least 8 characters. You’ll stay signed in on this device.</p></div>
      <form class="col" style="gap:16px;max-width:480px" data-form="chpw" novalidate>
        ${pwField('cur', 'Current password', 'Current password').replace('id="cur"', 'id="cur"')}
        ${pwField('password', 'New password', 'At least 8 characters', true)}
        ${pwField('confirm', 'Confirm new', 'Repeat new password')}
        <div data-pwmsg></div>
        <div class="row"><button class="btn btn-p" type="submit"><span>Update password</span></button></div>
      </form></section>
    <section class="set-card"><div class="hd"><h3>Sign-in methods</h3></div><div class="row between"><div class="row" style="gap:12px">${gBtn('').replace(/<button[^>]*>/, '<span style="width:40px;height:40px;border-radius:12px;background:#fff;display:grid;place-items:center">').replace('</button>', '</span>')}<div><b>Google</b><div class="mu" style="font-size:13px">${esc(S.user.email)}</div></div></div><span class="badge ok">Connected</span></div></section>
    <section class="set-card danger"><div class="hd"><h3>Danger zone</h3><p>Sign out everywhere, or permanently delete your account and everything you’ve made.</p></div><div class="row wrap"><button class="btn" data-act="signout">${ic('log-out')}Sign out</button><button class="btn btn-g" style="color:var(--er)" data-act="delete-account">${ic('trash-2')}Delete account</button></div></section>`;
  return `<section class="set-card"><div class="hd"><h3>Plan & billing</h3></div><div class="row between wrap"><div><b style="font-family:var(--fd);font-size:22px">${p.name}</b><div class="mu">$${p.price}/month · ${fmt(p.coins)} coins</div></div><button class="btn btn-p" data-go="/dashboard/subscriptions">${ic('gem')}Change plan</button></div>
    <div class="hr"></div><div class="row between"><span class="row" style="gap:10px">${ic('credit-card')}Visa •••• 4242</span><button class="btn btn-sm" data-act="billing">Manage Billing</button></div></section>
    <section class="set-card"><div class="hd"><h3>Invoices</h3></div><div class="col">${[0, 1, 2].map(i => `<div class="row between" style="padding:12px 0;border-bottom:1px solid var(--ln)"><span>${new Date(NOW - (i * 30 + 18) * D).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span><span class="row" style="gap:14px"><b class="num">$${p.price}</b><span class="badge ok">Paid</span><button class="ib sm" data-act="download" title="Download invoice">${ic('download', 'sm')}</button></span></div>`).join('')}</div></section>`;
}
function mountSettings() {
  const pf = $('[data-form=profile]');
  pf && pf.addEventListener('submit', async e => { e.preventDefault(); const b = pf.querySelector('[type=submit]'); b.classList.add('busy'); await sleep(600); b.classList.remove('busy'); S.user.name = pf.name.value.trim() || S.user.name; S.user.first = S.user.name.split(' ')[0]; save(); toast('Profile saved'); $$('.me b').forEach(x => x.textContent = S.user.name); });
  const cf = $('[data-form=chpw]');
  if (cf) {
    const pw = cf.querySelector('#password'), meter = cf.querySelector('.pw-meter');
    pw.addEventListener('input', () => { const s = strength(pw.value); meter.dataset.s = s; });
    cf.addEventListener('submit', async e => {
      e.preventDefault(); const msg = cf.querySelector('[data-pwmsg]'), c = cf.querySelector('#confirm');
      if (!cf.querySelector('#cur').value) return msg.innerHTML = '<span class="hint err">Enter your current password.</span>';
      if (pw.value.length < 8) return msg.innerHTML = '<span class="hint err">New password must be at least 8 characters.</span>';
      if (pw.value !== c.value) return msg.innerHTML = '<span class="hint err">New passwords don’t match.</span>';
      const b = cf.querySelector('[type=submit]'); b.classList.add('busy'); await sleep(800); b.classList.remove('busy');
      msg.innerHTML = `<span class="hint ok row" style="gap:6px">${ic('circle-check', 'sm')}Password updated.</span>`; cf.reset(); meter.dataset.s = 0;
    });
  }
}
