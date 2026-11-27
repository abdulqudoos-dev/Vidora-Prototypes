/* Router, global actions, keyboard. */
function route() {
  const raw = decodeURIComponent(location.hash.slice(1) || '/');
  const [pq, anchor] = raw.split('#'); const [path, qs] = pq.split('?');
  const parts = path.split('/').filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  return { path: '/' + parts.join('/'), parts, q, anchor, tab: parts[0] === 'dashboard' ? (parts[1] || 'overview') : null, sub: parts[2] };
}
function go(p) { const h = '#' + p; if (location.hash === h) render(); else location.hash = h; }

const PUBLIC = { '/': pageFeed, '/login': pageLogin, '/signup': pageSignup, '/forgot-password': pageForgot, '/verify-email': () => pageVerify('reset'), '/verify-email-signup': () => pageVerify('signup'), '/set-password': pageSetPassword, '/password-updated': () => pageDone('pw'), '/account-created': () => pageDone('acct') };
const TITLES = { '/': 'Explore templates', '/login': 'Sign in', '/signup': 'Create an account', '/forgot-password': 'Forgot password', '/verify-email': 'Check your email', '/verify-email-signup': 'Verify your email', '/set-password': 'Set a new password', '/password-updated': 'Password updated', '/account-created': 'Account created' };
const VIEWS = {
  overview: [viewOverview, mountOverview], assistant: [viewAssistant, mountAssistant], identity: [viewIdentity], image: [viewImage, () => mountImageNew()], video: [viewVideo, () => mountVideoNew()],
  voice: [viewVoice, mountVoice], editor: [viewEditor], subscriptions: [viewSubs, mountSubs], history: [viewHistory, mountHistory], settings: [viewSettings, mountSettings]
};

let lastPath = null;
function render() {
  const r = route(), app = document.getElementById('app');
  closeMenu(); modalStack.slice().forEach(m => m.close()); stopPlay();
  if (ED) ED.playing = false;
  document.body.classList.remove('has-chat', 'has-genfoot');
  const samePage = lastPath === r.path; lastPath = r.path;
  let title = 'Vidora';
  if (PUBLIC[r.path]) {
    if (S.authed && ['/login', '/signup'].includes(r.path) && !r.q.force) { /* signed-in users still may view auth screens from the overview */ }
    app.innerHTML = PUBLIC[r.path]();
    title = TITLES[r.path];
    r.path === '/' ? mountFeed() : mountAuth();
  } else if (r.parts[0] === 'share') {
    app.innerHTML = pageShare(r.parts[1]); mountShare(); title = 'Shared video';
  } else if (r.parts[0] === 'dashboard') {
    if (!S.authed) { authCtx.tpl = null; toast('Sign in to continue', 'info'); return go('/login'); }
    if (r.tab === 'editor' && r.sub) { app.innerHTML = pageStudio(r.sub); mountStudio(); title = (ED?.p.name || 'Editor') + ' · Editing Studio'; }
    else {
      const v = VIEWS[r.tab];
      if (!v) { app.innerHTML = page404(); title = 'Not found'; }
      else {
        app.innerHTML = dashShell(r.tab);
        $('#view').innerHTML = v[0](r.sub, r.q);
        v[1] && v[1]();
        hoverPlay($('#view'));
        const t = TOOL(r.tab); title = t.label;
        if (r.sub === 'new') { const ttl = r.tab === 'image' ? 'New image' : 'New video'; $('#crumbT').innerHTML = `<a href="#/dashboard/${r.tab}" style="color:var(--mu);font-weight:450">${t.label}</a>`; $('#crumbT').insertAdjacentHTML('afterend', `${ic('chevron-right')}<b>${ttl}</b>`); $('#mTitle') && ($('#mTitle').textContent = ttl); title = ttl; }
        else if (r.sub) { $('#crumbT').innerHTML = `<a href="#/dashboard/${r.tab}" style="color:var(--mu);font-weight:450">${t.label}</a>`; $('#crumbT').insertAdjacentHTML('afterend', `${ic('chevron-right')}<b>Generation Output</b>`); }
      }
    }
  } else { app.innerHTML = page404(); title = 'Not found'; }
  document.title = `${title} — Vidora`;
  if (!samePage || !r.anchor) window.scrollTo(0, 0);
}

/* ---------- actions ---------- */
const ACT = {
  drawer: openDrawer,
  filter: b => { feedFilter = b.dataset.f; feedIdx = 0; render(); },
  jump: b => { const i = feedList().findIndex(t => t.id === b.dataset.id); if (i < 0) { feedFilter = 'All'; render(); } $('#feed').children[Math.max(0, feedList().findIndex(t => t.id === b.dataset.id))].scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  like: b => { const id = b.dataset.id, l = new Set(S.liked); l.has(id) ? l.delete(id) : l.add(id); S.liked = [...l]; save(); b.classList.toggle('liked', l.has(id)); b.lastElementChild.textContent = l.has(id) ? 'Saved' : 'Save'; if (l.has(id)) toast('Saved to your presets'); },
  'share-tpl': b => copyText(`https://www.usevidora.com/?t=${b.dataset.id}`, 'Template link copied'),
  'create-tpl': b => openTplSheet(TPL(b.dataset.id)),
  mute: b => { const v = b.closest('.reel').querySelector('video'); v.muted = !v.muted; b.innerHTML = ic(v.muted ? 'volume-x' : 'volume-2'); if (!v.muted) toast('Preview clips are silent in this prototype', 'info'); },
  google: async b => { b.classList.add('busy'); await sleep(800); authCtx.email = S.user.email; signIn(); },
  peek: b => { const i = b.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = ic(show ? 'eye' : 'eye-off', 'sm'); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); },
  'demo-code': () => { const ins = $$('.otp input'); '482913'.split('').forEach((c, i) => { ins[i].value = c; ins[i].classList.add('fill'); }); $('form[data-form=verify] [type=submit]').disabled = false; },
  resend: b => { if (+b.dataset.left > 0) return; toast('A new code is on its way', 'info'); },
  'copy-share': b => copyText(`https://www.usevidora.com/share/${b.dataset.t}`, 'Share link copied'),
  'like-share': b => { b.classList.toggle('btn-p'); b.innerHTML = `${ic('heart')}${b.classList.contains('btn-p') ? 'Liked' : 'Like'}`; },
  'me-menu': b => menu(b, meMenuItems(), { align: 'left', head: `<div class="mhd">${avatar()}<div><b style="font-size:13.5px">${esc(S.user.name)}</b><div class="mu" style="font-size:12px">${plan().name} plan</div></div></div><hr>` }),
  'me-sheet': openMeSheet, notifs: openNotifs, 'create-menu': openCreateMenu, 'create-sheet': openCreateSheet, cmdk: openCmdk,
  'hero-chip': b => { const f = $('[data-form=hero-ask]'); f.q.value = b.dataset.q; f.requestSubmit(); },
  'new-identity': () => openNewIdentity(), clone: () => openClone(),
  'play-row': b => playRow(b.closest('[data-vrow]')),
  download: () => toast('Download started', 'info'),
  /* assistant */
  'chat-new': () => { chat.msgs = []; chat.busy = false; $('#chatIn').innerHTML = chatBody(); $('#histDrawer').classList.remove('open'); },
  'chat-hist': () => $('#histDrawer').classList.toggle('open'),
  'chat-open': b => { const c = S.chats.find(x => x.id === b.dataset.id); $('#histDrawer').classList.remove('open'); chat.msgs = []; $('#chatIn').innerHTML = ''; sendChat(c.title); },
  starter: b => { const s = STARTERS[+b.dataset.i]; chat.mode = s.mode || 'idea'; refreshComposer(); sendChat(s.q); },
  mode: b => { chat.mode = b.dataset.m; refreshComposer(); $('[data-form=chat] textarea').focus(); },
  'mode-q': b => { chat.mode = b.dataset.m; refreshComposer(); sendChat(b.dataset.q); },
  'att-x': b => { chat[b.dataset.k] = null; refreshComposer(); },
  'chat-plus': b => chatPlus(b),
  'chat-ratio': b => menu(b, ['9:16', '1:1', '16:9'].map(r => ({ label: r, icon: 'ratio', fn: () => { chat.ratio = r; refreshComposer(); } })), { align: 'left' }),
  'chat-dur': b => menu(b, [5, 10].map(d => ({ label: d + ' seconds', icon: 'timer', fn: () => { chat.dur = d; refreshComposer(); } })), { align: 'left' }),
  'copy-code': b => copyText(b.closest('.code').querySelector('pre').textContent, 'Prompt copied'),
  animate: b => animateFrom(b.dataset.id),
  'to-studio': b => { const v = S.videos.find(x => x.id === b.dataset.id); v && openInStudio(v); },
  /* identity */
  refresh: () => { render(); toast('Up to date', 'info'); },
  'del-ref': async b => { if (await confirmBox({ title: 'Delete Custom Reference?', body: 'Images you already made stay in your library, but you won’t be able to generate with this face again.' })) { S.refs = S.refs.filter(r => r.id !== b.dataset.id); save(); render(); toast('Reference deleted'); } },
  'retry-ref': b => { const r = refById(b.dataset.id); r.status = 'training'; r.p = 5; save(); render(); },
  /* image */
  enhance: () => { const ta = $('[data-form=img] textarea'); if (!ta.value.trim()) return toast('Write a few words first', 'info'); ta.value = ta.value.replace(/[.\s]+$/, '') + ', cinematic lighting, rich colour grade, 85mm lens, shallow depth of field, ultra detailed'; ta.dispatchEvent(new Event('input')); toast('Prompt enhanced', 'ok'); },
  surprise: () => { const ideas = ['A cinematic travel poster of Jamaica, retro typography, golden hour, palm silhouettes', 'Me as an astronaut on a lavender dune under a giant moon, cinematic wide', 'Luxury perfume ad, violet smoke swirling around a glass bottle on black marble', 'Rainy neon Tokyo street at night, me in a techwear jacket, anamorphic flare']; const ta = $('[data-form=img] textarea'); ta.value = ideas[Math.floor(Math.random() * ideas.length)]; ta.dispatchEvent(new Event('input')); },
  'pick-tpl': b => { const id = b.dataset.id; imgForm.tpl = imgForm.tpl === id ? null : id; if (imgForm.tpl) { imgForm.prompt = TPL(id).prompt; const ta = $('[data-form=img] textarea'); ta.value = imgForm.prompt; ta.dispatchEvent(new Event('input')); } $$('.tpl[data-act=pick-tpl]').forEach(x => x.classList.toggle('on', x.dataset.id === imgForm.tpl)); if (imgState.phase !== 'gen') { imgState = { phase: 'idle', item: null }; $('#imgStage').innerHTML = imgStage(); } },
  'pick-ref': b => { imgForm.ref = b.dataset.id || null; $$('[data-act=pick-ref]').forEach(x => x.classList.toggle('on', (x.dataset.id || null) === imgForm.ref)); b.closest('.fld').querySelector('.lbl small').textContent = imgForm.ref ? 'Character Lock on' : 'None'; if (imgState.phase !== 'gen') $('#imgStage').innerHTML = imgStage(); },
  'add-refimg': async () => { const f = await pickFile(); if (f) { imgForm.refImg = f.url; render(); } },
  'rm-refimg': () => { imgForm.refImg = null; render(); },
  'clear-seed': () => { imgForm.seed = ''; $('[data-form=img] [name=seed]').value = ''; },
  variation: () => { if (spend(COST.image)) generateImage(); },
  'copy-prompt': b => { const i = S.images.find(x => x.id === b.dataset.id); copyText(i.prompt, 'Prompt copied'); },
  'copy-text': b => copyText(b.dataset.t),
  remix: b => { const i = S.images.find(x => x.id === b.dataset.id); imgForm = { ...imgForm, prompt: i.prompt, tpl: i.tpl, ref: i.ref, ratio: i.ratio }; imgState = { phase: 'idle', item: null }; go('/dashboard/image/new'); },
  'to-studio-img': b => { const i = S.images.find(x => x.id === b.dataset.id); const v = S.videos.find(x => x.poster === i.src); newProject(v || S.videos[0]); },
  'del-img': async b => { if (await confirmBox({ title: 'Delete this image?', body: 'This can’t be undone.' })) { S.images = S.images.filter(x => x.id !== b.dataset.id); save(); go('/dashboard/image'); toast('Image deleted'); } },
  /* video */
  frame: async (b, e) => {
    if (e.target.closest('[data-act=frame-x]')) return;
    const k = b.dataset.k;
    menu(b, [{ label: 'Upload a photo', icon: 'upload', fn: async () => { const f = await pickFile(); if (f) { vidForm[k] = f.url; refreshVid(true); } } }, '-', ...S.images.slice(0, 5).map(i => ({ label: 'From library · ' + i.prompt.slice(0, 26) + '…', icon: 'image', fn: () => { vidForm[k] = i.src; refreshVid(true); } }))], { align: 'left' });
  },
  'frame-x': b => { vidForm[b.dataset.k] = null; refreshVid(true); },
  'pick-vtpl': b => { const id = b.dataset.id; vidForm.tpl = vidForm.tpl === id ? null : id; if (vidForm.tpl) { if (id === 'ugc') { vidForm.mode = 'talking'; render(); return; } vidForm.prompt = TPL(id).prompt; if (!vidForm.start) vidForm.start = TPL(id).img; } refreshVid(true); },
  toggle: b => { vidForm[b.dataset.k] = !vidForm[b.dataset.k]; b.classList.toggle('on'); b.setAttribute('aria-checked', vidForm[b.dataset.k]); },
  'pick-face': b => { vidForm.face = b.dataset.k; $$('[data-act=pick-face]').forEach(x => x.classList.toggle('on', x === b)); updateChecklist(); if (vidState.phase !== 'gen') { vidState = { phase: 'idle', item: null }; $('#vidStage').innerHTML = vidStageHtml(); } },
  'upload-face': async () => { const f = await pickFile(); if (f) { vidForm.face = f.url; refreshVid(true); } },
  'voice-picker': () => openVoicePicker(id => { vidForm.voice = id; refreshVid(true); }, vidForm.voice),
  'write-script': () => { const ta = $('[data-form=vid] [name=script]'); ta.value = 'Okay, three things I wish I knew before launching my brand. Number one: your first customers are your best marketers — so treat them like it.'; ta.dispatchEvent(new Event('input')); },
  'publish-vid': b => { const v = S.videos.find(x => x.id === b.dataset.id); let p = S.published.find(x => x.vid === v.vid && x.title.startsWith('My')); if (!p) { p = { id: uid(), title: TPL(v.tpl)?.name ? `My ${TPL(v.tpl).name}` : 'My Vidora video', poster: v.poster, vid: v.vid, views: 0, token: uid() + '-' + (v.tpl || 'video'), created: Date.now() }; S.published.unshift(p); save(); } shareModal(p); },
  'del-vid': async b => { if (await confirmBox({ title: 'Delete this generation?', body: 'This can’t be undone.' })) { S.videos = S.videos.filter(x => x.id !== b.dataset.id); save(); go('/dashboard/video'); toast('Video deleted'); } },
  /* voice */
  'voice-picker-tts': () => openVoicePicker(id => { voiceForm.voice = id; render(); }, voiceForm.voice),
  sample: b => { voiceForm.text = SAMPLES[+b.dataset.i].s; const ta = $('[data-form=voice] [name=text]'); ta.value = voiceForm.text; ta.dispatchEvent(new Event('input')); },
  'music-idea': b => { voiceForm.music = b.dataset.s; $('[data-form=voice] [name=music]').value = b.dataset.s; },
  'use-voice': b => { voiceForm.voice = b.dataset.id; voiceForm.kind = 'voice'; render(); toast(`Using ${esc(voiceById(b.dataset.id).name)}`, 'info'); },
  'del-voice': async b => { if (await confirmBox({ title: 'Delete Cloned Voice', body: 'Audio you already generated stays, but this voice won’t be available anymore.' })) { S.voices = S.voices.filter(v => v.id !== b.dataset.id); if (voiceForm.voice === b.dataset.id) voiceForm.voice = 'rachel'; save(); render(); toast('Voice deleted successfully'); } },
  'audio-details': b => { const a = S.audio.find(x => x.id === b.dataset.id); openModal(`${mHead(esc(a.title), a.kind === 'music' ? 'Music' : 'Voiceover')}<div class="mb"><div class="pcopy">${esc(a.text)}</div><dl class="kv card pad" style="margin:0"><dt>Service</dt><dd>VoiceSync AI</dd><dt>Voice</dt><dd>${a.voice ? esc(voiceById(a.voice)?.name || '') : '—'}</dd><dt>Length</dt><dd>${fmtDur(a.dur)}</dd><dt>Generated</dt><dd>${ago(a.created)}</dd></dl></div><div class="mf"><button class="btn" data-close>Close</button><button class="btn btn-p" data-act="download">${ic('download')}Download MP3</button></div>`, { cls: 'sm' }); },
  'audio-to-studio': () => { const p = S.projects[0]; p ? go('/dashboard/editor/' + p.id) : newProject(); toast('Open the Audio tab to drop it on the timeline', 'info'); },
  /* editor list */
  'new-project': () => newProject(),
  'del-project': async b => { if (await confirmBox({ title: 'Delete project?', body: 'Your generated media stays in the library.' })) { S.projects = S.projects.filter(p => p.id !== b.dataset.id); save(); render(); toast('Project deleted'); } },
  'proj-menu': b => { const p = S.projects.find(x => x.id === b.dataset.id); menu(b, [{ label: 'Open', icon: 'square-pen', fn: () => go('/dashboard/editor/' + p.id) }, { label: 'Duplicate', icon: 'copy', fn: () => { S.projects.unshift({ ...p, id: uid(), name: p.name + ' copy', updated: Date.now(), rendered: false }); save(); render(); } }, '-', { label: 'Delete project', icon: 'trash-2', red: true, fn: () => ACT['del-project'](b) }]); },
  /* subscriptions */
  billing: () => toast('Opening the billing portal…', 'info'),
  'to-boost': (b, e) => { e.preventDefault(); $('#boost').scrollIntoView({ behavior: 'smooth' }); },
  'change-plan': b => changePlan(b.dataset.id),
  'buy-boost': buyBoost,
  'boost-q': () => { },
  /* history */
  'export-csv': () => toast('History exported as CSV', 'info'),
  'hist-filter': b => histFilterMenu(b),
  'hist-rm': b => { hist[b.dataset.k].delete(b.dataset.v); histRefresh(); },
  'hist-clear': () => { hist.svc.clear(); hist.st.clear(); hist.q = ''; const q = $('[data-hq]'); if (q) q.value = ''; histRefresh(); },
  'hist-open': b => histOpen(b.dataset.id),
  'hist-page': b => { hist.page += +b.dataset.d; $('#histBody').innerHTML = histBody(); $('#histBody').scrollIntoView({ block: 'nearest' }); },
  /* settings */
  'set-tab': b => { setTab = b.dataset.k; $$('.set-nav .nv').forEach(x => x.classList.toggle('on', x === b)); $('#setBody').innerHTML = setBody(); mountSettings(); },
  'avatar-change': async () => { const f = await pickFile(); if (f) { S.user.avatar = f.url; save(); render(); toast('Photo updated'); } },
  'avatar-rm': () => { S.user.avatar = null; save(); render(); },
  signout: signOut,
  'delete-account': async () => { if (await confirmBox({ title: 'Delete your account?', body: 'This permanently deletes your identities, voices, images, videos and projects. This can’t be undone.', ok: 'Delete account' })) { toast('This is a prototype — nothing was deleted', 'info'); } }
};

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && !a.closest('#studio [data-ed]')) {
    const fn = ACT[a.dataset.act];
    if (fn) { e.preventDefault(); e.stopPropagation(); fn(a, e); return; }
  }
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); return go(g.dataset.go); }
  if (e.target.closest('[data-back]')) { const r = route(); return go(r.sub ? `/dashboard/${r.tab}` : '/dashboard'); }
  const oi = e.target.closest('[data-open-img]'); if (oi) return go('/dashboard/image/' + oi.dataset.openImg);
  const ov = e.target.closest('[data-open-vid]'); if (ov) return go('/dashboard/video/' + ov.dataset.openVid);
});
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return openCmdk(); }
  if (e.key === 'Escape') { if (openMenuEl) return closeMenu(); const top = modalStack[modalStack.length - 1]; if (top) return top.close(); const sc = $('#layer .scrim'); if (sc) { sc.classList.add('out'); setTimeout(() => sc.remove(), 200); } const hd = $('#histDrawer.open'); hd && hd.classList.remove('open'); return; }
  if ((e.key === 'Enter' || e.key === ' ') && !typing && document.activeElement?.matches('[data-open-img],[data-open-vid],.frame,[data-v]')) { e.preventDefault(); document.activeElement.click(); return; }
  if (typing || modalStack.length) return;
  if ($('#feed') && ['ArrowDown', 'ArrowUp', 'j', 'k'].includes(e.key)) { e.preventDefault(); feedStep(e.key === 'ArrowDown' || e.key === 'j' ? 1 : -1); }
  if ($('#studio') && ED) {
    if (e.key === ' ') { e.preventDefault(); edPlay(); }
    else if (e.key.toLowerCase() === 's' && !e.metaKey && !e.ctrlKey) edSplit();
    else if (e.key === 'Backspace' || e.key === 'Delete') edDelete();
    else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); edUndo(e.shiftKey); }
    else if (e.key === 'ArrowRight') { ED.t = Math.min(edTotal(), ED.t + (e.shiftKey ? 1 : 1 / 30)); edPlayhead(); }
    else if (e.key === 'ArrowLeft') { ED.t = Math.max(0, ED.t - (e.shiftKey ? 1 : 1 / 30)); edPlayhead(); }
  }
});
addEventListener('hashchange', render);
addEventListener('resize', () => { if ($('#feed')) hideOnDesktop(); });
/* identity training progress ticks along in the background */
setInterval(() => {
  let changed = false;
  S.refs.forEach(r => { if (r.status === 'training') { r.p = Math.min(100, (r.p || 0) + 4); changed = true; if (r.p >= 100) { r.status = 'ready'; delete r.p; toast(`${esc(r.name)} finished training`, 'ok'); } } });
  if (changed) { save(); S.refs.forEach(r => { const c = document.querySelector(`#refGrid [data-ref="${r.id}"]`); if (c && (r.status === 'training' || c.querySelector('.badge.wa'))) { c.outerHTML = identityCard(r).replace('animation:rise .45s var(--e) both', ''); } }); }
}, 4000);
window.Vidora = { go, render, state: () => S, reset: resetDemo, signIn: () => { S.authed = true; save(); } };
render();
