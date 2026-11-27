/* Dashboard shell, Overview and My Assistant. */
function dashShell(tab) {
  const t = TOOL(tab) || TOOL('overview');
  const nv = x => `<button class="nv ${x.id === tab ? 'on' : ''}" data-go="/dashboard${x.id === 'overview' ? '' : '/' + x.id}" data-nav="${x.id}" title="${x.label}">${ic(x.icon)}<span>${x.label}</span>${x.id === 'history' && S.notif ? `<span class="pip">${S.notif}</span>` : x.step ? `<span class="st">0${x.step}</span>` : ''}</button>`;
  const p = plan();
  return `<div class="dash">
    <aside class="side" aria-label="Main">
      <a href="#/dashboard">${logo()}</a>
      <nav class="nav">${nv(TOOL('overview'))}</nav>
      <div class="side-sec">Create</div>
      <nav class="nav">${TOOLS.filter(x => x.group === 'create').map(nv).join('')}</nav>
      <div class="side-sec">Account</div>
      <nav class="nav">${TOOLS.filter(x => x.group === 'account').map(nv).join('')}</nav>
      <div class="side-foot">
        <div class="bal">
          <div class="row between"><span class="eyebrow" style="font-size:10.5px">Available balance</span><span class="badge ac">${p.name}</span></div>
          <div class="v"><span class="coin lg"></span><span data-coins class="num">${fmt(S.user.coins)}</span></div>
          <div class="bar"><i data-coinbar style="width:${Math.min(100, S.user.coins / p.coins * 100)}%"></i></div>
          <div class="row between" style="margin-top:10px;font-size:12px"><span class="mu">Plan allowance</span><span class="num">${fmt(p.coins)} / mo</span></div>
          <button class="btn btn-sm btn-b" style="margin-top:12px" data-go="/dashboard/subscriptions#boost">${ic('zap')}Top up coins</button>
        </div>
        <button class="me" data-act="me-menu">${avatar()}<div class="grow"><b class="trunc">${esc(S.user.name)}</b><small class="trunc">${esc(S.user.email)}</small></div>${ic('chevron-down', 'sm')}</button>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <div class="crumb">${tab !== 'overview' ? `<a href="#/dashboard">Home</a>${ic('chevron-right')}` : ''}<b id="crumbT">${t.label}</b></div>
        <button class="search-btn" data-act="cmdk">${ic('search', 'sm')}<span>Search or jump to…</span><span class="kbd">⌘K</span></button>
        <button class="ib notif" data-act="notifs" aria-label="Notifications">${ic('bell')}${S.notif ? '<span class="d"></span>' : ''}</button>
        <button class="btn btn-p btn-sm" data-act="create-menu">${ic('plus')}Create</button>
      </header>
      <header class="mtop">
        ${tab === 'overview' ? `<a href="#/dashboard">${logo()}</a>` : `<button class="ib" data-back aria-label="Back">${ic('arrow-left')}</button><span class="ttl trunc" id="mTitle">${t.short || t.label}</span>`}
        <button class="coins" data-go="/dashboard/subscriptions"><span class="coin"></span><span data-coins>${fmt(S.user.coins)}</span></button>
        <button class="ib" data-act="me-sheet" aria-label="Account">${avatar('').replace('class="av ', 'style="width:30px;height:30px" class="av ')}</button>
      </header>
      <div id="view"></div>
    </div>
    <nav class="tabbar" aria-label="Tabs">
      ${[['overview', 'house', 'Home'], ['assistant', 'bot', 'Assistant']].map(([id, i, l]) => `<button class="${tab === id ? 'on' : ''}" data-go="/dashboard${id === 'overview' ? '' : '/' + id}" data-nav="${id}">${ic(i)}${l}</button>`).join('')}
      <button data-act="create-sheet" aria-label="Create"><span class="fab">${ic('plus')}</span></button>
      ${[['editor', 'film', 'Studio'], ['history', 'history', 'Library']].map(([id, i, l]) => `<button class="${tab === id ? 'on' : ''}" data-go="/dashboard/${id}" data-nav="${id}">${ic(i)}${l}</button>`).join('')}
    </nav>
  </div>`;
}

function meMenuItems() {
  return [
    { label: 'Account settings', icon: 'settings', fn: () => go('/dashboard/settings') },
    { label: 'Subscriptions', icon: 'gem', fn: () => go('/dashboard/subscriptions') },
    { label: 'History logs', icon: 'history', fn: () => go('/dashboard/history') },
    { label: 'Explore templates', icon: 'compass', fn: () => go('/') },
    '-',
    { label: 'Reset demo data', icon: 'refresh-cw', fn: () => { resetDemo(); render(); toast('Demo data reset'); } },
    { label: 'Sign out', icon: 'log-out', red: true, fn: signOut }
  ];
}
function signOut() { S.authed = false; save(); go('/login'); toast('Signed out', 'info'); }
function openMeSheet() {
  const p = plan();
  const m = openModal(`<div class="mb">
      <div class="row" style="gap:14px">${avatar().replace('class="av', 'style="width:52px;height:52px" class="av')}<div class="grow"><b style="font-size:17px">${esc(S.user.name)}</b><div class="mu" style="font-size:13px">${esc(S.user.email)}</div></div><button class="ib" data-close>${ic('x')}</button></div>
      <div class="bal"><div class="row between"><span class="eyebrow" style="font-size:10.5px">Available balance</span><span class="badge ac">${p.name}</span></div><div class="v"><span class="coin lg"></span><span data-coins>${fmt(S.user.coins)}</span></div><div class="bar"><i data-coinbar style="width:${Math.min(100, S.user.coins / p.coins * 100)}%"></i></div></div>
      <div class="col" style="gap:4px">${meMenuItems().filter(x => x !== '-').map((it, i) => `<button class="nv ${it.red ? '' : ''}" data-mi="${i}" style="height:48px${it.red ? ';color:var(--er)' : ''}">${ic(it.icon)}<span>${it.label}</span>${ic('chevron-right', 'sm')}</button>`).join('')}</div>
    </div>`);
  const items = meMenuItems().filter(x => x !== '-');
  m.el.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => { m.close(); items[+b.dataset.mi].fn(); });
}
function openNotifs(btn) {
  const rows = historyRows().slice(0, 4);
  menu(btn, rows.map(r => ({ label: `${r.status === 'failed' ? 'Failed' : r.status === 'processing' ? 'Processing' : 'Ready'} · ${SERVICE[r.service].label}`, icon: r.status === 'failed' ? 'circle-alert' : r.status === 'processing' ? 'loader-circle' : 'circle-check', fn: () => go('/dashboard/history') })).concat(['-', { label: 'View all history', icon: 'history', fn: () => go('/dashboard/history') }]), { head: '<div class="mhd"><b style="font-size:14px">Notifications</b></div>' });
  S.notif = 0; save(); $$('.notif .d, .nv .pip').forEach(e => e.remove());
}
function openCreateMenu(btn) {
  menu(btn, [
    { label: 'Ask your Assistant', icon: 'bot', fn: () => go('/dashboard/assistant') },
    { label: 'New identity', icon: 'scan-face', fn: () => { go('/dashboard/identity'); setTimeout(openNewIdentity, 200); } },
    { label: 'New image', icon: 'image-plus', kbd: 'I', fn: () => go('/dashboard/image/new') },
    { label: 'New video', icon: 'clapperboard', kbd: 'V', fn: () => go('/dashboard/video/new') },
    { label: 'New voiceover', icon: 'audio-lines', fn: () => go('/dashboard/voice') },
    { label: 'New editor project', icon: 'film', fn: newProject }
  ]);
}

/* ---------- Overview ---------- */
let ovTab = 'all';
function viewOverview() {
  const u = S.user, hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const doneSteps = { assistant: S.chats.length > 0, identity: S.refs.some(r => r.status === 'ready'), image: S.images.length > 0, video: S.videos.length > 0, voice: S.audio.length > 0, publish: S.published.length > 0 };
  const flow = [...TOOLS.filter(t => t.step), { id: 'publish', label: 'Publish Everywhere', hint: 'Check history and export to socials', icon: 'share-2', step: 6, c: 'rgba(255,255,255,.07)', cc: '#fff' }];
  const failed = S.extraHistory.find(h => h.status === 'failed');
  const sugg = [
    { t: 'Put yourself in the picture', d: 'Use your trained reference in a fresh image.', img: S.refs[0]?.img, go: '/dashboard/image/new?ref=' + (S.refs[0]?.id || '') },
    { t: 'Bring an image to life', d: 'Turn one of your images into a short video.', img: S.images[0]?.src, go: `/dashboard/video/new?from=${S.images[0]?.id || ''}` },
    { t: 'Give it a voice', d: 'Add a voiceover with a built-in voice — or clone your own.', icon: 'audio-lines', go: '/dashboard/voice' },
    failed ? { t: 'Pick up a stuck one', d: 'Your last attempt didn’t finish — give it another go.', icon: 'refresh-cw', warn: true, go: '/dashboard/video/new?retry=1' } : null,
    { t: 'Need ideas?', d: 'Brainstorm prompts and scripts with your Assistant.', icon: 'lightbulb', go: '/dashboard/assistant' }
  ].filter(Boolean);
  const recent = [...S.images.map(i => ({ k: 'img', t: i.created, i })), ...S.videos.map(v => ({ k: 'vid', t: v.created, v })), ...S.audio.map(a => ({ k: 'aud', t: a.created, a }))].sort((a, b) => b.t - a.t);
  const counts = { all: recent.length, img: S.images.length, vid: S.videos.length, aud: S.audio.length };
  return `<div class="page">
    <section class="hero-dash">
      <div>
        <span class="eyebrow" style="display:flex;align-items:center;gap:8px">${ic('sparkles', 'sm')}${greet}, ${esc(u.first)}</span>
        <h1 style="margin-top:12px">What are we making<br><span class="grad-tx">today?</span></h1>
        <p>Describe it in a sentence. Your Creative Director writes the prompts and generates it for you — one thing at a time.</p>
        <form class="prompt" data-form="hero-ask"><span style="color:var(--ac2)">${ic('wand-sparkles')}</span><input name="q" placeholder="e.g. A 15-second launch reel for my skincare brand" aria-label="Ask your assistant"><button class="btn btn-p" type="submit">Start ${ic('arrow-right')}</button></form>
        <div class="chips" style="margin-top:14px">${['Product ad for my sneakers', 'Talking-head hook for TikTok', 'Noir poster of me'].map(c => `<button class="chip" data-act="hero-chip" data-q="${c}">${c}</button>`).join('')}</div>
      </div>
      <div class="stack" aria-hidden="true">${['noir', 'ugc-vlog', 'cyberpunk'].map((k, i) => `<div class="tile" ${i === 1 ? 'data-hover-vid="ugc-vlog_v"' : ''}><img src="${src(k)}" alt=""></div>`).join('')}</div>
    </section>
    <div class="stats">
      ${[['Creations', recent.length, 'layers'], ['Images', S.images.length, 'image'], ['Videos', S.videos.length, 'clapperboard'], ['Voiceovers', S.audio.length, 'audio-lines']].map(([l, n, i]) => `<div class="stat"><span class="si">${ic(i)}</span><div><b class="num">${n}</b><span>${l}</span></div></div>`).join('')}
    </div>

    <section class="sec">
      <div class="sec-h"><h3>6-Step Creator Flow<small>— Your Personal Creator Assistant journey</small></h3><span class="lnk">${Object.values(doneSteps).filter(Boolean).length}/6 done</span></div>
      <div class="flow">${flow.map(f => `<button class="fl ${doneSteps[f.id] ? 'done' : ''}" style="--c:${f.c};--cc:${f.cc}" data-go="${f.id === 'publish' ? '/dashboard/history' : '/dashboard/' + f.id}">
          <span class="fi">${ic(f.icon)}</span>${doneSteps[f.id] ? `<span class="ck">${ic('check')}</span>` : `<span class="k">0${f.step}</span>`}
          <b>${f.id === 'assistant' ? 'Your Assistant' : f.label}</b><span>${f.hint}</span></button>`).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-h"><h3>For you<small>— picked from what you’ve been making</small></h3></div>
      <div class="grid g2">${sugg.map(s => `<button class="sugg ${s.warn ? 'warn' : ''}" data-go="${s.go}"><span class="th">${s.img ? `<img src="${src(s.img)}" alt="">` : ic(s.icon, 'lg')}</span><span class="grow"><b>${s.t}</b><span>${s.d}</span></span><span class="go">${ic('arrow-right')}</span></button>`).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-h"><h3>Recent creations</h3><a href="#/dashboard/history">View all ${ic('arrow-right', 'sm')}</a></div>
      <div class="seg" style="margin-bottom:16px" data-seg="ov">${[['all', 'Creations'], ['img', 'Images'], ['vid', 'Videos'], ['aud', 'Voiceovers']].map(([k, l]) => `<button class="${ovTab === k ? 'on' : ''}" data-k="${k}">${l} <span class="mu2 num">${counts[k]}</span></button>`).join('')}</div>
      <div class="grid g6" id="ovGrid">${recentGrid(recent)}</div>
    </section>

    <div class="grid g2 sec" style="align-items:start;gap:28px">
      <section>
        <div class="sec-h"><h3>Rendered Videos<small>— completed editor outputs</small></h3><a href="#/dashboard/editor">Studio ${ic('arrow-right', 'sm')}</a></div>
        <div class="col" style="gap:8px">${S.projects.filter(p => p.rendered).map(p => `<div class="pubrow"><div class="tile"><img src="${src(p.cover)}" alt=""></div><div class="grow"><b>${esc(p.name)}.mp4</b><div class="mu" style="font-size:12.5px">1080 × 1920 · ${fmtDur(p.dur)} · ${ago(p.updated)}</div></div><button class="ib" title="Download" data-act="download">${ic('download')}</button></div>`).join('') || `<div class="empty">No editor exports yet</div>`}</div>
      </section>
      <section>
        <div class="sec-h"><h3>Published Videos<small>— shared with public links</small></h3></div>
        <div class="col" style="gap:8px">${S.published.map(p => `<div class="pubrow"><div class="tile"><img src="${src(p.poster)}" alt=""></div><div class="grow"><b>${esc(p.title)}</b><div class="mu" style="font-size:12.5px">${fmt(p.views)} views · ${ago(p.created)}</div></div><button class="ib" title="Copy share link" data-act="copy-share" data-t="${p.token}">${ic('link')}</button><button class="ib" title="Open share page" data-go="/share/${p.token}">${ic('external-link')}</button></div>`).join('')}</div>
      </section>
    </div>

    <div class="grid g2 sec" style="align-items:start;gap:28px">
      <section>
        <div class="sec-h"><h3>Your references</h3><a href="#/dashboard/identity">Manage ${ic('arrow-right', 'sm')}</a></div>
        <p class="mu" style="font-size:13.5px;margin:-8px 0 16px">Train a reference to put a person or subject into your images.</p>
        <div class="row" style="gap:12px;overflow-x:auto;align-items:flex-start;padding-bottom:4px">${S.refs.map(refBubble).join('')}<button class="ref" data-act="new-identity"><span class="add">${ic('plus', 'lg')}</span><b class="mu">New</b></button></div>
      </section>
      <section>
        <div class="sec-h"><h3>Your voices</h3><a href="#/dashboard/voice">Manage ${ic('arrow-right', 'sm')}</a></div>
        <p class="mu" style="font-size:13.5px;margin:-8px 0 16px">Clone your voice, or use a built-in one for instant voiceovers.</p>
        <div class="col" style="gap:8px">${S.voices.map((v, i) => voiceRow(v, i)).join('')}<button class="btn btn-b" data-act="clone">${ic('mic')}Clone a new voice</button></div>
      </section>
    </div>
  </div>`;
}
function refBubble(r) {
  return `<button class="ref" data-go="/dashboard/identity"><span class="rph ${r.status === 'training' ? 'tr' : r.status === 'failed' ? 'fl2' : ''}" style="--p:${r.p || 0}%"><img src="${src(r.img)}" alt=""></span><b>${esc(r.name)}</b>${statusBadge(r.status)}</button>`;
}
function voiceRow(v, i) {
  return `<div class="vrow" data-vrow>${vAvatar(v, 40)}<div style="min-width:90px"><b>${esc(v.name)}</b><small>${v.tone || 'Cloned · ' + v.dur}</small></div>${wave(40, i + 3)}<button class="pb" data-act="play-row" aria-label="Play sample">${ic('play', 'sm')}</button></div>`;
}
function recentGrid(recent) {
  const r = recent.filter(x => ovTab === 'all' || x.k === ovTab).slice(0, 12);
  if (!r.length) return `<div class="empty" style="grid-column:1/-1">Nothing generated yet — your images, videos and voiceovers will show up here.</div>`;
  return r.map(x => x.k === 'img' ? imgTile({ ...x.i, ratio: '9:16' }, { actions: false }) : x.k === 'vid' ? vidTile(x.v) :
    `<button class="tile ar-916" data-go="/dashboard/voice" style="background:linear-gradient(160deg,${x.a.kind === 'music' ? '#0f3b2c,#0b1512' : '#2a1a4a,#0f0b18'});display:flex;flex-direction:column;justify-content:flex-end;padding:12px;text-align:left"><span class="badge" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,.4)">${ic(x.a.kind === 'music' ? 'music' : 'audio-lines', 'sm')}${x.a.kind === 'music' ? 'Music' : 'Voiceover'}</span>${wave(22, x.a.id.length + 2)}<b style="font-size:13px;margin-top:8px;line-height:1.25">${esc(x.a.title)}</b><small class="mu">${fmtDur(x.a.dur)}</small></button>`).join('');
}
function mountOverview() {
  const f = $('[data-form=hero-ask]');
  f && f.addEventListener('submit', e => { e.preventDefault(); const q = f.q.value.trim(); go('/dashboard/assistant'); if (q) setTimeout(() => sendChat(q), 250); });
  $('[data-seg=ov]')?.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; ovTab = b.dataset.k; $$('[data-seg=ov] button').forEach(x => x.classList.toggle('on', x === b)); $('#ovGrid').innerHTML = recentGrid([...S.images.map(i => ({ k: 'img', t: i.created, i })), ...S.videos.map(v => ({ k: 'vid', t: v.created, v })), ...S.audio.map(a => ({ k: 'aud', t: a.created, a }))].sort((a, b) => b.t - a.t)); });
  hoverPlay($('#view'));
}

/* ---------- My Assistant ---------- */
const MODES = [
  { id: 'idea', label: 'Idea', icon: 'lightbulb' }, { id: 'image', label: 'Image', icon: 'image' }, { id: 'video', label: 'Video', icon: 'clapperboard' },
  { id: 'talking', label: 'Talking Video', icon: 'mic-vocal' }, { id: 'voiceover', label: 'Voiceover', icon: 'audio-lines' }, { id: 'music', label: 'Music', icon: 'music' }
];
let chat = { msgs: [], mode: 'idea', ratio: '9:16', dur: 5, ref: null, voice: null, att: null, lock: true, busy: false };
const STARTERS = [
  { t: 'Plan a launch week', d: 'Five posts, one hero video and the hooks to go with them.', q: 'Plan a launch week of content for my new skincare serum', icon: 'calendar' },
  { t: 'Put me on a magazine cover', d: 'A neo-futuristic Tokyo cover with my face.', q: 'Put me on a neo-futuristic Tokyo magazine cover', icon: 'image', mode: 'image' },
  { t: 'Write a talking-head hook', d: 'A 10-second opener in my cloned voice.', q: 'Write a 10-second hook about why most brands fail on TikTok', icon: 'mic-vocal', mode: 'talking' },
  { t: 'Make a product spin', d: 'A premium ad-grade 360° of my sneaker.', q: 'Make a premium product spin video of a white sneaker', icon: 'clapperboard', mode: 'video' }
];
function viewAssistant() {
  return `<div class="chat"><div class="chat-main">
    <div class="chat-bar">
      <button class="btn btn-sm" data-act="chat-new">${ic('message-square-plus')}<span class="hide-m2">New Chat</span></button>
      <button class="ib bd sm" data-act="chat-hist" aria-label="Open chat history">${ic('history', 'sm')}</button>
    </div>
    <div class="chat-scroll" id="chatScroll"><div class="chat-in" id="chatIn">${chatBody()}</div></div>
    <div class="composer-wrap">
      <div class="modebar" id="modebar">${modeChips()}</div>
      <form class="composer" data-form="chat">
        <div class="attach" id="attach">${attachChips()}</div>
        <textarea name="q" rows="1" placeholder="Message your creative director…" aria-label="Message your creative director"></textarea>
        <div class="cbar">
          <button type="button" class="ib sm bd" data-act="chat-plus" title="Add image, character, or voice" aria-label="Add content or change creation mode">${ic('plus', 'sm')}</button>
          <span id="modeOpts" class="row" style="gap:6px">${modeOpts()}</span>
          <button class="send" type="submit" aria-label="Send" disabled>${ic('arrow-up')}</button>
        </div>
      </form>
      <p class="disclaim">Your director writes the prompts and generates for you — one thing at a time. It can make mistakes.</p>
    </div>
    <aside class="hist-drawer" id="histDrawer" aria-label="Chat history">
      <div class="row between" style="padding:16px 16px 8px"><b style="font-family:var(--fd);font-size:17px">Chat History</b><button class="ib sm" data-act="chat-hist" aria-label="Close chat history">${ic('x', 'sm')}</button></div>
      <div style="padding:0 8px;overflow:auto" class="col">${S.chats.length ? S.chats.map(c => `<button class="hist-item" data-act="chat-open" data-id="${c.id}"><b class="trunc">${esc(c.title)}</b><small>${ago(c.when)}</small></button>`).join('') : '<p class="mu" style="padding:16px">No history found</p>'}</div>
    </aside>
  </div></div>`;
}
function chatBody() {
  if (!chat.msgs.length) return `<div class="chat-hero">
    <div class="orb2">${ic('bot', 'xl')}</div>
    <span class="eyebrow">Your Creative Director</span>
    <h1>Tell me what you want to make.</h1>
    <p>I’ll write the prompts and generate it for you — images, videos, talking avatars, voiceovers and music.</p>
    <div class="starters">${STARTERS.map((s, i) => `<button class="starter" data-act="starter" data-i="${i}">${ic(s.icon)}<span><b>${s.t}</b>${s.d}</span></button>`).join('')}</div>
    <div class="tip" style="margin-top:10px;text-align:left;width:100%">${ic('lightbulb')}<div><b>Creator Tip</b>Attach a character with <strong>+</strong> to keep the same face across every generation.</div></div>
  </div>`;
  return chat.msgs.map(msgHtml).join('');
}
function msgHtml(m) {
  if (m.role === 'u') return `<div class="msg u"><div class="bub">${m.att ? `<img src="${src(m.att)}" alt="">` : ''}${m.mode && m.mode !== 'idea' ? `<span class="badge ac" style="margin-bottom:6px">${ic(MODES.find(x => x.id === m.mode).icon, 'sm')}${MODES.find(x => x.id === m.mode).label}</span><br>` : ''}${esc(m.text)}</div></div>`;
  return `<div class="msg a" data-mid="${m.id}"><div class="who">${ic('sparkles')}</div><div class="body">${m.html || '<div class="typing"><i></i><i></i><i></i></div>'}</div></div>`;
}
function modeChips() { return MODES.map(m => `<button class="chip ${chat.mode === m.id ? 'on' : ''}" data-act="mode" data-m="${m.id}">${ic(m.icon)}${m.label}</button>`).join(''); }
function attachChips() {
  const r = chat.ref && refById(chat.ref), v = chat.voice && voiceById(chat.voice);
  return [chat.att ? `<span class="chip on"><img src="${src(chat.att)}" alt="">Image<button type="button" data-act="att-x" data-k="att" aria-label="Remove">${ic('x', 'sm')}</button></span>` : '',
  r ? `<span class="chip on"><img src="${src(r.img)}" alt="">${esc(r.name)} · Character Lock<button type="button" data-act="att-x" data-k="ref" aria-label="Clear character">${ic('x', 'sm')}</button></span>` : '',
  v ? `<span class="chip on">${ic('audio-lines')}${esc(v.name)}<button type="button" data-act="att-x" data-k="voice" aria-label="Remove voice">${ic('x', 'sm')}</button></span>` : ''].join('');
}
function modeOpts() {
  const o = [];
  if (['image', 'video', 'talking'].includes(chat.mode)) o.push(`<button type="button" class="chip" data-act="chat-ratio" style="height:32px">${ic('ratio')}${chat.ratio}</button>`);
  if (['video'].includes(chat.mode)) o.push(`<button type="button" class="chip" data-act="chat-dur" style="height:32px">${ic('timer')}${chat.dur}s</button>`);
  if (chat.mode !== 'idea') o.push(`<span class="cost" style="background:var(--s3)"><span class="coin"></span>${{ image: COST.image, video: chat.dur > 5 ? COST.video10 : COST.video5, talking: COST.talking, voiceover: COST.voice, music: COST.music }[chat.mode]}</span>`);
  return o.join('');
}
function refreshComposer() { $('#modebar').innerHTML = modeChips(); $('#attach').innerHTML = attachChips(); $('#modeOpts').innerHTML = modeOpts(); }
function mountAssistant() {
  document.body.classList.add('has-chat');
  const f = $('[data-form=chat]'), ta = f.q, send = f.querySelector('.send');
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(200, ta.scrollHeight) + 'px'; send.disabled = !ta.value.trim() || chat.busy; };
  ta.addEventListener('input', fit);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
  f.addEventListener('submit', e => { e.preventDefault(); const q = ta.value.trim(); if (!q || chat.busy) return; ta.value = ''; fit(); sendChat(q); });
  if (chat.msgs.length) scrollChat();
}
function scrollChat() { const s = $('#chatScroll'); s && s.scrollTo({ top: s.scrollHeight, behavior: 'smooth' }); }
async function sendChat(q) {
  if (!$('#chatIn')) return;
  if (!chat.msgs.length) $('#chatIn').innerHTML = '';
  const um = { role: 'u', text: q, mode: chat.mode, att: chat.att };
  chat.msgs.push(um); $('#chatIn').insertAdjacentHTML('beforeend', msgHtml(um));
  const am = { role: 'a', id: uid() }; chat.msgs.push(am); $('#chatIn').insertAdjacentHTML('beforeend', msgHtml(am)); scrollChat();
  chat.busy = true;
  if (chat.msgs.length === 2) { S.chats.unshift({ id: uid(), title: q.slice(0, 48), when: Date.now() }); save(); }
  await sleep(900);
  const body = $(`[data-mid="${am.id}"] .body`); if (!body) return;
  const mode = chat.mode, r = chat.ref && refById(chat.ref);
  const prompt = craftPrompt(q, mode, r);
  const intro = {
    idea: `Love it. Here’s how I’d turn <b>“${esc(q)}”</b> into content that performs:`,
    image: `On it. I wrote a prompt${r ? ` with <b>${esc(r.name)}</b> locked in as the character` : ''} and I’m generating it now:`,
    video: `Great shot idea. Here’s the motion prompt — rendering a ${chat.dur}s clip now:`,
    talking: `Here’s a punchy script${chat.voice ? ` in <b>${esc(voiceById(chat.voice).name)}</b>` : ''}. I’m animating the face and syncing the speech:`,
    voiceover: `Here’s the voiceover script. Recording it now:`,
    music: `Here’s the brief I sent to the composer:`
  }[mode];
  body.innerHTML = `<p>${intro}</p>`;
  if (mode === 'idea') {
    const ideas = [['The hook', 'Open on the result, not the process — 1.5s to stop the scroll.'], ['The hero shot', 'A Cinematic Arc reveal of the product with film flares.'], ['The voice', 'A 12s talking-head in your cloned voice explaining the “why”.'], ['The proof', 'A Gen Z collage of real customer moments.']];
    for (const [t, d] of ideas) { await sleep(260); body.insertAdjacentHTML('beforeend', `<p style="animation:rise .4s var(--e) both"><b>${t}.</b> ${d}</p>`); scrollChat(); }
    await sleep(200);
    body.insertAdjacentHTML('beforeend', `<div class="row wrap" style="animation:rise .4s var(--e) both"><button class="btn btn-sm" data-act="mode-q" data-m="image" data-q="${esc(q)}">${ic('image')}Make the hero image</button><button class="btn btn-sm" data-act="mode-q" data-m="talking" data-q="${esc(q)}">${ic('mic-vocal')}Write the talking hook</button><button class="btn btn-sm" data-act="mode-q" data-m="video" data-q="${esc(q)}">${ic('clapperboard')}Animate a shot</button></div>`);
  } else {
    const cost = { image: COST.image, video: chat.dur > 5 ? COST.video10 : COST.video5, talking: COST.talking, voiceover: COST.voice, music: COST.music }[mode];
    body.insertAdjacentHTML('beforeend', `<div class="code"><div class="ch"><span>${mode === 'talking' || mode === 'voiceover' ? 'Script' : 'Prompt'}</span><button class="btn btn-sm btn-g" data-act="copy-code" aria-label="Copy code">${ic('copy')}Copy</button></div><pre>${esc(prompt)}</pre></div>`);
    scrollChat();
    if (!spend(cost)) { body.insertAdjacentHTML('beforeend', `<p class="mu">I paused here — top up your coins and I’ll pick it right back up.</p>`); chat.busy = false; return; }
    const card = document.createElement('div'); card.className = 'gencard'; body.appendChild(card);
    const pool = { image: ['hero1', 'cyberpunk', 'noir', 'chrome', 'nova'], video: ['hero-orbit', 'cinematic-arc', 'action-chase', 'product-spin'], talking: ['ugc-vlog'] }[mode];
    const pick = pool ? pool[Math.floor(Math.random() * pool.length)] : null;
    if (pool) {
      card.innerHTML = `<div class="tile ${mode === 'image' && chat.ratio === '1:1' ? 'ar-11' : 'ar-916'}"><div class="skel" style="position:absolute;inset:0;border-radius:0"></div></div><div class="grow"><b style="color:var(--tx)">${mode === 'image' ? 'Generating image' : 'Rendering video'}</b><div class="bar" style="margin:10px 0 6px"><i style="width:0"></i></div><small class="mu" data-pct>Queued…</small></div>`;
      scrollChat();
      await simulate(mode === 'image' ? 2600 : 3600, p => { card.querySelector('.bar i').style.width = p * 100 + '%'; card.querySelector('[data-pct]').textContent = `${Math.round(p * 100)}% · ${p < .3 ? 'Composing' : p < .7 ? 'Rendering details' : 'Finishing touches'}`; });
      let item;
      if (mode === 'image') { item = { id: uid(), src: pick, prompt, ratio: chat.ratio, created: Date.now(), ref: chat.ref, seed: Math.floor(Math.random() * 99999) }; S.images.unshift(item); }
      else { const vidk = pick + '_v'; item = { id: uid(), poster: pick, vid: vidk, prompt, mode: mode === 'talking' ? 'talking' : 'cinematic', dur: mode === 'talking' ? 12 : chat.dur, ratio: '9:16', created: Date.now(), voice: chat.voice }; S.videos.unshift(item); }
      save();
      card.innerHTML = `<div class="tile ${mode === 'image' && chat.ratio === '1:1' ? 'ar-11' : 'ar-916'}" ${mode === 'image' ? `data-open-img="${item.id}"` : `data-open-vid="${item.id}"`}>${mode === 'image' ? `<img class="reveal" src="${src(pick)}" alt="" style="animation:reveal 1.1s var(--e) both">` : `<video src="${src(item.vid)}" poster="${src(pick)}" muted loop playsinline autoplay style="animation:reveal 1.1s var(--e) both"></video>`}</div>
        <div class="grow col" style="gap:8px"><b style="color:var(--tx)">${mode === 'image' ? 'Your image is ready' : 'Your video is ready'}</b><small class="mu">Saved to your library · ${cost} coins</small>
        <div class="row wrap" style="gap:6px">${mode === 'image' ? `<button class="btn btn-sm" data-act="animate" data-id="${item.id}">${ic('clapperboard')}Animate</button>` : `<button class="btn btn-sm" data-act="to-studio" data-id="${item.id}">${ic('film')}Open in Studio</button>`}<button class="btn btn-sm btn-g" data-act="download">${ic('download')}</button></div></div>`;
    } else {
      const item = { id: uid(), title: mode === 'music' ? 'Assistant music bed' : 'Assistant voiceover', kind: mode === 'music' ? 'music' : 'voice', voice: chat.voice || 'rachel', dur: mode === 'music' ? 30 : 11, text: prompt, created: Date.now() };
      card.innerHTML = `<div class="grow"><b style="color:var(--tx)">Recording…</b><div class="bar" style="margin:10px 0 6px"><i style="width:0"></i></div></div>`;
      await simulate(2200, p => card.querySelector('.bar i').style.width = p * 100 + '%');
      S.audio.unshift(item); save();
      card.style.maxWidth = '520px';
      card.innerHTML = `<div class="vrow" style="border:0;padding:0;background:none;width:100%"><button class="pb" data-act="play-row" aria-label="Play">${ic('play', 'sm')}</button><div style="min-width:0"><b>${esc(item.title)}</b><small>${fmtDur(item.dur)} · ${mode === 'music' ? 'Music' : esc(voiceById(item.voice).name)}</small></div>${wave(44, 7)}<button class="ib sm" data-act="download" aria-label="Download">${ic('download', 'sm')}</button></div>`;
    }
    body.insertAdjacentHTML('beforeend', `<p class="mu" style="font-size:13px">Want a variation? Tell me what to change — lighting, outfit, camera move or tone.</p>`);
  }
  chat.busy = false; scrollChat();
  const ta = $('[data-form=chat] textarea'); ta && ta.dispatchEvent(new Event('input'));
}
function craftPrompt(q, mode, r) {
  const who = r ? `${r.name} (Character Lock)` : 'the subject';
  if (mode === 'image') return `${q}. Featuring ${who}. Cinematic lighting, rich colour grade, sharp focus on the face, shallow depth of field, editorial composition, ${chat.ratio} frame.`;
  if (mode === 'video') return `${q}. Slow push-in, then a smooth arcing move around ${who}; subtle film grain, natural motion blur, ${chat.dur}s, ${chat.ratio}.`;
  if (mode === 'talking') return `“Stop scrolling — ${q.replace(/^write( a)?/i, '').trim()}. Here’s the one thing nobody tells you…”\n\n[Expression: confident, slight smile. Camera: handheld selfie, warm daylight.]`;
  if (mode === 'voiceover') return `${q.charAt(0).toUpperCase() + q.slice(1)}. Made for the moments that matter — and made to be shared.`;
  return `${q}. Warm, modern, 90 BPM, soft keys and a light kick, loops cleanly for 30 seconds.`;
}
function chatPlus(btn) {
  menu(btn, [
    { label: 'Add image', icon: 'image-plus', fn: async () => { const f = await pickFile(); if (f) { chat.att = f.url; refreshComposer(); } } },
    { label: 'Use sample image', icon: 'sparkles', fn: () => { chat.att = 'hero2'; refreshComposer(); } },
    '-',
    ...S.refs.filter(r => r.status === 'ready').map(r => ({ label: `Character · ${r.name}`, icon: 'scan-face', fn: () => { chat.ref = r.id; refreshComposer(); toast(`Character Lock on — ${r.name}`, 'info'); } })),
    '-',
    ...S.voices.map(v => ({ label: `Voice · ${v.name}`, icon: 'mic', fn: () => { chat.voice = v.id; refreshComposer(); } })),
    { label: 'Voice · Rachel (built-in)', icon: 'audio-lines', fn: () => { chat.voice = 'rachel'; refreshComposer(); } }
  ], { align: 'left' });
}
