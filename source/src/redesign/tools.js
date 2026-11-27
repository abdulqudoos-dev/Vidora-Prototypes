/* Create Your Identity · Bring To Life (Image) · Bring To Life (Video) · Give It A Voice */
const pageHead = (t, title, sub, actions = '') => `<div class="ph"><div><div class="eyebrow">${t.step ? `<span class="badge" style="background:${t.c};color:${t.cc}">Step 0${t.step}</span>` : ''}${ic(t.icon, 'sm')}${t.short || t.label}</div><h1>${title}</h1><p>${sub}</p></div>${actions ? `<div class="row acts2">${actions}</div>` : ''}</div>`;

/* ================= Identity ================= */
function viewIdentity() {
  const t = TOOL('identity');
  return `<div class="page">${pageHead(t, 'Create Your Identity', 'Upload a photo of yourself or a character — lock it in and reuse it as a consistent face across your generated images.', `<button class="ib bd" data-act="refresh" title="Refresh">${ic('refresh-cw')}</button><button class="btn btn-p" data-act="new-identity">${ic('plus')}New identity</button>`)}
    ${S.refs.length ? `<div class="grid g4" id="refGrid">${S.refs.map(identityCard).join('')}
      <button class="proj-new" style="aspect-ratio:auto;min-height:280px" data-act="new-identity"><span class="ni">${ic('plus', 'lg')}</span>New identity<small class="mu" style="font-weight:450">Ready instantly</small></button></div>`
      : `<div class="empty"><div class="ei">${ic('scan-face', 'lg')}</div><h4>No identities yet</h4><p>Upload a photo of yourself or a character and it's ready instantly — reuse it as Character Lock in any image generation.</p><button class="btn btn-p" data-act="new-identity">${ic('plus')}Create your identity</button></div>`}
    <div class="sec grid g3">
      ${[['scan-face', 'One clear photo', 'Front-facing, good light, no sunglasses. One face per photo.'], ['lock', 'Character Lock', 'Reuse the same face across generations — turn it on in any image or chat.'], ['shield-check', 'Private to you', 'Identities are only used for your own generations. Delete them any time.']].map(([i, b, s]) => `<div class="card pad row" style="align-items:flex-start;gap:14px"><span class="si" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--s2);color:var(--ac2);flex:none">${ic(i)}</span><div><b>${b}</b><p class="mu" style="font-size:13.5px;margin-top:4px">${s}</p></div></div>`).join('')}
    </div></div>`;
}
function identityCard(r) {
  const n = S.images.filter(i => i.ref === r.id).length;
  return `<div class="card" style="overflow:hidden;animation:rise .45s var(--e) both" data-ref="${r.id}">
    <div class="tile ar-34" style="border-radius:0"><img src="${src(r.img)}" alt="">${r.status === 'training' ? `<div style="position:absolute;inset:0;background:rgba(7,7,10,.55);backdrop-filter:blur(2px);display:grid;place-items:center;z-index:2"><div class="col" style="align-items:center;gap:8px"><div style="width:44px;height:44px;border-radius:50%;border:3px solid var(--s4);border-top-color:var(--wa);animation:spin 1s linear infinite"></div><b class="num">${r.p || 0}%</b></div></div>` : ''}
      <div class="tt">${statusBadge(r.status, r.p)}</div>
      <div class="tacts" style="opacity:1;transform:none"><button class="ib" data-act="del-ref" data-id="${r.id}" title="Delete reference">${ic('trash-2', 'sm')}</button></div></div>
    <div style="padding:14px 16px" class="row between"><div><b style="font-size:15px">${esc(r.name)}</b><div class="mu" style="font-size:12.5px">${n} image${n === 1 ? '' : 's'} · ${ago(r.created)}</div></div>
      ${r.status === 'ready' ? `<button class="btn btn-sm" data-go="/dashboard/image/new?ref=${r.id}">${ic('image-plus')}Use</button>` : r.status === 'failed' ? `<button class="btn btn-sm" data-act="retry-ref" data-id="${r.id}">${ic('refresh-cw')}Retry</button>` : ''}</div>
  </div>`;
}
function openNewIdentity() {
  let photo = null;
  const m = openModal(`${mHead('Create your identity', 'Upload one photo — we’ll use it as this identity’s face.')}
    <div class="mb">
      <div class="fld"><label class="lbl" for="refName">Name</label><input class="in" id="refName" placeholder="Reference name (e.g. “Me”, “Sarah”)" autofocus></div>
      <div class="fld"><span class="lbl">Identity photo <small>JPG or PNG</small></span>
        <button class="drop" data-up style="padding:22px"><span class="di" style="width:64px;height:64px">${ic('upload', 'lg')}</span><span><b>Upload</b><small>Drag a photo here or click to choose. It stays in your browser.</small></span></button>
        <div class="row" style="gap:8px;margin-top:4px"><span class="mu2" style="font-size:12.5px">Or try a sample:</span>${['s1', 's5', 'kai', 'singer'].map(k => `<button class="pick" data-s="${k}" style="width:auto"><span class="ph2" style="width:40px;height:40px"><img src="${src(k)}" alt=""></span></button>`).join('')}</div>
      </div>
      <div class="tip">${ic('sparkles')}<div><b>Ready instantly</b>Ready instantly — reusable forever after.</div></div>
    </div>
    <div class="mf"><button class="btn" data-close>Cancel</button><button class="btn btn-p" data-ok disabled>${ic('scan-face')}Create identity</button></div>`);
  const ok = m.el.querySelector('[data-ok]'), name = m.el.querySelector('#refName'), drop = m.el.querySelector('.drop');
  const upd = () => ok.disabled = !(photo && name.value.trim());
  const setP = p => { photo = p; drop.classList.add('has'); drop.querySelector('.di').innerHTML = `<img src="${src(p)}" alt="">`; drop.querySelector('b').textContent = 'Photo added'; drop.querySelector('small').textContent = 'Click to replace'; if (!name.value) name.value = 'Me'; m.el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === p)); upd(); };
  name.oninput = upd;
  drop.onclick = async () => { const f = await pickFile(); f && setP(f.url); };
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) { const r = new FileReader(); r.onload = () => setP(r.result); r.readAsDataURL(f); } };
  m.el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => setP(b.dataset.s));
  ok.onclick = async () => {
    ok.classList.add('busy'); await sleep(900);
    const r = { id: uid(), name: name.value.trim(), img: photo, status: 'ready', created: Date.now() };
    S.refs.unshift(r); save(); m.close(); toast(`${esc(r.name)} is ready — use it as Character Lock`, 'ok', { label: 'Use now', fn: () => go('/dashboard/image/new?ref=' + r.id) });
    if (route().tab === 'identity' || route().tab === 'overview') render();
  };
}

/* ================= Image ================= */
let imgForm = { prompt: '', tpl: null, ref: null, refImg: null, ratio: '9:16', seed: '' }, imgState = { phase: 'idle', item: null };
function viewImage(sub, q) {
  if (sub === 'new') return imageNew(q);
  if (sub) return imageDetail(sub);
  const t = TOOL('image');
  return `<div class="page">${pageHead(t, 'Bring To Life (Image)', 'Your generated images. Start a new one anytime.', `<button class="btn btn-p" data-go="/dashboard/image/new">${ic('plus')}New image</button>`)}
    <div class="sec-h" style="margin-top:0"><h3>Start from a template</h3></div>
    <div class="hscroll" style="margin-bottom:34px">${TEMPLATES.filter(x => x.tool === 'image').map(x => `<button class="tile ar-34" style="width:168px" data-go="/dashboard/image/new?tpl=${x.id}"><img src="${src(x.img)}" alt=""><div class="ov"></div><span class="tl">${esc(x.name)}<small>${esc(x.short)}</small></span></button>`).join('')}</div>
    <div class="lib-head"><h3 style="font-size:20px;margin-right:auto">Library <span class="mu" style="font-family:var(--ff);font-size:14px;font-weight:450">${S.images.length} images</span></h3><div class="seg" data-seg="imgf">${['All', 'With identity', 'Templates'].map((l, i) => `<button class="${i ? '' : 'on'}" data-k="${i}">${l}</button>`).join('')}</div></div>
    ${S.images.length ? `<div class="lib-grid" id="imgGrid">${S.images.map(i => imgTile(i)).join('')}</div>` : `<div class="empty"><div class="ei">${ic('image', 'lg')}</div><h4>No images yet</h4><p>Create your first image — it’ll show up here.</p><button class="btn btn-p" data-go="/dashboard/image/new">Create image</button></div>`}
  </div>`;
}
function imageNew(q) {
  if (q.tpl) { const tp = TPL(q.tpl); if (tp) { imgForm.tpl = tp.id; imgForm.prompt = tp.prompt; if (!imgForm.ref) imgForm.ref = S.refs.find(r => r.status === 'ready')?.id || null; } }
  if (q.ref) imgForm.ref = q.ref;
  if (q.prompt) imgForm.prompt = q.prompt;
  const t = TOOL('image');
  return `<div class="page wide">${pageHead(t, 'New image', 'Turn a prompt into a stunning image — optionally guided by a trained reference.', `<button class="btn btn-g" data-go="/dashboard/image">${ic('arrow-left')}Back to Library</button>`)}
    <div class="tool">
      <form class="panel" data-form="img">
        <div class="fld"><span class="lbl">Prompt <small>Be specific about light, mood and camera</small></span>
          <div class="prompt-box"><textarea name="prompt" placeholder="A cinematic travel poster of Jamaica…" maxlength="800">${esc(imgForm.prompt)}</textarea>
          <div class="pb-foot"><button type="button" class="btn btn-sm btn-g" data-act="enhance">${ic('wand-sparkles')}Enhance</button><button type="button" class="btn btn-sm btn-g" data-act="surprise">${ic('dices')}Surprise me</button><span class="mu2" data-count>${imgForm.prompt.length}/800</span></div></div></div>
        <div class="fld"><span class="lbl">Templates <small>Optional</small></span><div class="tpl-row">${TEMPLATES.filter(x => x.tool === 'image').map(x => `<button type="button" class="tpl ${imgForm.tpl === x.id ? 'on' : ''}" data-act="pick-tpl" data-id="${x.id}" title="${esc(x.short)}"><img src="${src(x.img)}" alt=""><span>${esc(x.name)}</span></button>`).join('')}</div></div>
        <div class="fld"><span class="lbl">Character <small>${imgForm.ref ? 'Character Lock on' : 'None'}</small></span>
          <div class="picks"><button type="button" class="pick ${imgForm.ref ? '' : 'on'}" data-act="pick-ref" data-id=""><span class="ph2">${ic('x')}</span>None</button>${S.refs.map(r => `<button type="button" class="pick ${imgForm.ref === r.id ? 'on' : ''}" data-act="pick-ref" data-id="${r.id}" ${r.status !== 'ready' ? 'disabled style="opacity:.45"' : ''}><span class="ph2"><img src="${src(r.img)}" alt=""></span>${esc(r.name)}</button>`).join('')}<button type="button" class="pick" data-act="new-identity"><span class="ph2" style="border-style:dashed">${ic('plus')}</span>New</button></div>
        </div>
        <div class="fld"><span class="lbl">Reference image <small>Optional · style or pose</small></span>
          ${imgForm.refImg ? `<div class="drop has"><span class="di"><img src="${src(imgForm.refImg)}" alt=""></span><span class="grow"><b>Reference added</b><small>Guides composition and style</small></span><button type="button" class="ib sm" data-act="rm-refimg" title="Remove reference image">${ic('x', 'sm')}</button></div>` : `<button type="button" class="drop" data-act="add-refimg"><span class="di">${ic('image-plus')}</span><span><b>Add a reference image</b><small>Drop a photo to guide pose, outfit or style</small></span></button>`}
        </div>
        <div class="fld"><span class="lbl">Aspect</span><div class="seg b" data-seg="ratio">${[['9:16', 'Story'], ['1:1', 'Square'], ['16:9', 'Wide']].map(([r, l]) => `<button type="button" class="${imgForm.ratio === r ? 'on' : ''}" data-k="${r}">${r}<span class="mu2" style="font-weight:500">${l}</span></button>`).join('')}</div></div>
        <details class="adv"><summary>Advanced ${ic('chevron-down', 'sm')}</summary><div class="in-adv"><div class="fld"><span class="lbl">Seed <small>Same seed + prompt = same image</small></span><div class="inp"><input class="in" name="seed" placeholder="Random seed" inputmode="numeric" value="${esc(imgForm.seed)}" style="padding-right:84px"><button type="button" class="btn btn-sm btn-g" style="position:absolute;right:5px" data-act="clear-seed">Clear</button></div></div></div></details>
        <div class="gen-foot"><button class="btn btn-p btn-lg btn-b" type="submit"><span class="row" style="gap:8px">${ic('sparkles')}Generate<span class="cost"><span class="coin"></span>${COST.image}</span></span></button><span class="hint" style="text-align:center">You have <b data-coins>${fmt(S.user.coins)}</b> Creator Coins</span></div>
      </form>
      <section class="stage" id="imgStage">${imgStage()}</section>
    </div></div>`;
}
function imgStage() {
  const r = imgForm.ratio === '1:1' ? 'r11' : imgForm.ratio === '16:9' ? 'r169' : 'r916';
  const it = imgState.item;
  return `<div class="stage-top"><span class="badge">${ic('ratio', 'sm')}${imgForm.ratio}</span>${imgForm.ref ? `<span class="badge ac">${ic('lock', 'sm')}${esc(refById(imgForm.ref)?.name || '')}</span>` : ''}${imgForm.tpl ? `<span class="badge">${esc(TPL(imgForm.tpl).name)}</span>` : ''}<span class="grow"></span><span class="mu2" style="font-size:12px">Generation Output</span></div>
    <div class="stage-body">
      ${imgState.phase === 'idle' ? `<div class="idle"><div class="orb">${ic('image')}</div><h3>Your image appears here</h3><p>Write a prompt or pick a template, choose a character and hit Generate.</p></div>` :
      `<div class="canvas ${r}">${it ? `<img class="reveal" src="${src(it.src)}" alt="">` : ''}${imgState.phase === 'gen' ? `<div class="gen"><span class="pct num" data-pct>0%</span><span class="mu" data-step>Composing your scene…</span></div>` : ''}</div>`}
    </div>
    ${imgState.phase === 'done' && it ? `<div class="out-bar"><button class="btn btn-p btn-sm" data-act="animate" data-id="${it.id}">${ic('clapperboard')}Animate</button><button class="btn btn-sm" data-act="variation">${ic('shuffle')}Variation</button><button class="btn btn-sm" data-go="/dashboard/image/${it.id}">${ic('maximize-2')}Details</button><span class="grow"></span><button class="ib" data-act="copy-prompt" data-id="${it.id}" title="Copy prompt">${ic('copy')}</button><button class="ib" data-act="download" title="Download">${ic('download')}</button></div>` : ''}`;
}
function mountImageNew() {
  const f = $('[data-form=img]'); if (!f) return;
  document.body.classList.add('has-genfoot');
  const ta = f.prompt;
  ta.addEventListener('input', () => { imgForm.prompt = ta.value; f.querySelector('[data-count]').textContent = `${ta.value.length}/800`; });
  f.seed.addEventListener('input', () => imgForm.seed = f.seed.value.replace(/\D/g, ''));
  f.querySelector('[data-seg=ratio]').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; imgForm.ratio = b.dataset.k; $$('[data-seg=ratio] button').forEach(x => x.classList.toggle('on', x === b)); if (imgState.phase !== 'gen') { if (imgState.phase === 'done') imgState.phase = 'idle'; imgState.item = null; $('#imgStage').innerHTML = imgStage(); } });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (!imgForm.prompt.trim()) { ta.focus(); ta.closest('.prompt-box').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 }); return toast('Add a prompt first', 'err'); }
    if (imgState.phase === 'gen' || !spend(COST.image)) return;
    await generateImage();
  });
}
async function generateImage() {
  const btn = $('[data-form=img] [type=submit]'); btn && btn.classList.add('busy');
  imgState = { phase: 'gen', item: null }; $('#imgStage').innerHTML = imgStage();
  if (isMobile()) $('#imgStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const pool = imgForm.tpl ? [TPL(imgForm.tpl).img] : imgForm.ratio === '16:9' ? ['astro', 'car', 'forest', 'city'] : imgForm.ratio === '1:1' ? ['perfume', 'robot'] : ['hero1', 'hero2', 'nova', 'chrome', 'dancer', 'singer', 'jelly'];
  await simulate(2800, p => { const el = $('[data-pct]'); if (!el) return; el.textContent = Math.round(p * 100) + '%'; $('[data-step]').textContent = p < .35 ? 'Composing your scene…' : p < .7 ? (imgForm.ref ? 'Locking in your character…' : 'Painting the details…') : 'Finishing touches…'; });
  const it = { id: uid(), src: pool[Math.floor(Math.random() * pool.length)], prompt: imgForm.prompt, ratio: imgForm.ratio, created: Date.now(), tpl: imgForm.tpl, ref: imgForm.ref, seed: imgForm.seed || Math.floor(Math.random() * 99999) };
  S.images.unshift(it); save();
  imgState = { phase: 'done', item: it };
  const st = $('#imgStage'); if (st) st.innerHTML = imgStage();
  btn && btn.classList.remove('busy');
  toast('Image ready — saved to your library', 'ok', { label: 'Animate', fn: () => animateFrom(it.id) });
}
function imageDetail(id) {
  const i = S.images.find(x => x.id === id); if (!i) return notFoundIn('image');
  const r = i.ref && refById(i.ref);
  return `<div class="page">${`<div class="ph"><div><button class="btn btn-g btn-sm" data-go="/dashboard/image" style="margin-left:-10px;margin-bottom:10px">${ic('arrow-left')}Back to library</button><h1>Generation Output</h1></div><div class="row acts2"><button class="btn" data-act="download">${ic('download')}Download</button><button class="btn btn-p" data-act="animate" data-id="${i.id}">${ic('clapperboard')}Animate</button></div></div>`}
    <div class="detail">
      <div class="stage" style="min-height:0"><div class="stage-body"><div class="canvas ${i.ratio === '1:1' ? 'r11' : i.ratio === '16:9' ? 'r169' : 'r916'}"><img src="${src(i.src)}" alt=""></div></div></div>
      <div class="col" style="gap:16px">
        <div class="card pad col" style="gap:12px"><div class="row between"><b>Prompt</b><button class="btn btn-sm btn-g" data-act="copy-prompt" data-id="${i.id}">${ic('copy')}Copy</button></div><div class="pcopy">${esc(i.prompt)}</div></div>
        <div class="card pad"><dl class="kv" style="margin:0"><dt>Created</dt><dd>${ago(i.created)}</dd><dt>Aspect</dt><dd>${i.ratio}</dd><dt>Character</dt><dd>${r ? esc(r.name) : 'None'}</dd><dt>Template</dt><dd>${i.tpl ? esc(TPL(i.tpl).name) : '—'}</dd><dt>Seed</dt><dd class="mono">${i.seed || '—'}</dd><dt>Cost</dt><dd><span class="row" style="justify-content:flex-end;gap:6px"><span class="coin"></span>${COST.image}</span></dd></dl></div>
        <div class="tip">${ic('lightbulb')}<div><b>Creator Tip</b>Animate this image with <b>Hero Orbit</b> for an instant scroll-stopper.</div></div>
        <div class="row wrap"><button class="btn" data-act="remix" data-id="${i.id}">${ic('shuffle')}Remix prompt</button><button class="btn" data-act="to-studio-img" data-id="${i.id}">${ic('film')}Open in Studio</button><button class="btn btn-g" style="color:var(--er)" data-act="del-img" data-id="${i.id}">${ic('trash-2')}Delete</button></div>
      </div>
    </div></div>`;
}
const notFoundIn = w => `<div class="page"><div class="empty"><div class="ei">${ic('circle-alert', 'lg')}</div><h4>We couldn’t find that ${w}</h4><p>It may have been deleted.</p><button class="btn" data-go="/dashboard/${w}">Back to library</button></div></div>`;
function animateFrom(id) { const i = S.images.find(x => x.id === id); if (!i) return; vidForm.mode = 'cinematic'; vidForm.start = i.src; vidForm.from = i.id; vidState = { phase: 'idle', item: null }; go('/dashboard/video/new'); }

/* ================= Video ================= */
let vidForm = { mode: 'cinematic', start: null, end: null, prompt: '', tpl: null, dur: 5, ratio: '9:16', audio: true, quality: 'pro', multi: '', face: null, voice: null, script: '', behave: '' }, vidState = { phase: 'idle', item: null };
function viewVideo(sub, q) {
  if (sub === 'new') return videoNew(q);
  if (sub) return videoDetail(sub);
  const t = TOOL('video');
  return `<div class="page">${pageHead(t, 'Bring To Life (Video)', 'Your generated videos. Start a new one anytime.', `<button class="btn" data-go="/dashboard/video/new?mode=talking">${ic('mic-vocal')}Talking Avatar</button><button class="btn btn-p" data-go="/dashboard/video/new">${ic('plus')}New video</button>`)}
    <div class="sec-h" style="margin-top:0"><h3>Camera moves</h3><span class="mu" style="font-size:13px">Hover to preview</span></div>
    <div class="hscroll" style="margin-bottom:34px">${TEMPLATES.filter(x => x.tool === 'video').map(x => `<button class="tile ar-916" style="width:150px" data-go="/dashboard/video/new?tpl=${x.id}" data-hover-vid="${x.vid}"><img src="${src(x.img)}" alt=""><div class="ov"></div><span class="tl">${esc(x.name)}<small>${esc(x.short)}</small></span></button>`).join('')}</div>
    <div class="lib-head"><h3 style="font-size:20px;margin-right:auto">Library <span class="mu" style="font-family:var(--ff);font-size:14px;font-weight:450">${S.videos.length} videos</span></h3></div>
    ${S.videos.length ? `<div class="grid g5">${S.videos.map(v => vidTile(v)).join('')}
      ${S.extraHistory.filter(h => h.service === 'video' && h.status === 'failed').map(h => `<div class="tile ar-916" style="cursor:default"><img src="${src(h.poster)}" alt="" style="filter:grayscale(1) brightness(.35)"><div style="position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;text-align:center"><span class="badge er">${ic('circle-alert', 'sm')}Not generated</span><small class="mu">Coins were refunded</small><button class="btn btn-sm" data-go="/dashboard/video/new?retry=1">${ic('refresh-cw')}Try again</button></div></div>`).join('')}</div>`
      : `<div class="empty"><div class="ei">${ic('clapperboard', 'lg')}</div><h4>No videos yet</h4><p>Animate a reference image — your videos will show up here.</p><button class="btn btn-p" data-go="/dashboard/video/new">Create video</button></div>`}
  </div>`;
}
function videoNew(q) {
  if (q.mode === 'talking') vidForm.mode = 'talking';
  if (q.tpl) { const tp = TPL(q.tpl); if (tp) { vidForm.mode = 'cinematic'; vidForm.tpl = tp.id; vidForm.prompt = tp.prompt; if (tp.id === 'ugc') vidForm.mode = 'talking'; } }
  if (q.from) { const i = S.images.find(x => x.id === q.from); if (i) { vidForm.start = i.src; vidForm.mode = 'cinematic'; } }
  if (q.retry) { vidForm.mode = 'cinematic'; vidForm.start = 'perfume'; vidForm.prompt = 'Slow dolly-in on a ceramic coffee cup, steam rising, morning light'; }
  const t = TOOL('video');
  return `<div class="page wide">${pageHead(t, 'New video', vidForm.mode === 'talking' ? 'Pick a face and voice, then type a script.' : 'Animate a photo with camera motion.', `<button class="btn btn-g" data-go="/dashboard/video">${ic('arrow-left')}Back to Library</button>`)}
    <div class="tool">
      <form class="panel" data-form="vid">
        <div class="seg b" data-seg="vmode"><button type="button" class="${vidForm.mode === 'cinematic' ? 'on' : ''}" data-k="cinematic">${ic('clapperboard', 'sm')}Cinematic Animation</button><button type="button" class="${vidForm.mode === 'talking' ? 'on' : ''}" data-k="talking">${ic('mic-vocal', 'sm')}Talking Avatar</button></div>
        <div id="vfields" class="col" style="gap:20px">${vidForm.mode === 'talking' ? talkingFields() : cinematicFields()}</div>
        <div class="gen-foot"><button class="btn btn-p btn-lg btn-b" type="submit"><span class="row" style="gap:8px">${ic('sparkles')}Generate video<span class="cost" data-vcost><span class="coin"></span>${vidCost()}</span></span></button><span class="hint" style="text-align:center">You have <b data-coins>${fmt(S.user.coins)}</b> Creator Coins</span></div>
      </form>
      <section class="stage" id="vidStage">${vidStageHtml()}</section>
    </div></div>`;
}
const vidCost = () => vidForm.mode === 'talking' ? COST.talking : vidForm.dur > 5 ? COST.video10 : COST.video5;
function frameBox(k, label) {
  const v = vidForm[k];
  return `<div class="frame ${v ? 'has' : ''}" data-act="frame" data-k="${k}" tabindex="0" role="button" aria-label="${label}">${v ? `<img src="${src(v)}" alt=""><span class="badge lab" style="background:rgba(0,0,0,.6);color:#fff">${label}</span><button type="button" class="ib sm x" data-act="frame-x" data-k="${k}" title="Remove">${ic('x', 'sm')}</button>` : `${ic(k === 'start' ? 'image-plus' : 'plus', 'lg')}<span>${label}</span><small class="mu2">${k === 'start' ? 'Required' : 'Optional'}</small>`}</div>`;
}
function cinematicFields() {
  return `<div class="fld"><span class="lbl">Frames <small>Start Frame → Last Frame</small></span>
      <div class="frames">${frameBox('start', 'Start Frame')}<span class="mu2">${ic('arrow-right')}</span>${frameBox('end', 'End Frame')}</div>
      <span class="hint">${vidForm.start ? 'Your image is ready to animate. Add an end frame for transitions, reveals and transformations.' : 'Upload a photo or pick one from your library.'}</span></div>
    <div class="fld"><span class="lbl">Camera move <small>Optional</small></span><div class="tpl-row">${TEMPLATES.filter(x => x.tool === 'video').map(x => `<button type="button" class="tpl ${vidForm.tpl === x.id ? 'on' : ''}" data-act="pick-vtpl" data-id="${x.id}"><img src="${src(x.img)}" alt=""><span>${esc(x.name)}</span></button>`).join('')}</div></div>
    <div class="fld"><span class="lbl">Motion prompt</span><div class="prompt-box"><textarea name="prompt" placeholder="Describe the motion, e.g. slow push-in as she turns to camera, hair moving in the wind" style="min-height:96px">${esc(vidForm.prompt)}</textarea></div></div>
    <div class="grid g2" style="gap:12px"><div class="fld"><span class="lbl">Set Duration</span><div class="seg b" data-seg="dur">${[5, 10].map(d => `<button type="button" class="${vidForm.dur === d ? 'on' : ''}" data-k="${d}">${d}s</button>`).join('')}</div></div>
      <div class="fld"><span class="lbl">Aspect Ratio</span><div class="seg b" data-seg="vratio">${['9:16', '1:1', '16:9'].map(r => `<button type="button" class="${vidForm.ratio === r ? 'on' : ''}" data-k="${r}">${r}</button>`).join('')}</div></div></div>
    <div class="optrow"><div><b>Generate Audio</b><small>Have the model generate its own native audio for the clip.</small></div><button type="button" class="sw ${vidForm.audio ? 'on' : ''}" data-act="toggle" data-k="audio" role="switch" aria-checked="${vidForm.audio}" aria-label="Generate Audio"></button></div>
    <details class="adv"><summary>Advanced Options ${ic('chevron-down', 'sm')}</summary><div class="in-adv">
      <div class="fld"><span class="lbl">Mode</span><div class="seg b" data-seg="quality"><button type="button" class="${vidForm.quality === 'pro' ? 'on' : ''}" data-k="pro">${ic('gem', 'sm')}Higher Quality</button><button type="button" class="${vidForm.quality === 'standard' ? 'on' : ''}" data-k="standard">${ic('zap', 'sm')}Faster</button></div></div>
      <div class="fld"><span class="lbl">Multi Prompt <small>Second beat of the shot</small></span><input class="in" name="multi" placeholder="Optional second prompt" value="${esc(vidForm.multi)}"></div>
    </div></details>`;
}
function talkingFields() {
  const face = vidForm.face, v = vidForm.voice && voiceById(vidForm.voice);
  const okFace = !!face, okVoice = !!v, okScript = vidForm.script.trim().length > 3;
  return `<div class="fld"><span class="num-step"><i>1</i>Choose a face</span>
      <div class="picks">${S.refs.filter(r => r.status === 'ready').map(r => `<button type="button" class="pick ${face === r.img ? 'on' : ''}" data-act="pick-face" data-k="${r.img}"><span class="ph2"><img src="${src(r.img)}" alt=""></span>${esc(r.name)}</button>`).join('')}${['singer', 'hero2'].map(k => `<button type="button" class="pick ${face === k ? 'on' : ''}" data-act="pick-face" data-k="${k}"><span class="ph2"><img src="${src(k)}" alt=""></span>${k === 'singer' ? 'Lena' : 'Aiko'}</button>`).join('')}<button type="button" class="pick" data-act="upload-face"><span class="ph2" style="border-style:dashed">${ic('upload')}</span>Upload</button></div>
      <span class="hint">Upload a clear, front-facing photo to get started.</span></div>
    <div class="fld"><span class="num-step"><i>2</i>Choose a voice</span>
      <button type="button" class="voice-pick" data-act="voice-picker">${v ? vAvatar(v) : `<span class="vavatar" style="background:var(--s3);color:var(--mu)">${ic('mic')}</span>`}<span class="grow"><b style="display:block;font-size:14px">${v ? esc(v.name) : 'No voice selected'}</b><small class="mu">${v ? (v.tone || 'Your cloned voice') : 'Pick a built-in voice or clone your own'}</small></span><span class="btn btn-sm">Change</span></button></div>
    <div class="fld"><span class="num-step"><i>3</i>What should they say?</span><div class="prompt-box"><textarea name="script" placeholder="Type a short line for your character to speak…" maxlength="600" style="min-height:96px">${esc(vidForm.script)}</textarea><div class="pb-foot"><button type="button" class="btn btn-sm btn-g" data-act="write-script">${ic('wand-sparkles')}Write it for me</button><span class="mu2" data-scount>${vidForm.script.length}/600</span></div></div></div>
    <div class="fld"><span class="num-step"><i>4</i>How should they behave & look? <small class="mu2" style="font-weight:450">(Optional)</small></span><textarea class="ta" name="behave" style="min-height:84px" placeholder="Describe expressions, camera angles, or backgrounds (e.g. 'A professional speaker smiling, office background'). Leave empty for natural behavior.">${esc(vidForm.behave)}</textarea></div>
    <div class="checklist" data-check><span class="mu" style="font-size:12.5px;font-weight:600;margin-bottom:2px">Complete these steps to generate:</span>${[[okFace, 'A face'], [okVoice, 'A voice'], [okScript, 'A script']].map(([o, l]) => `<div class="${o ? 'ok' : ''}"><span class="cd">${o ? ic('check') : ''}</span>${l}</div>`).join('')}</div>
    <p class="hint">💡 Talking Avatar needs a face + a voice + a script. Cinematic Animation (no audio) only needs a photo.</p>`;
}
function vidStageHtml() {
  const it = vidState.item, r = vidForm.ratio === '1:1' && vidForm.mode !== 'talking' ? 'r11' : vidForm.ratio === '16:9' && vidForm.mode !== 'talking' ? 'r169' : 'r916';
  const steps = vidForm.mode === 'talking' ? ['Queue submission', 'Synthesize speech audio', 'Animate facial features', 'Render video frames'] : ['Queue submission', 'Initialize model parameters', 'Render video frames'];
  const preview = vidForm.mode === 'talking' ? vidForm.face : vidForm.start;
  return `<div class="stage-top"><span class="badge">${ic(vidForm.mode === 'talking' ? 'mic-vocal' : 'clapperboard', 'sm')}${vidForm.mode === 'talking' ? 'Talking Avatar' : 'Cinematic Animation'}</span>${vidForm.mode === 'cinematic' ? `<span class="badge">${vidForm.dur}s · ${vidForm.ratio}</span>` : ''}<span class="grow"></span><span class="mu2" style="font-size:12px">Generation Output</span></div>
    <div class="stage-body">
      ${vidState.phase === 'idle' ? (preview ? `<div class="col" style="align-items:center;gap:16px"><div class="canvas ${r}" style="height:min(440px,56vh)"><img src="${src(preview)}" alt="" style="filter:saturate(.9)"><div style="position:absolute;inset:auto 0 0 0;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.8));z-index:2;font-size:13px;font-weight:600">${vidForm.mode === 'talking' ? 'Face selected' : 'Your image is ready to animate'}</div></div></div>` : `<div class="idle"><div class="orb">${ic(vidForm.mode === 'talking' ? 'mic-vocal' : 'clapperboard')}</div><h3>${vidForm.mode === 'talking' ? 'Make a face talk' : 'Bring a photo to life'}</h3><p>${vidForm.mode === 'talking' ? 'Choose a face, a voice and a line to say.' : 'Add a start frame, pick a camera move and hit Generate.'}</p></div>`) :
      vidState.phase === 'gen' ? `<div class="col" style="align-items:center;gap:22px"><div class="canvas ${r}" style="height:min(400px,50vh)">${preview ? `<img src="${src(preview)}" alt="" style="filter:blur(6px) brightness(.6)">` : ''}<div class="gen" style="background:radial-gradient(circle,rgba(151,88,255,.25),transparent 60%)"><span class="pct num" data-pct>0%</span></div></div><div class="plist" data-plist>${steps.map((s, i) => `<div class="pi" data-pi="${i}"><span class="pd"></span>${s}</div>`).join('')}</div></div>` :
        it ? `<div class="canvas ${r}"><video class="reveal" src="${src(it.vid)}" poster="${src(it.poster)}" autoplay muted loop playsinline controls></video></div>` : ''}
    </div>
    ${vidState.phase === 'done' && it ? `<div class="out-bar"><button class="btn btn-p btn-sm" data-act="to-studio" data-id="${it.id}">${ic('film')}Open in Studio</button><button class="btn btn-sm" data-act="publish-vid" data-id="${it.id}">${ic('share-2')}Publish</button><button class="btn btn-sm" data-go="/dashboard/video/${it.id}">${ic('maximize-2')}Details</button><span class="grow"></span><button class="ib" data-act="download" title="Download">${ic('download')}</button></div>` : ''}`;
}
function refreshVid(full) { if (full) { $('#vfields').innerHTML = vidForm.mode === 'talking' ? talkingFields() : cinematicFields(); bindVidFields(); } const c = $('[data-vcost]'); if (c) c.innerHTML = `<span class="coin"></span>${vidCost()}`; if (vidState.phase !== 'gen') { if (vidState.phase === 'done' && full) { vidState = { phase: 'idle', item: null }; } $('#vidStage').innerHTML = vidStageHtml(); } }
function updateChecklist() { const ck = $('[data-check]'); if (!ck) return; const tmp = document.createElement('div'); tmp.innerHTML = talkingFields(); ck.innerHTML = tmp.querySelector('[data-check]').innerHTML; }
function bindVidFields() {
  const f = $('[data-form=vid]'); if (!f) return;
  f.prompt && f.prompt.addEventListener('input', () => vidForm.prompt = f.prompt.value);
  f.multi && f.multi.addEventListener('input', () => vidForm.multi = f.multi.value);
  f.behave && f.behave.addEventListener('input', () => vidForm.behave = f.behave.value);
  f.script && f.script.addEventListener('input', () => { vidForm.script = f.script.value; f.querySelector('[data-scount]').textContent = `${f.script.value.length}/600`; updateChecklist(); });
}
function mountVideoNew() {
  const f = $('[data-form=vid]'); if (!f) return;
  document.body.classList.add('has-genfoot');
  bindVidFields();
  f.addEventListener('click', e => {
    const s = e.target.closest('[data-seg] [data-k]'); if (!s) return;
    const seg = s.parentElement.dataset.seg, k = s.dataset.k;
    $$('button', s.parentElement).forEach(x => x.classList.toggle('on', x === s));
    if (seg === 'vmode') { vidForm.mode = k; refreshVid(true); $('.ph p').textContent = k === 'talking' ? 'Pick a face and voice, then type a script.' : 'Animate a photo with camera motion.'; }
    if (seg === 'dur') { vidForm.dur = +k; refreshVid(); }
    if (seg === 'vratio') { vidForm.ratio = k; refreshVid(); }
    if (seg === 'quality') vidForm.quality = k;
  });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (vidState.phase === 'gen') return;
    if (vidForm.mode === 'cinematic' && !vidForm.start) { toast('Add a start frame to animate', 'err'); return f.querySelector('[data-k=start]').focus(); }
    if (vidForm.mode === 'talking' && !(vidForm.face && vidForm.voice && vidForm.script.trim().length > 3)) { toast('Talking Avatar needs a face + a voice + a script', 'err'); return; }
    if (!spend(vidCost())) return;
    const btn = f.querySelector('[type=submit]'); btn.classList.add('busy');
    vidState = { phase: 'gen', item: null }; $('#vidStage').innerHTML = vidStageHtml();
    if (isMobile()) $('#vidStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const n = $$('[data-pi]').length;
    await simulate(vidForm.mode === 'talking' ? 5200 : 4200, p => {
      const el = $('[data-pct]'); if (!el) return; el.textContent = Math.round(p * 100) + '%';
      const cur = Math.min(n - 1, Math.floor(p * n));
      $$('[data-pi]').forEach((x, i) => { x.className = 'pi ' + (i < cur || p >= 1 ? 'ok' : i === cur ? 'run' : ''); x.querySelector('.pd').innerHTML = (i < cur || p >= 1) ? ic('check') : ''; });
    });
    const tp = vidForm.tpl && TPL(vidForm.tpl);
    const base = vidForm.mode === 'talking' ? TPL('ugc') : tp || TEMPLATES.filter(x => x.tool === 'video' && x.id !== 'ugc')[Math.floor(Math.random() * 4)];
    const it = { id: uid(), poster: base.img, vid: base.vid, prompt: vidForm.mode === 'talking' ? `“${vidForm.script}”` : (vidForm.prompt || base.prompt), mode: vidForm.mode, dur: vidForm.mode === 'talking' ? 12 : vidForm.dur, ratio: vidForm.mode === 'talking' ? '9:16' : vidForm.ratio, created: Date.now(), voice: vidForm.voice, tpl: base.id };
    S.videos.unshift(it); save();
    vidState = { phase: 'done', item: it }; const st = $('#vidStage'); if (st) st.innerHTML = vidStageHtml();
    btn.classList.remove('busy');
    toast('Video ready — saved to your library', 'ok', { label: 'Open in Studio', fn: () => openInStudio(it) });
  });
}
function videoDetail(id) {
  const v = S.videos.find(x => x.id === id); if (!v) return notFoundIn('video');
  const voice = v.voice && voiceById(v.voice);
  return `<div class="page"><div class="ph"><div><button class="btn btn-g btn-sm" data-go="/dashboard/video" style="margin-left:-10px;margin-bottom:10px">${ic('arrow-left')}Back to library</button><h1>Generation Output</h1></div><div class="row acts2"><button class="btn" data-act="publish-vid" data-id="${v.id}">${ic('share-2')}Publish</button><button class="btn btn-p" data-act="to-studio" data-id="${v.id}">${ic('film')}Open in Studio</button></div></div>
    <div class="detail">
      <div class="stage" style="min-height:0"><div class="stage-body"><div class="canvas ${v.ratio === '16:9' ? 'r169' : v.ratio === '1:1' ? 'r11' : 'r916'}"><video src="${src(v.vid)}" poster="${src(v.poster)}" autoplay muted loop playsinline controls></video></div></div></div>
      <div class="col" style="gap:16px">
        <div class="card pad col" style="gap:12px"><div class="row between"><b>${v.mode === 'talking' ? 'Script' : 'Prompt'}</b><button class="btn btn-sm btn-g" data-act="copy-text" data-t="${esc(v.prompt)}">${ic('copy')}Copy</button></div><div class="pcopy">${esc(v.prompt)}</div></div>
        <div class="card pad"><dl class="kv" style="margin:0"><dt>Created</dt><dd>${ago(v.created)}</dd><dt>Type</dt><dd>${v.mode === 'talking' ? 'Talking Avatar' : 'Cinematic Animation'}</dd><dt>Model</dt><dd>${v.mode === 'talking' ? 'Vidora Lipsync 2' : 'Vidora Motion Pro'}</dd><dt>Duration</dt><dd>${v.dur}s · ${v.ratio}</dd>${voice ? `<dt>Voice</dt><dd>${esc(voice.name)}</dd>` : ''}<dt>Cost</dt><dd><span class="row" style="justify-content:flex-end;gap:6px"><span class="coin"></span>${v.mode === 'talking' ? COST.talking : v.dur > 5 ? COST.video10 : COST.video5}</span></dd></dl></div>
        <div class="row wrap"><button class="btn" data-act="download">${ic('download')}Download MP4</button><button class="btn btn-g" style="color:var(--er)" data-act="del-vid" data-id="${v.id}">${ic('trash-2')}Delete</button></div>
      </div>
    </div></div>`;
}
function openVoicePicker(onPick, current) {
  let tab = 'built';
  const m = openModal(`${mHead('Choose a voice', 'Preview any voice before you use it.')}<div class="mb"><div class="seg b" data-tabs><button class="on" data-k="built">Built-in voices</button><button data-k="mine">Your cloned voices</button></div><div class="vlist" data-list></div></div>
    <div class="mf"><button class="btn" data-clone>${ic('mic')}Clone New Voice</button><button class="btn btn-p" data-close>Done</button></div>`);
  const draw = () => {
    const l = tab === 'built' ? BUILTIN_VOICES : S.voices;
    m.el.querySelector('[data-list]').innerHTML = l.length ? l.map((v, i) => `<div class="vopt ${current === v.id ? 'on' : ''}" data-v="${v.id}" role="button" tabindex="0">${vAvatar(v)}<span class="grow"><b>${esc(v.name)}</b><small>${v.tone || 'Cloned · ' + v.dur}</small></span><button class="ib sm bd" data-prev aria-label="Preview">${ic('play', 'sm')}</button></div>`).join('') : `<div class="empty" style="padding:30px">No cloned voices yet.</div>`;
  };
  m.el.querySelector('[data-tabs]').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; tab = b.dataset.k; $$('[data-tabs] button', m.el).forEach(x => x.classList.toggle('on', x === b)); draw(); };
  m.el.querySelector('[data-list]').onclick = e => { if (e.target.closest('[data-prev]')) { toast('Playing preview…', 'info'); return; } const o = e.target.closest('[data-v]'); if (!o) return; current = o.dataset.v; onPick(current); draw(); };
  m.el.querySelector('[data-clone]').onclick = () => { m.close(); openClone(id => onPick(id)); };
  draw();
}

/* ================= Voice ================= */
let voiceForm = { kind: 'voice', text: '', voice: 'cv1', len: 'auto', music: '' }, voiceOut = null;
const SAMPLES = [
  { t: 'Product hook', s: 'Stop scrolling. This is the serum that replaced my entire night routine — and here’s why.' },
  { t: 'Calm narration', s: 'Every great story starts with a single frame. Ours started with yours.' },
  { t: 'Trailer read', s: 'This summer, one creator will change everything. Coming soon — only on Vidora.' }
];
function viewVoice() {
  const t = TOOL('voice'), v = voiceById(voiceForm.voice);
  return `<div class="page wide">${pageHead(t, 'Give It A Voice', 'Turn text into speech, clone your voice, or generate background music and sound effects.', `<button class="btn btn-p" data-act="clone">${ic('mic')}Clone your voice</button>`)}
    <div class="tool">
      <form class="panel" data-form="voice">
        <div class="seg b" data-seg="vkind"><button type="button" class="${voiceForm.kind === 'voice' ? 'on' : ''}" data-k="voice">${ic('audio-lines', 'sm')}Voice</button><button type="button" class="${voiceForm.kind === 'music' ? 'on' : ''}" data-k="music">${ic('music', 'sm')}Music</button></div>
        ${voiceForm.kind === 'voice' ? `
          <div class="fld"><span class="lbl">Voice</span><button type="button" class="voice-pick" data-act="voice-picker-tts">${vAvatar(v)}<span class="grow"><b style="display:block;font-size:14px">${esc(v.name)}</b><small class="mu">${v.tone || 'Your cloned voice'}</small></span><span class="btn btn-sm">Change</span></button></div>
          <div class="fld"><span class="lbl">Script <small data-vcount>${voiceForm.text.length}/1000</small></span><div class="prompt-box"><textarea name="text" placeholder="Type what you want to hear…" maxlength="1000" style="min-height:170px">${esc(voiceForm.text)}</textarea></div></div>
          <div class="fld"><span class="lbl">Try one of these</span><div class="chips">${SAMPLES.map((s, i) => `<button type="button" class="chip" data-act="sample" data-i="${i}">${s.t}</button>`).join('')}</div></div>`
      : `<div class="fld"><span class="lbl">Describe the music or sound</span><div class="prompt-box"><textarea name="music" placeholder="Warm lo-fi beat with soft Rhodes keys, vinyl crackle, 82 BPM" style="min-height:140px">${esc(voiceForm.music)}</textarea></div></div>
          <div class="fld"><span class="lbl">Length</span><div class="seg b" data-seg="len">${[['auto', 'Auto'], ['15', '15s'], ['30', '30s'], ['60', '60s']].map(([k, l]) => `<button type="button" class="${voiceForm.len === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div></div>
          <div class="fld"><span class="lbl">Ideas</span><div class="chips">${['Cinematic trailer swell', 'Upbeat TikTok pop', 'Whoosh transition SFX', 'Calm piano bed'].map(s => `<button type="button" class="chip" data-act="music-idea" data-s="${s}">${s}</button>`).join('')}</div></div>`}
        <div class="gen-foot"><button class="btn btn-p btn-lg btn-b" type="submit"><span class="row" style="gap:8px">${ic('sparkles')}Generate<span class="cost"><span class="coin"></span>${voiceForm.kind === 'music' ? COST.music : COST.voice}</span></span></button></div>
      </form>
      <div class="col" style="gap:28px">
        <section id="voiceOut">${voiceOutHtml()}</section>
        <section><div class="sec-h"><h3>My Cloned Voices</h3><button class="lnk" data-act="clone">${ic('plus', 'sm')}Clone New Voice</button></div>
          ${S.voices.length ? `<div class="grid g2">${S.voices.map(v => `<div class="vrow" data-vrow>${vAvatar(v, 44)}<div class="grow"><b>${esc(v.name)}</b><small>Cloned · ${v.dur} sample</small></div><button class="pb" data-act="play-row" aria-label="Play">${ic('play', 'sm')}</button><button class="ib sm" data-act="use-voice" data-id="${v.id}" title="Use">${ic('check', 'sm')}</button><button class="ib sm" data-act="del-voice" data-id="${v.id}" title="Delete voice">${ic('trash-2', 'sm')}</button></div>`).join('')}</div>`
      : `<div class="empty"><div class="ei">${ic('mic', 'lg')}</div><h4>No cloned voices yet.</h4><p>Record 30 seconds and every generation sounds unmistakably you.</p><button class="btn btn-p" data-act="clone">Clone your voice</button></div>`}
        </section>
        <section><div class="sec-h"><h3>Built-in voices</h3></div><div class="vgrid">${BUILTIN_VOICES.map((v, i) => `<button class="vopt ${voiceForm.voice === v.id ? 'on' : ''}" style="background:var(--s1);border-color:${voiceForm.voice === v.id ? '' : 'var(--ln)'}" data-act="use-voice" data-id="${v.id}">${vAvatar(v, 38)}<span class="grow"><b>${v.name}</b><small>${v.tone}</small></span></button>`).join('')}</div></section>
        <section><div class="sec-h"><h3>Recent Audio Clips</h3><a href="#/dashboard/history">All history ${ic('arrow-right', 'sm')}</a></div>
          <div class="col" style="gap:8px">${S.audio.slice(0, 6).map((a, i) => `<div class="vrow" data-vrow><button class="pb" data-act="play-row" aria-label="Play">${ic('play', 'sm')}</button><div style="min-width:0;flex:0 1 200px"><b class="trunc">${esc(a.title)}</b><small>${a.kind === 'music' ? 'Music' : esc(voiceById(a.voice)?.name || 'Voice')} · ${fmtDur(a.dur)} · ${ago(a.created)}</small></div>${wave(56, i + 11)}<button class="ib sm" data-act="download" title="Download MP3">${ic('download', 'sm')}</button><button class="ib sm" data-act="audio-details" data-id="${a.id}" title="Details">${ic('info', 'sm')}</button></div>`).join('')}</div>
        </section>
      </div>
    </div></div>`;
}
function voiceOutHtml() {
  if (!voiceOut) return `<div class="player" style="background:linear-gradient(120deg,rgba(151,88,255,.12),rgba(62,224,255,.05)),var(--s1)"><span class="bigp" style="background:var(--s3);color:var(--mu)">${ic('audio-lines')}</span><div class="grow"><b>Audio Output</b><div class="mu" style="font-size:13px">Your generated audio will appear here — ready to download or add to a video.</div></div></div>`;
  if (voiceOut === 'gen') return `<div class="player"><span class="bigp" style="background:var(--s3)"><span style="width:22px;height:22px;border-radius:50%;border:2.5px solid var(--s4);border-top-color:var(--ac2);animation:spin .8s linear infinite"></span></span><div class="grow"><b>Generating…</b><div class="bar" style="margin-top:10px"><i data-vbar style="width:0"></i></div></div></div>`;
  const a = voiceOut;
  return `<div class="player" data-vrow style="animation:rise .45s var(--e) both"><button class="bigp" data-act="play-row" aria-label="Play">${ic('play')}</button><div class="grow col" style="gap:8px;min-width:0"><div class="row between"><b class="trunc">${esc(a.title)}</b><span class="badge ok">${ic('check', 'sm')}Generated</span></div>${wave(90, 5)}<div class="row between mu" style="font-size:12px"><span>${a.kind === 'music' ? 'Music' : esc(voiceById(a.voice).name)} · ${fmtDur(a.dur)}</span><span class="row" style="gap:4px"><button class="btn btn-sm btn-g" data-act="download">${ic('download')}MP3</button><button class="btn btn-sm" data-act="audio-to-studio">${ic('film')}Add to video</button></span></div></div></div>`;
}
function mountVoice() {
  const f = $('[data-form=voice]'); if (!f) return;
  document.body.classList.add('has-genfoot');
  f.text && f.text.addEventListener('input', () => { voiceForm.text = f.text.value; f.querySelector('[data-vcount]').textContent = `${f.text.value.length}/1000`; });
  f.music && f.music.addEventListener('input', () => voiceForm.music = f.music.value);
  f.addEventListener('click', e => { const s = e.target.closest('[data-seg] [data-k]'); if (!s) return; const seg = s.parentElement.dataset.seg; if (seg === 'vkind') { voiceForm.kind = s.dataset.k; render(); } if (seg === 'len') { voiceForm.len = s.dataset.k; $$('button', s.parentElement).forEach(x => x.classList.toggle('on', x === s)); } });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const txt = voiceForm.kind === 'voice' ? voiceForm.text.trim() : voiceForm.music.trim();
    if (!txt) { toast(voiceForm.kind === 'voice' ? 'Type a script first' : 'Describe the music first', 'err'); return; }
    if (!spend(voiceForm.kind === 'music' ? COST.music : COST.voice)) return;
    const btn = f.querySelector('[type=submit]'); btn.classList.add('busy');
    voiceOut = 'gen'; $('#voiceOut').innerHTML = voiceOutHtml();
    if (isMobile()) $('#voiceOut').scrollIntoView({ behavior: 'smooth', block: 'center' });
    await simulate(2200, p => { const b = $('[data-vbar]'); b && (b.style.width = p * 100 + '%'); });
    const a = { id: uid(), title: voiceForm.kind === 'music' ? txt.split(',')[0].slice(0, 40) : txt.split(/[.!?]/)[0].slice(0, 40), kind: voiceForm.kind === 'music' ? 'music' : 'voice', voice: voiceForm.kind === 'music' ? null : voiceForm.voice, dur: voiceForm.kind === 'music' ? (voiceForm.len === 'auto' ? 30 : +voiceForm.len) : Math.max(3, Math.round(txt.split(' ').length / 2.6)), text: txt, created: Date.now() };
    S.audio.unshift(a); save(); voiceOut = a;
    $('#voiceOut').innerHTML = voiceOutHtml(); btn.classList.remove('busy');
    toast('Audio ready');
  });
}

/* audio playback simulation shared by every row with a waveform */
let playing = null;
function playRow(row) {
  if (playing) { const same = playing.row === row; stopPlay(); if (same) return; }
  const bars = $$('.wave i', row), btn = row.querySelector('[data-act=play-row]');
  row.classList.add('playing'); btn.innerHTML = ic('pause', btn.classList.contains('bigp') ? '' : 'sm');
  const t0 = performance.now(), dur = 6000;
  const step = now => { if (!playing || playing.row !== row) return; const p = (now - t0) / dur; bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < p)); if (p >= 1) return stopPlay(); playing.raf = requestAnimationFrame(step); };
  playing = { row, raf: requestAnimationFrame(step) };
}
function stopPlay() { if (!playing) return; const { row } = playing; cancelAnimationFrame(playing.raf); playing = null; if (!row.isConnected) return; row.classList.remove('playing'); $$('.wave i', row).forEach(b => b.classList.remove('on')); const btn = row.querySelector('[data-act=play-row]'); btn.innerHTML = ic('play', btn.classList.contains('bigp') ? '' : 'sm'); }

function openClone(onDone) {
  let phase = 'choose', secs = 0, timer, sample = null;
  const m = openModal(`${mHead('Clone your voice', 'Record a 30-second sample in a quiet room, or upload an existing clip. Vidora locks the tone, cadence, and character so every generation sounds unmistakably you.')}<div class="mb" data-body></div><div class="mf" data-foot></div>`, { onClose: () => clearInterval(timer) });
  const body = m.el.querySelector('[data-body]'), foot = m.el.querySelector('[data-foot]');
  const read = 'Hi, I’m creating my voice on Vidora. I want every video I make to sound exactly like me — warm, clear and natural. Let’s make something great together.';
  const draw = () => {
    if (phase === 'choose') {
      body.innerHTML = `<div class="grid g2"><button class="drop" data-rec style="flex-direction:column;align-items:flex-start;padding:20px;height:100%"><span class="di">${ic('mic')}</span><span><b>Record</b><small>30s clean audio</small></span></button><button class="drop" data-upl style="flex-direction:column;align-items:flex-start;padding:20px;height:100%"><span class="di">${ic('upload')}</span><span><b>Upload</b><small>MP3, WAV, M4A</small></span></button></div><div class="tip">${ic('lightbulb')}<div><b>Creator Tip</b>Speak naturally at your normal pace. Longer samples (30s+) clone better.</div></div>`;
      foot.innerHTML = `<button class="btn" data-close>Cancel</button>`;
      body.querySelector('[data-rec]').onclick = () => { phase = 'count'; draw(); };
      body.querySelector('[data-upl]').onclick = async () => { const f = await pickFile('audio/*'); if (f) { sample = f.name; secs = 34; phase = 'name'; draw(); } };
    } else if (phase === 'count') {
      body.innerHTML = `<div class="rec"><p class="mu">Get ready to speak…</p><div class="ring-cd" data-cd>3</div><div class="pcopy" style="text-align:center">${read}</div></div>`;
      foot.innerHTML = `<button class="btn" data-cancel>Cancel</button>`;
      foot.querySelector('[data-cancel]').onclick = () => { clearInterval(timer); phase = 'choose'; draw(); };
      let n = 3; timer = setInterval(() => { n--; const el = body.querySelector('[data-cd]'); if (n <= 0) { clearInterval(timer); phase = 'rec'; draw(); } else if (el) { el.textContent = n; el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; } }, 1000);
    } else if (phase === 'rec') {
      secs = 0;
      body.innerHTML = `<div class="rec"><button class="mic on" data-stop aria-label="Stop recording">${ic('square')}</button><div class="t num" data-t>0:00</div><div class="live" data-live>${wave(60, 2)}</div><div class="pcopy" style="text-align:center">${read}</div><span class="hint" data-hint>Recording — read the text above. Tap stop when you’re done.</span></div>`;
      foot.innerHTML = `<button class="btn" data-restart>${ic('refresh-cw')}Start over</button><button class="btn btn-p" data-stop2>${ic('square')}Stop</button>`;
      const stop = () => { clearInterval(timer); phase = 'name'; draw(); };
      body.querySelector('[data-stop]').onclick = stop; foot.querySelector('[data-stop2]').onclick = stop;
      foot.querySelector('[data-restart]').onclick = () => { clearInterval(timer); phase = 'count'; draw(); };
      timer = setInterval(() => {
        secs += .25; const t = body.querySelector('[data-t]'); if (!t) return clearInterval(timer);
        t.textContent = fmtDur(secs);
        $$('[data-live] i', body).forEach(b => b.style.height = (12 + Math.random() * 88) + '%');
        if (secs >= 30) body.querySelector('[data-hint]').innerHTML = '<span style="color:var(--ok)">Great — 30 seconds captured. You can stop any time.</span>';
        if (secs >= 45) stop();
      }, 250);
    } else if (phase === 'name') {
      const short = secs < 30;
      body.innerHTML = `<div class="vrow" data-vrow><button class="pb" data-act="play-row" aria-label="Play sample">${ic('play', 'sm')}</button><div style="width:140px"><b>${sample ? esc(sample) : 'Your recording'}</b><small>${fmtDur(secs || 34)} sample</small></div>${wave(50, 9)}<button class="ib sm" data-again title="Start over">${ic('refresh-cw', 'sm')}</button></div>
        ${short ? `<div class="tip" style="background:var(--was);border-color:rgba(255,181,71,.2)">${ic('triangle-alert')}<div>Longer samples (30s+) clone better — you can still continue.</div></div>` : ''}
        <div class="fld"><label class="lbl" for="vname">Voice name</label><input class="in" id="vname" placeholder="Voice name (e.g. “My Voice”, “Narrator”)" value="${S.voices.length ? '' : 'My Voice'}" autofocus></div>`;
      foot.innerHTML = `<button class="btn" data-close>Cancel</button><button class="btn btn-p" data-ok>${ic('sparkles')}Clone Voice</button>`;
      body.querySelector('[data-again]').onclick = () => { phase = 'choose'; draw(); };
      foot.querySelector('[data-ok]').onclick = async e => {
        const name = body.querySelector('#vname').value.trim(); if (!name) return body.querySelector('#vname').focus();
        e.currentTarget.classList.add('busy'); await sleep(1400);
        const v = { id: uid(), name, dur: fmtDur(secs || 34), created: Date.now(), g: ['linear-gradient(135deg,#9758ff,#ff7ab6)', 'linear-gradient(135deg,#3ee0ff,#9758ff)', 'linear-gradient(135deg,#ffb547,#ff5c7a)'][S.voices.length % 3] };
        S.voices.unshift(v); voiceForm.voice = v.id; save(); m.close();
        toast(`“${esc(name)}” cloned — it’s now your default voice`);
        onDone ? onDone(v.id) : (['voice', 'overview'].includes(route().tab) && render());
      };
    }
  };
  draw();
}
