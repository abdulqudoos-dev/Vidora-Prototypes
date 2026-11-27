/* Editing Studio: projects list + browser editor (timeline, captions, properties, export). */
function viewEditor() {
  const t = TOOL('editor');
  return `<div class="page">${pageHead(t, 'Editing Studio', 'Your draft projects. Everything autosaves while you edit.', `<button class="btn btn-p" data-act="new-project">${ic('plus')}New project</button>`)}
    <div class="grid g4">
      <button class="proj-new" data-act="new-project"><span class="ni">${ic('plus', 'lg')}</span>New project<small class="mu" style="font-weight:450">Trim, caption, add music & export</small></button>
      ${S.projects.map(p => `<div class="proj-card"><div class="tile" data-go="/dashboard/editor/${p.id}" data-hover-vid="${p.cover}_v"><img src="${src(p.cover)}" alt=""><div class="ov"></div><span class="dur">${fmtDur(p.dur)}</span>${p.rendered ? '<div class="tt"><span class="badge">' + ic('check', 'sm') + 'Rendered</span></div>' : ''}<div class="tacts"><button class="ib" data-act="del-project" data-id="${p.id}" title="Delete project">${ic('trash-2', 'sm')}</button></div></div>
        <div class="row between"><div style="min-width:0"><b class="trunc" style="display:block">${esc(p.name)}</b><small>Edited ${ago(p.updated)}</small></div><button class="ib sm" data-act="proj-menu" data-id="${p.id}" aria-label="More">${ic('ellipsis', 'sm')}</button></div></div>`).join('')}
    </div>
    <div class="sec grid g3">${[['captions', 'Auto captions', 'Word-by-word captions with active-word highlight, in one click.'], ['audio-lines', 'Voice & music', 'Drop in cloned voiceovers and AI music, with noise reduction.'], ['monitor-smartphone', 'Export anywhere', 'Full HD to 4K, with presets for Shorts, Reels and TikTok.']].map(([i, b, s]) => `<div class="card pad row" style="align-items:flex-start;gap:14px"><span style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--s2);color:var(--ac2);flex:none">${ic(i)}</span><div><b>${b}</b><p class="mu" style="font-size:13.5px;margin-top:4px">${s}</p></div></div>`).join('')}</div>
  </div>`;
}
function newProject(fromVid) {
  const v = fromVid || S.videos[0];
  const p = { id: uid(), name: 'Untitled project', cover: v ? v.poster : 'hero-orbit', updated: Date.now(), dur: v ? v.dur : 5, seedVid: v && v.id };
  S.projects.unshift(p); save(); go('/dashboard/editor/' + p.id);
}
function openInStudio(v) { const existing = S.projects.find(p => p.seedVid === v.id); if (existing) return go('/dashboard/editor/' + existing.id); newProject(v); }

/* ---------- editor ---------- */
let ED = null;
const TRANS = [['Circle Spread', 'circle'], ['Zoom In', 'zoom-in'], ['Ripple', 'waves'], ['Glitch', 'zap'], ['Zoom Rotate', 'rotate-cw']];
function edInit(p) {
  const vids = p.seedVid ? [S.videos.find(v => v.id === p.seedVid)].filter(Boolean) : S.videos.filter(v => v.poster === p.cover).slice(0, 1).concat(S.videos.filter(v => v.poster !== p.cover).slice(0, 2));
  let at = 0;
  const vclips = (vids.length ? vids : S.videos.slice(0, 1)).map(v => { const c = { id: uid(), t: 'v', ref: v.id, poster: v.poster, vid: v.vid, start: at, len: Math.min(v.dur, 6), label: TPL(v.tpl)?.name || 'Clip' }; at += c.len; return c; });
  const total = at;
  ED = {
    p, t: 0, playing: false, zoom: 56, sel: null, tab: 'media', panels: { left: true, right: true, tl: true }, hist: [], fut: [], muted: { v: false, a: false },
    tracks: {
      v: vclips,
      x: [{ id: uid(), t: 'x', text: 'NEW DROP', start: 0.3, len: Math.min(2.6, total), color: '#ffffff', font: 'Bricolage Grotesque', size: 32 }],
      c: captionsFor(total),
      a: [{ id: uid(), t: 'a', title: S.audio[0]?.title || 'Voiceover', start: 0, len: Math.min(total, S.audio[0]?.dur || 8), vol: 100, fade: true, nr: true, enh: false, beats: false }]
    },
    cap: { active: '#ffe14d', future: '#ffffff', pos: 'bottom', wpl: 3, lines: 2 }
  };
}
function captionsFor(total) {
  const words = 'Okay three things I wish I knew before launching my brand number one your first customers are your best marketers'.split(' ');
  const out = []; let t = 0.2, i = 0;
  while (t < total - .4 && i < words.length) { const w = words.slice(i, i + 3); out.push({ id: uid(), t: 'c', words: w, start: t, len: 1.2 }); t += 1.3; i += 3; }
  return out;
}
const edTotal = () => Math.max(1, ...Object.values(ED.tracks).flat().map(c => c.start + c.len));
const edAll = () => Object.values(ED.tracks).flat();
const edFind = id => edAll().find(c => c.id === id);
function snap() { ED.hist.push(JSON.stringify(ED.tracks)); if (ED.hist.length > 60) ED.hist.shift(); ED.fut = []; markDirty(); }
function markDirty() { const s = $('[data-saved]'); if (!s) return; s.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;border:2px solid var(--s4);border-top-color:var(--ac2);animation:spin .8s linear infinite;display:inline-block"></span>Saving…`; clearTimeout(markDirty.t); markDirty.t = setTimeout(() => { if (s.isConnected) s.innerHTML = `${ic('circle-check')}Saved`; ED.p.updated = Date.now(); ED.p.dur = Math.round(edTotal()); save(); }, 700); }

function pageStudio(id) {
  const p = S.projects.find(x => x.id === id); if (!p) return `<div class="page">${notFoundIn('editor')}</div>`;
  if (!ED || ED.p.id !== id) edInit(p);
  return `<div class="studio" id="studio">
    <header class="st-top">
      <button class="btn btn-sm btn-g" data-go="/dashboard/editor" title="Back to my projects">${ic('arrow-left')}<span class="hide-m">My projects</span></button>
      <span class="mu2 hide-m hide-t" style="font-size:12px">Personal /</span>
      <input class="pname" value="${esc(p.name)}" aria-label="Rename project" title="Rename project" data-pname>
      <span class="saved" data-saved>${ic('circle-check')}Saved</span>
      <span class="grow"></span>
      <button class="ib sm hide-m" data-ed="undo" title="Undo (⌘Z)">${ic('undo-2', 'sm')}</button><button class="ib sm hide-m" data-ed="redo" title="Redo (⇧⌘Z)">${ic('redo-2', 'sm')}</button>
      <button class="btn btn-sm btn-g hide-m" data-ed="view">${ic('panel-right')}View</button>
      <button class="btn btn-sm btn-g hide-m hide-t" data-ed="tasks">${ic('clipboard-check')}Tasks</button>
      <button class="btn btn-sm btn-p" data-ed="export">${ic('download')}Export</button>
    </header>
    <div class="st-mid" id="stMid">
      <nav class="st-rail" aria-label="Editor tools">${[['media', 'layers', 'Media'], ['text', 'type', 'Text'], ['captions', 'captions', 'Captions'], ['audio', 'music', 'Audio'], ['trans', 'blend', 'Effects'], ['canvas', 'ratio', 'Canvas']].map(([k, i, l]) => `<button class="${ED.tab === k ? 'on' : ''}" data-ed="tab" data-k="${k}">${ic(i)}${l}</button>`).join('')}</nav>
      <aside class="st-panel" id="stPanel">${edPanel()}</aside>
      <section class="st-stage">
        <div class="st-canvas-wrap"><div class="st-canvas" id="stCanvas"></div></div>
        <div class="st-ctrl"><button class="ib sm" data-ed="seek0" title="Back to start">${ic('skip-back', 'sm')}</button><button class="playb" data-ed="play" aria-label="Play">${ic('play')}</button><button class="ib sm" data-ed="seekEnd" title="Skip to end">${ic('skip-forward', 'sm')}</button><span class="tc" id="stTc"></span><button class="ib sm" data-ed="fs" title="Fullscreen preview">${ic('maximize-2', 'sm')}</button></div>
      </section>
      <aside class="st-props" id="stProps">${edProps()}</aside>
    </div>
    <div class="st-tl" id="stTl">
      <div class="tl-bar">
        <button class="ib sm" data-ed="split" title="Split at playhead (S)">${ic('scissors', 'sm')}</button>
        <button class="ib sm" data-ed="dup" title="Duplicate">${ic('copy', 'sm')}</button>
        <button class="ib sm" data-ed="del" title="Delete (⌫)">${ic('trash-2', 'sm')}</button>
        <span style="width:1px;height:20px;background:var(--ln);margin:0 6px"></span>
        <button class="ib sm" data-ed="undo" title="Undo">${ic('undo-2', 'sm')}</button><button class="ib sm" data-ed="redo" title="Redo">${ic('redo-2', 'sm')}</button>
        <span class="grow"></span>
        <span class="mu2 hide-m hide-t" style="font-size:11.5px;margin-right:6px">Space play · S split · ⌫ delete</span>
        <button class="ib sm" data-ed="zout" title="Zoom out">${ic('zoom-out', 'sm')}</button><button class="ib sm" data-ed="zin" title="Zoom in">${ic('zoom-in', 'sm')}</button>
      </div>
      <div class="tl-body">
        <div class="tl-heads">${[['v', 'film', 'Video'], ['x', 'type', 'Text'], ['c', 'captions', 'Captions'], ['a', 'audio-lines', 'Audio']].map(([k, i, l]) => `<div class="tl-head">${ic(i, 'sm')}<span style="margin-left:6px">${l}</span><span class="grow"></span>${k === 'v' || k === 'a' ? `<button class="ib" data-ed="mute" data-k="${k}" title="Mute track">${ic(ED.muted[k] ? 'volume-x' : 'volume-2')}</button>` : ''}<button class="ib" title="Lock track">${ic('lock')}</button></div>`).join('')}</div>
        <div class="tl-scroll" id="tlScroll"><div class="tl-inner" id="tlInner"></div></div>
      </div>
    </div>
    <nav class="mtools">${[['media', 'layers', 'Media'], ['text', 'type', 'Text'], ['captions', 'captions', 'Captions'], ['audio', 'music', 'Audio'], ['props', 'sliders-horizontal', 'Edit']].map(([k, i, l]) => `<button data-ed="msheet" data-k="${k}">${ic(i)}${l}</button>`).join('')}</nav>
  </div>`;
}

function edPanel() {
  const T = ED.tab;
  if (T === 'media') return `<h4>Media</h4><button class="drop" data-ed="upload"><span class="di">${ic('upload')}</span><span><b>Upload media</b><small>Video, image or audio</small></span></button>
    <span class="eyebrow">Your videos</span><div class="st-media">${S.videos.map(v => `<div class="tile" data-ed="addv" data-id="${v.id}" title="Add to timeline"><img src="${src(v.poster)}" alt=""><span class="dur">${fmtDur(v.dur)}</span><span class="add">${ic('plus', 'sm')}</span></div>`).join('')}</div>
    <span class="eyebrow">Your images</span><div class="st-media">${S.images.slice(0, 8).map(i => `<div class="tile" data-ed="addi" data-id="${i.id}" title="Add to timeline"><img src="${src(i.src)}" alt=""><span class="add">${ic('plus', 'sm')}</span></div>`).join('')}</div>`;
  if (T === 'text') return `<h4>Text</h4>${[['Add a heading', 'font-size:22px;font-family:var(--fd);font-weight:800', 'HEADLINE'], ['Add a subheading', 'font-size:16px;font-weight:600', 'Subheading'], ['Add body text', 'font-size:13px', 'Body text'], ['LOWER THIRD', 'font-size:12px;letter-spacing:.14em;font-weight:700;color:var(--cy)', 'MAYA CHEN · FOUNDER']].map(([l, s, v]) => `<button class="txt-preset" data-ed="addt" data-v="${v}"><span style="${s}">${l}</span></button>`).join('')}`;
  if (T === 'captions') return `<h4>Captions</h4><p class="mu" style="font-size:13px">Generated from your voiceover, word by word.</p><button class="btn btn-p btn-b" data-ed="autocap">${ic('wand-sparkles')}Auto-generate captions</button>
    <span class="eyebrow">Style</span><div class="grid g2" style="gap:8px">${[['Bold Pop', '#ffe14d'], ['Clean', '#ffffff'], ['Neon', '#3ee0ff'], ['Violet', '#b38bff']].map(([n, c]) => `<button class="txt-preset" data-ed="capstyle" data-c="${c}" style="padding:16px 8px"><span style="font-family:var(--fd);font-weight:800;font-size:13px">THE <span style="color:${c}">BEST</span></span><br><small class="mu">${n}</small></button>`).join('')}</div>`;
  if (T === 'audio') return `<h4>Audio</h4><span class="eyebrow">Recent clips</span><div class="col" style="gap:6px">${S.audio.map((a, i) => `<div class="vrow" style="padding:8px 10px" data-vrow><button class="pb" style="width:32px;height:32px" data-act="play-row" aria-label="Play">${ic('play', 'sm')}</button><div class="grow" style="min-width:0"><b class="trunc" style="font-size:12.5px">${esc(a.title)}</b><small>${fmtDur(a.dur)}</small></div><button class="ib sm" data-ed="adda" data-id="${a.id}" title="Add to timeline">${ic('plus', 'sm')}</button></div>`).join('')}</div><button class="btn btn-b" data-go="/dashboard/voice">${ic('mic')}Generate a voiceover</button>`;
  if (T === 'trans') return `<h4>Transitions</h4><p class="mu" style="font-size:13px">Select a video clip, then pick a transition into it.</p><div class="grid g2" style="gap:8px">${TRANS.map(([n, i]) => `<button class="txt-preset" data-ed="trans" data-v="${n}" style="display:flex;flex-direction:column;align-items:center;gap:8px">${ic(i, 'lg')}<small>${n}</small></button>`).join('')}</div>
    <h4 style="margin-top:8px">Filters</h4><div class="grid g2" style="gap:8px">${['None', 'Film', 'Noir', 'Vivid'].map((n, k) => `<button class="tile ar-11" data-ed="filter" data-v="${n}" style="border-radius:10px"><img src="${src(ED.tracks.v[0]?.poster || 'noir')}" alt="" style="filter:${['none', 'sepia(.3) contrast(1.1)', 'grayscale(1) contrast(1.2)', 'saturate(1.6)'][k]}"><div class="ov"></div><span class="tl" style="font-size:11px">${n}</span></button>`).join('')}</div>`;
  return `<h4>Canvas</h4><div class="fld"><span class="lbl">Aspect Ratio</span><select class="sel" data-ed-in="ratio"><option>9:16 · YouTube Shorts</option><option>9:16 · Instagram Reels</option><option>1:1 · Square</option><option>16:9 · Landscape</option><option>Custom</option></select></div>
    <div class="fld"><span class="lbl">Background</span><div class="swatches">${['#000000', '#0f0f15', '#ffffff', '#9758ff', '#3ee0ff', '#ff5c7a'].map((c, i) => `<button style="background:${c}" class="${i ? '' : 'on'}" aria-label="${c}"></button>`).join('')}</div></div>
    <div class="card pad" style="padding:14px"><dl class="kv" style="margin:0;font-size:12.5px"><dt>Length</dt><dd>${fmtDur(edTotal())}</dd><dt>Resolution</dt><dd>1080 × 1920</dd><dt>Frame rate</dt><dd>30 fps</dd></dl></div>`;
}
function edProps() {
  const c = ED.sel && edFind(ED.sel);
  const num = (l, v, u = '') => `<label class="pnum"><span>${l}</span><input value="${v}${u}" inputmode="numeric"></label>`;
  const slider = (l, v, max = 100) => `<div class="prow"><span style="width:62px" class="mu">${l}</span><input type="range" class="range" min="0" max="${max}" value="${v}" style="--p:${v / max * 100}%" data-range><output>${v}</output></div>`;
  const tog = (l, s, on, k) => `<div class="optrow"><div><b>${l}</b><small>${s}</small></div><button class="sw ${on ? 'on' : ''}" data-ed="atog" data-k="${k}" role="switch" aria-checked="${!!on}" aria-label="${l}"></button></div>`;
  if (!c) return `<div class="pgroup"><h5>Project</h5><p class="mu" style="font-size:13px">Select a clip on the timeline to edit its properties.</p></div><div class="pgroup"><h5>Canvas</h5><dl class="kv" style="margin:0;font-size:12.5px"><dt>Format</dt><dd>9:16 · Shorts</dd><dt>Length</dt><dd>${fmtDur(edTotal())}</dd><dt>Clips</dt><dd>${edAll().length}</dd></dl></div><div class="pgroup"><h5>Shortcuts</h5><div class="col" style="gap:8px;font-size:12.5px">${[['Play / pause', 'Space'], ['Split', 'S'], ['Delete', '⌫'], ['Undo', '⌘Z']].map(([a, k]) => `<div class="row between"><span class="mu">${a}</span><span class="kbd">${k}</span></div>`).join('')}</div></div>`;
  if (c.t === 'v') return `<div class="pgroup"><h5>Transform</h5><div class="pgrid">${num('X', 0)}${num('Y', 0)}${num('W', 1080)}${num('H', 1920)}</div><div class="pgrid">${num('↻', 0, '°')}<div class="row" style="gap:4px"><button class="ib sm bd" data-ed="flip" title="Flip Horizontal">${ic('flip-horizontal-2', 'sm')}</button><button class="ib sm bd" data-ed="flip" title="Flip Vertical">${ic('flip-vertical-2', 'sm')}</button></div></div></div>
    <div class="pgroup"><h5>Opacity</h5>${slider('Opacity', 100)}</div>
    <div class="pgroup"><h5>Speed & volume</h5>${slider('Speed', 100, 200)}${slider('Volume', ED.muted.v ? 0 : 80)}</div>
    <div class="pgroup"><h5>Animations</h5><div class="chips">${['None', 'Fade', 'Zoom', 'Slide up', 'Pop'].map((a, i) => `<button class="chip ${i === 1 ? 'on' : ''}" data-ed="chip" style="height:30px">${a}</button>`).join('')}</div></div>
    <div class="pgroup"><h5>Chroma Key <button class="sw" data-ed="atog" data-k="ck" role="switch" aria-checked="false" aria-label="Chroma Key"></button></h5><div class="row" style="gap:8px"><span class="mu" style="font-size:12.5px">Key Color</span><span style="width:22px;height:22px;border-radius:6px;background:#00ff66"></span></div>${slider('Similarity', 40)}${slider('Spill', 20)}</div>`;
  if (c.t === 'x') return `<div class="pgroup"><h5>Content</h5><input class="in" style="height:40px" value="${esc(c.text)}" data-ed-in="text"></div>
    <div class="pgroup"><h5>Typography</h5><select class="sel" style="height:40px" data-ed-in="font">${['Bricolage Grotesque', 'Inter', 'JetBrains Mono', 'Georgia'].map(f => `<option ${c.font === f ? 'selected' : ''}>${f}</option>`).join('')}</select><div class="pgrid">${num('Size', c.size)}${num('Sp', 0)}</div><div class="seg b"><button class="on">${ic('type', 'sm')}Aa</button><button>AA</button><button>aa</button></div></div>
    <div class="pgroup"><h5>Fill</h5><div class="swatches">${['#ffffff', '#ffe14d', '#3ee0ff', '#b38bff', '#ff5c7a', '#000000'].map(col => `<button style="background:${col}" class="${c.color === col ? 'on' : ''}" data-ed="tcolor" data-c="${col}" aria-label="${col}"></button>`).join('')}</div></div>
    <div class="pgroup"><h5>Stroke <button class="sw" data-ed="atog" data-k="st" role="switch" aria-checked="false" aria-label="Stroke"></button></h5>${slider('Width', 2, 10)}</div>
    <div class="pgroup"><h5>Shadow <button class="sw on" data-ed="atog" data-k="sh" role="switch" aria-checked="true" aria-label="Shadow"></button></h5>${slider('Blur', 18, 40)}${slider('Offset', 2, 20)}</div>`;
  if (c.t === 'c') return `<div class="pgroup"><h5>Caption Colors</h5><div class="col" style="gap:10px"><div class="row between"><span class="mu" style="font-size:12.5px">Active word</span><div class="swatches">${['#ffe14d', '#3ee0ff', '#b38bff', '#3ddc97'].map(col => `<button style="background:${col}" class="${ED.cap.active === col ? 'on' : ''}" data-ed="capc" data-k="active" data-c="${col}" aria-label="${col}"></button>`).join('')}</div></div><div class="row between"><span class="mu" style="font-size:12.5px">Future words</span><div class="swatches">${['#ffffff', '#9b98aa'].map(col => `<button style="background:${col}" class="${ED.cap.future === col ? 'on' : ''}" data-ed="capc" data-k="future" data-c="${col}" aria-label="${col}"></button>`).join('')}</div></div></div></div>
    <div class="pgroup"><h5>Layout</h5><span class="mu" style="font-size:12.5px">Vertical Position</span><div class="seg b" data-ed-seg="pos">${['Top', 'Center', 'Bottom'].map(p => `<button class="${ED.cap.pos === p.toLowerCase() ? 'on' : ''}" data-k="${p.toLowerCase()}">${p}</button>`).join('')}</div><div class="pgrid">${num('Words', ED.cap.wpl)}${num('Lines', ED.cap.lines)}</div></div>
    <div class="pgroup"><h5>Content</h5><input class="in" style="height:40px" value="${esc(c.words.join(' '))}" data-ed-in="words"><div class="optrow"><div><b>Preserve after spoken</b><small>Keep words visible once said</small></div><button class="sw on" data-ed="atog" data-k="pr" role="switch" aria-checked="true" aria-label="Preserve after spoken"></button></div></div>`;
  return `<div class="pgroup"><h5>Volume</h5>${slider('Volume', c.vol)}${slider('Fade in', 8, 30)}${slider('Fade out', 12, 30)}</div>
    <div class="pgroup"><h5>Enhance</h5>${tog('Noise Reduction', 'Reduce background noise', c.nr, 'nr')}${tog('Enhance Voice', 'Clarify spoken frequencies', c.enh, 'enh')}${tog('Beats Detection', 'Detect and snap to beats', c.beats, 'beats')}</div>`;
}

function edCanvas() {
  const cv = $('#stCanvas'); if (!cv) return;
  const t = ED.t, v = ED.tracks.v.find(c => t >= c.start && t < c.start + c.len) || ED.tracks.v[ED.tracks.v.length - 1];
  const x = ED.tracks.x.find(c => t >= c.start && t < c.start + c.len);
  const cap = ED.tracks.c.find(c => t >= c.start && t < c.start + c.len);
  let vEl = cv.querySelector('video');
  if (v && (!vEl || vEl.dataset.id !== v.id)) {
    cv.querySelectorAll('video,img').forEach(e => e.remove());
    vEl = document.createElement('video'); vEl.muted = true; vEl.playsInline = true; vEl.loop = true; vEl.dataset.id = v.id; vEl.poster = src(v.poster); vEl.src = src(v.vid);
    vEl.style.filter = v.filter || ''; cv.prepend(vEl);
  }
  if (vEl) { const local = (t - v.start) % 4.4; if (ED.playing) { vEl.paused && vEl.play().catch(() => { }); } else { vEl.pause(); try { vEl.currentTime = Math.max(0, local); } catch (e) { } } }
  let ov = cv.querySelector('.ovs'); if (!ov) { ov = document.createElement('div'); ov.className = 'ovs'; cv.appendChild(ov); }
  const posTop = ED.cap.pos === 'top' ? 'top:14%;bottom:auto' : ED.cap.pos === 'center' ? 'top:46%;bottom:auto' : '';
  let capHtml = '';
  if (cap) { const k = Math.min(cap.words.length - 1, Math.floor((t - cap.start) / cap.len * cap.words.length)); capHtml = `<div class="cap-ov" style="${posTop}">${cap.words.map((w, i) => i === k ? `<em style="color:${ED.cap.active}">${esc(w)}</em>` : `<span style="color:${ED.cap.future}">${esc(w)}</span>`).join(' ')}</div>`; }
  const sel = ED.sel && edFind(ED.sel);
  ov.innerHTML = (x ? `<div class="txt-ov" style="color:${x.color};font-family:'${x.font}',sans-serif;text-shadow:0 2px 18px rgba(0,0,0,.6)">${esc(x.text)}</div>` : '') + capHtml + (sel && sel.t === 'v' && sel === v ? '<div class="sel-box"><i></i><i></i><i></i><i></i></div>' : '');
  const tc = $('#stTc'); if (tc) tc.textContent = `${fmtTc(t)} / ${fmtTc(edTotal())}`;
}
const fmtTc = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}.${String(Math.floor((s % 1) * 10))}`;

function edTimeline() {
  const inner = $('#tlInner'); if (!inner) return;
  const z = ED.zoom, total = edTotal(), width = Math.max((total + 6) * z, $('#tlScroll').clientWidth);
  inner.style.width = width + 'px';
  let ruler = ''; const stepS = z < 30 ? 5 : z < 60 ? 2 : 1;
  for (let s = 0; s * z < width; s += stepS) ruler += `<span style="left:${s * z}px">${fmtDur(s)}</span>`;
  const clip = c => {
    const style = `left:${c.start * z}px;width:${Math.max(8, c.len * z)}px`;
    const inner2 = c.t === 'v' ? `<div class="thumbs">${Array.from({ length: Math.ceil(c.len * z / 40) }, () => `<img src="${src(c.poster)}" alt="">`).join('')}</div><span>${esc(c.label)}${c.trans ? ' · ' + c.trans : ''}</span>` : c.t === 'x' ? `${ic('type', 'sm')}<span style="margin-left:6px" class="trunc">${esc(c.text)}</span>` : c.t === 'c' ? `<span class="trunc">${esc(c.words.join(' '))}</span>` : `${wave(Math.max(8, Math.round(c.len * z / 5)), c.title.length)}<span>${esc(c.title)}</span>`;
    return `<div class="clip ${c.t} ${ED.sel === c.id ? 'sel' : ''}" style="${style}" data-clip="${c.id}"><span class="h l" data-h="l"></span>${inner2}<span class="h r" data-h="r"></span></div>`;
  };
  inner.innerHTML = `<div class="ruler" data-ruler>${ruler}</div>${['v', 'x', 'c', 'a'].map(k => `<div class="track" data-track="${k}">${ED.tracks[k].map(clip).join('')}</div>`).join('')}<div class="playhead" id="ph" style="left:${ED.t * z}px"></div>`;
}
function edPlayhead() { const ph = $('#ph'); if (ph) ph.style.left = ED.t * ED.zoom + 'px'; edCanvas(); }
function edRefresh(all) { edTimeline(); edCanvas(); if (all) { $('#stProps').innerHTML = edProps(); } }
function edSelect(id) { ED.sel = id; $$('.clip').forEach(c => c.classList.toggle('sel', c.dataset.clip === id)); $('#stProps').innerHTML = edProps(); edCanvas(); }

function edPlay(on) {
  ED.playing = on ?? !ED.playing;
  const b = $('[data-ed=play]'); if (b) b.innerHTML = ic(ED.playing ? 'pause' : 'play');
  if (!ED.playing) return edCanvas();
  if (ED.t >= edTotal() - .05) ED.t = 0;
  let last = performance.now();
  const step = now => { if (!ED || !ED.playing || !$('#studio')) return; ED.t += (now - last) / 1000; last = now; if (ED.t >= edTotal()) { ED.t = edTotal(); edPlay(false); edPlayhead(); return; } edPlayhead(); const sc = $('#tlScroll'), x = ED.t * ED.zoom; if (sc && (x > sc.scrollLeft + sc.clientWidth - 40)) sc.scrollLeft = x - 80; requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function edSplit() {
  const c = ED.sel && edFind(ED.sel);
  const target = c && ED.t > c.start + .1 && ED.t < c.start + c.len - .1 ? c : ED.tracks.v.find(x => ED.t > x.start + .1 && ED.t < x.start + x.len - .1);
  if (!target) return toast('Move the playhead over a clip to split it', 'info');
  snap();
  const arr = ED.tracks[target.t], ix = arr.indexOf(target), cut = ED.t - target.start;
  const b = JSON.parse(JSON.stringify(target)); b.id = uid(); b.start = ED.t; b.len = target.len - cut; target.len = cut;
  arr.splice(ix + 1, 0, b); ED.sel = b.id; edRefresh(true); toast('Clip split', 'ok');
}
function edDelete() { const c = ED.sel && edFind(ED.sel); if (!c) return; snap(); ED.tracks[c.t] = ED.tracks[c.t].filter(x => x !== c); if (c.t === 'v') { let at = 0; ED.tracks.v.forEach(x => { x.start = at; at += x.len; }); } ED.sel = null; edRefresh(true); }
function edUndo(redo) { const from = redo ? ED.fut : ED.hist, to = redo ? ED.hist : ED.fut; if (!from.length) return; to.push(JSON.stringify(ED.tracks)); ED.tracks = JSON.parse(from.pop()); ED.sel = null; edRefresh(true); markDirty(); }

function mountStudio() {
  const st = $('#studio'); if (!st) return;
  edRefresh(); $('#stTc').textContent = `${fmtTc(0)} / ${fmtTc(edTotal())}`;
  st.querySelector('[data-pname]').addEventListener('change', e => { ED.p.name = e.target.value.trim() || 'Untitled project'; markDirty(); });
  st.addEventListener('click', edClick);
  st.addEventListener('input', e => {
    const r = e.target.closest('[data-range]'); if (r) { r.style.setProperty('--p', r.value / r.max * 100 + '%'); r.nextElementSibling.textContent = r.value; return; }
    const k = e.target.dataset.edIn, c = ED.sel && edFind(ED.sel);
    if (k === 'text' && c) { c.text = e.target.value; edTimeline(); edCanvas(); markDirty(); }
    if (k === 'words' && c) { c.words = e.target.value.split(/\s+/).filter(Boolean); edTimeline(); edCanvas(); markDirty(); }
  });
  st.addEventListener('change', e => { const c = ED.sel && edFind(ED.sel); if (e.target.dataset.edIn === 'font' && c) { c.font = e.target.value; edCanvas(); markDirty(); } if (e.target.dataset.edIn === 'ratio') toast(`Canvas set to ${e.target.value}`, 'info'); });
  // timeline pointer: select, drag, trim, scrub
  const tl = $('#tlInner');
  tl.addEventListener('pointerdown', e => {
    const z = ED.zoom, rect = tl.getBoundingClientRect();
    if (e.target.closest('[data-ruler]') || (!e.target.closest('[data-clip]') && e.target.closest('.track'))) {
      if (!e.target.closest('[data-ruler]')) edSelect(null);
      const seek = ev => { ED.t = Math.max(0, Math.min(edTotal(), (ev.clientX - rect.left) / z)); edPlayhead(); };
      seek(e); const mv = ev => seek(ev), up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); return;
    }
    const el = e.target.closest('[data-clip]'); if (!el) return;
    const c = edFind(el.dataset.clip); edSelect(c.id);
    const h = e.target.dataset.h, x0 = e.clientX, s0 = c.start, l0 = c.len; let moved = false;
    const mv = ev => {
      const d = (ev.clientX - x0) / z; if (Math.abs(ev.clientX - x0) > 3 && !moved) { moved = true; snap(); }
      if (!moved) return;
      if (h === 'l') { const ns = Math.max(0, Math.min(s0 + l0 - .3, s0 + d)); c.len = l0 - (ns - s0); c.start = ns; }
      else if (h === 'r') c.len = Math.max(.3, l0 + d);
      else c.start = Math.max(0, s0 + d);
      el.style.left = c.start * z + 'px'; el.style.width = c.len * z + 'px'; edCanvas();
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (moved) { edTimeline(); edCanvas(); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
}
function edClick(e) {
  const b = e.target.closest('[data-ed]'); if (!b) return;
  const a = b.dataset.ed, c = ED.sel && edFind(ED.sel);
  const add = (k, clip) => { snap(); clip.id = uid(); clip.t = k; ED.tracks[k].push(clip); ED.sel = clip.id; edRefresh(true); toast('Added to timeline'); };
  ({
    play: () => edPlay(), seek0: () => { ED.t = 0; edPlayhead(); }, seekEnd: () => { ED.t = edTotal(); edPlayhead(); },
    split: edSplit, del: edDelete, undo: () => edUndo(), redo: () => edUndo(true),
    dup: () => { if (!c) return; snap(); const d = JSON.parse(JSON.stringify(c)); d.id = uid(); d.start = c.start + c.len; ED.tracks[c.t].push(d); ED.sel = d.id; edRefresh(true); },
    zin: () => { ED.zoom = Math.min(160, ED.zoom * 1.35); edTimeline(); }, zout: () => { ED.zoom = Math.max(14, ED.zoom / 1.35); edTimeline(); },
    tab: () => { ED.tab = b.dataset.k; $$('.st-rail button').forEach(x => x.classList.toggle('on', x === b)); $('#stPanel').innerHTML = edPanel(); },
    addv: () => { const v = S.videos.find(x => x.id === b.dataset.id); add('v', { poster: v.poster, vid: v.vid, start: edTotalTrack('v'), len: Math.min(v.dur, 6), label: TPL(v.tpl)?.name || 'Clip' }); },
    addi: () => { const i = S.images.find(x => x.id === b.dataset.id); const tp = TEMPLATES.find(t => t.vid && t.img === i.src); add('v', { poster: i.src, vid: tp ? tp.vid : 'hero-orbit_v', start: edTotalTrack('v'), len: 3, label: 'Image' }); },
    adda: () => { const a2 = S.audio.find(x => x.id === b.dataset.id); add('a', { title: a2.title, start: ED.t, len: Math.min(a2.dur, 12), vol: 100, fade: true, nr: true }); },
    addt: () => add('x', { text: b.dataset.v, start: ED.t, len: 2.5, color: '#ffffff', font: 'Bricolage Grotesque', size: 32 }),
    autocap: () => { snap(); ED.tracks.c = captionsFor(edTotal()); edRefresh(true); toast(`${ED.tracks.c.length} captions generated from your voiceover`); },
    capstyle: () => { ED.cap.active = b.dataset.c; edCanvas(); if (c && c.t === 'c') $('#stProps').innerHTML = edProps(); toast('Caption style applied'); markDirty(); },
    capc: () => { ED.cap[b.dataset.k] = b.dataset.c; $('#stProps').innerHTML = edProps(); edCanvas(); markDirty(); },
    tcolor: () => { if (c) { c.color = b.dataset.c; $('#stProps').innerHTML = edProps(); edCanvas(); markDirty(); } },
    trans: () => { const v = c && c.t === 'v' ? c : ED.tracks.v[1] || ED.tracks.v[0]; if (!v) return; v.trans = b.dataset.v; edTimeline(); toast(`${b.dataset.v} added`); markDirty(); },
    filter: () => { const v = c && c.t === 'v' ? c : ED.tracks.v[0]; if (!v) return; const f = { None: '', Film: 'sepia(.3) contrast(1.1)', Noir: 'grayscale(1) contrast(1.2)', Vivid: 'saturate(1.6)' }[b.dataset.v]; v.filter = f; const vEl = $('#stCanvas video'); if (vEl) vEl.style.filter = f; toast(`${b.dataset.v} filter`); markDirty(); },
    atog: () => { b.classList.toggle('on'); b.setAttribute('aria-checked', b.classList.contains('on')); if (c && c.t === 'a' && b.dataset.k in c) { c[b.dataset.k] = b.classList.contains('on'); markDirty(); } },
    chip: () => { $$('.chip', b.parentElement).forEach(x => x.classList.toggle('on', x === b)); markDirty(); },
    flip: () => { const vEl = $('#stCanvas video'); if (vEl) vEl.style.transform = vEl.style.transform ? '' : (b.title.includes('Horizontal') ? 'scaleX(-1)' : 'scaleY(-1)'); markDirty(); },
    mute: () => { ED.muted[b.dataset.k] = !ED.muted[b.dataset.k]; b.innerHTML = ic(ED.muted[b.dataset.k] ? 'volume-x' : 'volume-2'); },
    upload: async () => { const f = await pickFile('image/*,video/*'); if (f) add('v', { poster: f.url, vid: 'hero-orbit_v', start: edTotalTrack('v'), len: 3, label: f.name.slice(0, 18) }); },
    fs: () => { const cv = $('#stCanvas'); cv.requestFullscreen ? cv.requestFullscreen().catch(() => { }) : null; },
    view: () => menu(b, [
      { label: (ED.panels.left ? 'Hide' : 'Show') + ' Left Panel', icon: 'panel-right', fn: () => edPanels('left') },
      { label: (ED.panels.right ? 'Hide' : 'Show') + ' Right Panel', icon: 'panel-right', fn: () => edPanels('right') },
      { label: (ED.panels.tl ? 'Hide' : 'Show') + ' Timeline', icon: 'layers', fn: () => edPanels('tl') },
      '-', { label: 'Reset Layout', icon: 'refresh-cw', fn: () => { ED.panels = { left: true, right: true, tl: true }; edPanels(); } }]),
    tasks: () => menu(b, S.projects.filter(p => p.rendered).map(p => ({ label: `${p.name}.mp4 · Done`, icon: 'circle-check', fn: () => toast('Downloading…', 'info') })).concat(['-', { label: 'Clear', icon: 'trash-2', fn: () => toast('Tasks cleared', 'info') }]), { head: '<div class="mhd"><b style="font-size:14px">Tasks</b></div>' }),
    export: () => openExport(),
    msheet: () => edMobileSheet(b.dataset.k)
  })[a]?.();
}
const edTotalTrack = k => ED.tracks[k].reduce((m, c) => Math.max(m, c.start + c.len), 0);
function edPanels(k) {
  if (k) ED.panels[k] = !ED.panels[k];
  const mid = $('#stMid'); if (!mid) return;
  $('#stPanel').style.display = ED.panels.left ? '' : 'none'; $('#stProps').style.display = ED.panels.right ? '' : 'none'; $('#stTl').style.display = ED.panels.tl ? '' : 'none';
  mid.style.gridTemplateColumns = isMobile() ? '' : `64px ${ED.panels.left ? '290px ' : ''}minmax(0,1fr)${ED.panels.right ? ' 300px' : ''}`;
}
function edMobileSheet(k) {
  if (k !== 'props') ED.tab = k;
  const m = openModal(`<div class="mb" style="gap:14px" id="msheet">${k === 'props' ? (ED.sel ? edProps() : '<p class="mu">Tap a clip on the timeline first, then edit it here.</p>') : edPanel()}</div><div class="mf"><button class="btn btn-p" data-close>Done</button></div>`);
  m.el.addEventListener('click', e => { if (e.target.closest('[data-ed]')) { edClick(e); if (/^add|autocap|capstyle/.test(e.target.closest('[data-ed]').dataset.ed)) m.close(); } });
}
function openExport() {
  let res = '1080', preset = 'YouTube Shorts';
  const m = openModal(`${mHead('Export video', 'Rendered right in your browser — no upload needed.')}<div class="mb" data-body>
    <div class="fld"><span class="lbl">Preset</span><div class="seg b" data-g="preset">${['YouTube Shorts', 'Instagram Reels', 'Custom Export'].map((p, i) => `<button class="${i ? '' : 'on'}" data-k="${p}">${p}</button>`).join('')}</div></div>
    <div class="fld"><span class="lbl">Resolution</span><div class="col" style="gap:8px" data-g="res">${[['1080', 'Full HD', '1080 × 1920'], ['1440', '2K Quad HD', '1440 × 2560'], ['2160', '4K Ultra HD', '2160 × 3840']].map(([k, l, d], i) => `<button class="vopt ${i ? '' : 'on'}" data-k="${k}" style="border-color:var(--ln)"><span class="grow"><b>${l}</b><small>${d}</small></span>${i === 2 ? '<span class="badge ac">Elite</span>' : ''}</button>`).join('')}</div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><span class="badge">MP4 · H.264</span><span class="badge">Opus audio</span><span class="badge">30 fps</span><span class="badge">${fmtDur(edTotal())}</span></div>
  </div><div class="mf" data-foot><button class="btn" data-close>Cancel</button><button class="btn btn-p" data-go2>${ic('download')}Export</button></div>`);
  m.el.querySelector('[data-g=preset]').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; preset = b.dataset.k; $$('[data-g=preset] button', m.el).forEach(x => x.classList.toggle('on', x === b)); };
  m.el.querySelector('[data-g=res]').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; res = b.dataset.k; $$('[data-g=res] button', m.el).forEach(x => x.classList.toggle('on', x === b)); };
  m.el.querySelector('[data-go2]').onclick = async () => {
    const body = m.el.querySelector('[data-body]'), foot = m.el.querySelector('[data-foot]');
    body.innerHTML = `<div class="col" style="align-items:center;gap:18px;padding:10px 0"><div class="tile ar-916" style="width:130px"><img src="${src(ED.tracks.v[0]?.poster)}" alt=""><div class="gen" style="position:absolute;inset:0;display:grid;place-items:center;background:rgba(7,7,10,.6);z-index:2"><b class="num" data-p style="font-family:var(--fd);font-size:28px">0%</b></div></div><div class="plist" style="width:100%">${['Preparing timeline', 'Encoding video frames', 'Mixing audio', 'Finalizing MP4'].map((s, i) => `<div class="pi" data-pi="${i}"><span class="pd"></span>${s}</div>`).join('')}</div></div>`;
    foot.innerHTML = `<button class="btn" data-close>Run in background</button>`;
    await simulate(3800, p => { const el = body.querySelector('[data-p]'); if (!el) return; el.textContent = Math.round(p * 100) + '%'; const cur = Math.min(3, Math.floor(p * 4)); $$('[data-pi]', body).forEach((x, i) => { x.className = 'pi ' + (i < cur || p >= 1 ? 'ok' : i === cur ? 'run' : ''); x.querySelector('.pd').innerHTML = (i < cur || p >= 1) ? ic('check') : ''; }); });
    ED.p.rendered = true; ED.p.dur = Math.round(edTotal()); save();
    if (!m.el.isConnected) return toast(`${esc(ED.p.name)}.mp4 is ready`, 'ok', { label: 'Download', fn: () => toast('Downloading…', 'info') });
    body.innerHTML = `<div class="col" style="align-items:center;gap:14px;text-align:center;padding:10px 0"><div class="done-ic"><svg class="ic" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor"/></svg></div><h3 style="font-size:22px">Your video is ready</h3><p class="mu">${esc(ED.p.name)}.mp4 · ${{ 1080: 'Full HD', 1440: '2K', 2160: '4K' }[res]} · ${preset}</p></div>`;
    foot.innerHTML = `<button class="btn" data-dl>${ic('download')}Download</button><button class="btn btn-p" data-pub>${ic('share-2')}Publish & get link</button>`;
    foot.querySelector('[data-dl]').onclick = () => toast('Downloading MP4…', 'info');
    foot.querySelector('[data-pub]').onclick = () => { const p = { id: uid(), title: ED.p.name, poster: ED.tracks.v[0]?.poster, vid: ED.tracks.v[0]?.vid, views: 0, token: uid() + '-' + ED.p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24), created: Date.now() }; S.published.unshift(p); save(); m.close(); shareModal(p); };
  };
}
