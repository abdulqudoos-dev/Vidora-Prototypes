/* Vidora redesign — data, state and small helpers. Everything is simulated in the browser. */
const IMG = window.IMG || {}, M = window.MEDIA || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const src = k => !k ? '' : (/^(data|blob|https?):/.test(k) ? k : (M[k] || IMG[k] || ''));
const uid = () => Math.random().toString(36).slice(2, 9);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt = n => Number(n).toLocaleString('en-US');
const isMobile = () => matchMedia('(max-width:760px)').matches;
const ago = t => { const s = (Date.now() - t) / 1000; if (s < 60) return 'Just now'; if (s < 3600) return `${Math.floor(s / 60)}m ago`; if (s < 86400) return `${Math.floor(s / 3600)}h ago`; const d = Math.floor(s / 86400); return d === 1 ? 'Yesterday' : d < 7 ? `${d} days ago` : new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const H = 3600e3, D = 24 * H, NOW = Date.now();

document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="lg1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7c3aed"/><stop offset=".55" stop-color="#a855f7"/><stop offset="1" stop-color="#3ee0ff"/></linearGradient></defs></svg>');
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="url(#lg1)"><rect x="11" y="2" width="6" height="6" rx="1.4"/><rect x="18" y="2" width="5" height="5" rx="1.2" opacity=".55"/><rect x="2" y="11" width="6" height="6" rx="1.4" opacity=".8"/><rect x="2" y="19" width="6" height="6" rx="1.4" opacity=".55"/><rect x="11" y="24" width="6" height="6" rx="1.4" opacity=".8"/><rect x="24" y="11" width="6" height="10" rx="1.6"/><path d="M11 10.5c0-1.3 1.4-2.1 2.5-1.4l9 5.5c1.1.7 1.1 2.2 0 2.9l-9 5.5c-1.1.7-2.5-.1-2.5-1.4z"/></g></svg>`;
const logo = (cls = '') => `<span class="logo ${cls}">${LOGO}<span class="wm"><b>Vid</b><span>ora</span></span></span>`;

/* ---------- catalogue (mirrors usevidora.com) ---------- */
const TEMPLATES = [
  { id: 'stadium', kind: 'Portrait', name: 'Stadium Fan', short: 'Live football broadcast crowd shot', desc: 'You, courtside in a live football broadcast crowd — upload your photo to star in it.', img: 'football', tool: 'image', uses: '18.2k', prompt: 'Candid broadcast camera shot of me in the stands of a packed football stadium, night match, floodlights, team scarves, shallow depth of field, live TV look' },
  { id: 'ski', kind: 'Portrait', name: 'Ski Campaign', short: 'Luxury snow-sports iPhone campaign', desc: 'You in a luxury snow-sports iPhone campaign — upload your photo to star in it.', img: 'ski', tool: 'image', uses: '12.9k', prompt: 'Luxury ski campaign selfie on a sunny alpine slope, orange down jacket, mirrored goggles on helmet, chairlift and snowy pines behind, crisp iPhone photo' },
  { id: 'noir', kind: 'Portrait', name: 'Noir Thriller', short: 'Cinematic suit-in-the-rain poster', desc: 'You as the lead of a cinematic suit-in-the-rain poster — upload your photo to star in it.', img: 'noir', tool: 'image', uses: '9.4k', prompt: 'Cinematic noir thriller poster, me in a black suit walking through heavy rain at night, red and teal bokeh city lights, anamorphic, moody' },
  { id: 'cyber', kind: 'Portrait', name: 'Cyberpunk Poster', short: 'Neo-futuristic engraving magazine art', desc: 'You on a neo-futuristic Tokyo magazine cover — upload your photo to star in it.', img: 'cyberpunk', tool: 'image', uses: '15.7k', prompt: 'Neo-futuristic Tokyo magazine cover, me in a techwear jacket, bold red kanji, halftone engraving texture, editorial layout' },
  { id: 'collage', kind: 'Portrait', name: 'Gen Z Collage', short: 'Magazine-cutout Instagram collage', desc: 'You as the main character of a magazine-cutout collage — upload your photo to star in it.', img: 'collage', tool: 'image', uses: '21.3k', prompt: 'Gen Z magazine cutout collage with me as the main character, stickers, handwritten notes, flowers, Y2K pink accents, scrapbook texture' },
  { id: 'ugc', kind: 'Cinematic', name: 'UGC Selfie Vlog', short: 'A talking selfie vlog that speaks your script', desc: 'Turn your photo into an authentic handheld UGC selfie vlog — bring any photo to animate it.', img: 'ugc-vlog', vid: 'ugc-vlog_v', tool: 'video', uses: '31.0k', prompt: 'Handheld selfie vlog, natural daylight in a cosy bedroom, subtle camera shake, talking to camera' },
  { id: 'chase', kind: 'Cinematic', name: 'Action Chase', short: 'Fast forward-tracking action-film shot', desc: 'A fast forward-tracking action-film shot — bring any photo to animate it.', img: 'action-chase', vid: 'action-chase_v', tool: 'video', uses: '7.8k', prompt: 'Fast forward-tracking action film shot, subject sprinting down a golden-hour city street, motion blur, dynamic camera' },
  { id: 'orbit', kind: 'Cinematic', name: 'Hero Orbit', short: 'Epic 360° reveal around your subject', desc: 'An epic 360° reveal around your subject — bring any photo to animate it.', img: 'hero-orbit', vid: 'hero-orbit_v', tool: 'video', uses: '11.5k', prompt: 'Epic 360 degree orbit around the subject in a neon rain-soaked alley, cinematic reveal' },
  { id: 'spin', kind: 'Cinematic', name: 'Product Spin', short: 'Premium ad-grade product showcase', desc: 'A premium ad-grade product showcase spin — bring any photo to animate it.', img: 'product-spin', vid: 'product-spin_v', tool: 'video', uses: '6.1k', prompt: 'Premium product turntable spin on a white plinth, soft studio light, ad-grade showcase' },
  { id: 'arc', kind: 'Cinematic', name: 'Cinematic Arc', short: 'Moody arcing reveal with film flares', desc: 'A moody arcing reveal with film flares — bring any photo to animate it.', img: 'cinematic-arc', vid: 'cinematic-arc_v', tool: 'video', uses: '8.7k', prompt: 'Moody arcing camera move around the subject, warm film flares, shallow depth of field' }
];
const TPL = id => TEMPLATES.find(t => t.id === id);

const TOOLS = [
  { id: 'overview', label: 'Home', icon: 'layout-dashboard', group: 'main' },
  { id: 'assistant', label: 'My Assistant', full: 'Your Assistant', short: 'Assistant', hint: 'Brainstorm concepts & scripts', icon: 'bot', group: 'create', step: 1, c: 'rgba(62,224,255,.12)', cc: '#3ee0ff' },
  { id: 'identity', label: 'Create Your Identity', short: 'Identity', hint: 'Train custom characters & faces', icon: 'scan-face', group: 'create', step: 2, c: 'rgba(255,122,182,.12)', cc: '#ff8fc3' },
  { id: 'image', label: 'Bring To Life (Image)', short: 'Image', hint: 'Generate premium custom images', icon: 'image', group: 'create', step: 3, c: 'rgba(151,88,255,.16)', cc: '#b38bff' },
  { id: 'video', label: 'Bring To Life (Video)', short: 'Video', hint: 'Animate pictures into high-end clips', icon: 'clapperboard', group: 'create', step: 4, c: 'rgba(255,181,71,.12)', cc: '#ffc46b' },
  { id: 'voice', label: 'Give It A Voice', short: 'Voice', hint: 'Add studio-grade voiceovers', icon: 'audio-lines', group: 'create', step: 5, c: 'rgba(61,220,151,.12)', cc: '#5fe3a8' },
  { id: 'editor', label: 'Editing Studio', short: 'Studio', hint: 'Cut, caption and export', icon: 'film', group: 'create', c: 'rgba(120,140,255,.14)', cc: '#9fb0ff' },
  { id: 'subscriptions', label: 'Subscriptions', icon: 'gem', group: 'account' },
  { id: 'history', label: 'History', icon: 'history', group: 'account' },
  { id: 'settings', label: 'Account settings', short: 'Settings', icon: 'settings', group: 'account' }
];
const TOOL = id => TOOLS.find(t => t.id === id);

const BUILTIN_VOICES = [
  { id: 'rachel', name: 'Rachel', tone: 'Calm · narration', g: 'linear-gradient(135deg,#9758ff,#3ee0ff)' },
  { id: 'adam', name: 'Adam', tone: 'Deep · confident', g: 'linear-gradient(135deg,#3b82f6,#22d3ee)' },
  { id: 'bella', name: 'Bella', tone: 'Warm · friendly', g: 'linear-gradient(135deg,#ff7ab6,#ffb547)' },
  { id: 'antoni', name: 'Antoni', tone: 'Crisp · ad read', g: 'linear-gradient(135deg,#22c55e,#3ee0ff)' },
  { id: 'elli', name: 'Elli', tone: 'Bright · youthful', g: 'linear-gradient(135deg,#f472b6,#a855f7)' },
  { id: 'josh', name: 'Josh', tone: 'Gravelly · trailer', g: 'linear-gradient(135deg,#f97316,#ef4444)' },
  { id: 'domi', name: 'Domi', tone: 'Energetic · social', g: 'linear-gradient(135deg,#eab308,#f97316)' },
  { id: 'sam', name: 'Sam', tone: 'Raspy · storyteller', g: 'linear-gradient(135deg,#64748b,#9758ff)' }
];
const COST = { image: 10, video5: 60, video10: 110, talking: 90, voice: 5, music: 15, sfx: 4 };
const PLANS = [
  { id: 'creator', name: 'Creator', price: '39.99', coins: 600, icon: 'sparkles', desc: 'For creators and business owners who are ready to show up consistently.', feats: ['600 Creator Coins every month', 'Turn ideas into content in minutes', 'Create professional photos & marketing videos', 'Create talking videos in your own voice', 'Your own 24/7 Creator Assistant', 'Commercial use included'] },
  { id: 'growth', name: 'Business Growth', price: '129', coins: 2500, icon: 'rocket', pop: true, desc: 'For businesses that are ready to grow faster through consistent marketing.', feats: ['2,500 Creator Coins every month', 'Everything in Creator, plus:', 'Significantly more content every month', 'Build complete marketing campaigns faster', 'Produce more talking videos', 'Enough content for weeks instead of days'] },
  { id: 'elite', name: 'Elite', price: '239', coins: 6000, icon: 'crown', desc: 'For businesses that want the power of a full creative team without the payroll.', feats: ['6,000 Creator Coins every month', 'Everything in Business Growth, plus:', 'Your highest volume of content', 'Power multiple brands or campaigns', 'More premium & talking videos', 'Maximum creative freedom'] }
];
const BOOST_TIERS = [{ min: 10, max: 49, bonus: 0 }, { min: 50, max: 99, bonus: 10 }, { min: 100, max: 249, bonus: 15 }, { min: 250, max: 500, bonus: 25 }];

/* ---------- seed library ---------- */
function seed() {
  return {
    authed: false,
    user: { name: 'Maya Chen', first: 'Maya', email: 'maya@northlight.studio', username: 'mayacreates', avatar: 's4', plan: 'growth', coins: 1840, joined: NOW - 64 * D },
    liked: [],
    refs: [
      { id: 'r1', name: 'Me', img: 's4', status: 'ready', created: NOW - 12 * D },
      { id: 'r2', name: 'Kai', img: 'kai', status: 'ready', created: NOW - 6 * D },
      { id: 'r3', name: 'Nova', img: 'nova', status: 'training', p: 64, created: NOW - 2 * H }
    ],
    voices: [
      { id: 'cv1', name: 'My Voice', dur: '0:34', created: NOW - 9 * D, g: 'linear-gradient(135deg,#9758ff,#ff7ab6)' },
      { id: 'cv2', name: 'Narrator', dur: '0:41', created: NOW - 20 * D, g: 'linear-gradient(135deg,#3ee0ff,#3ddc97)' }
    ],
    images: [
      { id: 'i1', src: 'noir', prompt: TPL('noir').prompt, ratio: '9:16', created: NOW - 40 * 60e3, tpl: 'noir', ref: 'r2', seed: 48213 },
      { id: 'i2', src: 'hero1', prompt: 'Rain-soaked Tokyo street at night, me in a black techwear jacket with glowing piping, neon reflections, anamorphic flare', ratio: '9:16', created: NOW - 3 * H, ref: 'r1', seed: 90122 },
      { id: 'i3', src: 'perfume', prompt: 'Luxury violet perfume bottle on black marble, swirling lilac smoke, product hero shot', ratio: '1:1', created: NOW - 5 * H, seed: 11873 },
      { id: 'i4', src: 'cyberpunk', prompt: TPL('cyber').prompt, ratio: '9:16', created: NOW - 9 * H, tpl: 'cyber', ref: 'r1', seed: 31120 },
      { id: 'i5', src: 'chrome', prompt: 'Editorial fashion portrait, liquid chrome gown, deep violet studio backdrop, high-key rim light', ratio: '9:16', created: NOW - 1.2 * D, seed: 7781 },
      { id: 'i6', src: 'astro', prompt: 'Lone astronaut walking across a lavender dune under a giant moon, monoliths, cinematic wide', ratio: '16:9', created: NOW - 1.6 * D, seed: 55120 },
      { id: 'i7', src: 'ski', prompt: TPL('ski').prompt, ratio: '9:16', created: NOW - 2 * D, tpl: 'ski', ref: 'r1', seed: 66510 },
      { id: 'i8', src: 'jelly', prompt: 'Glowing jellyfish drifting above a calm violet sea at dusk, dreamy, soft light', ratio: '9:16', created: NOW - 3 * D, seed: 20991 },
      { id: 'i9', src: 'car', prompt: 'Black sports car on wet asphalt, magenta light trails, dusk, low angle', ratio: '16:9', created: NOW - 4 * D, seed: 81003 },
      { id: 'i10', src: 'collage', prompt: TPL('collage').prompt, ratio: '9:16', created: NOW - 5 * D, tpl: 'collage', ref: 'r1', seed: 44410 },
      { id: 'i11', src: 'forest', prompt: 'Ancient enchanted forest, god rays through the canopy, floating fireflies', ratio: '16:9', created: NOW - 6 * D, seed: 31337 },
      { id: 'i12', src: 'nova', prompt: 'Moody studio portrait, sheer black top, soft violet key light, shallow depth of field', ratio: '9:16', created: NOW - 8 * D, ref: 'r3', seed: 12045 }
    ],
    videos: [
      { id: 'v1', poster: 'ugc-vlog', vid: 'ugc-vlog_v', prompt: 'Handheld selfie vlog: “Okay, three things I wish I knew before launching my brand…”', mode: 'talking', dur: 12, ratio: '9:16', created: NOW - 2 * H, voice: 'cv1', tpl: 'ugc' },
      { id: 'v2', poster: 'hero-orbit', vid: 'hero-orbit_v', prompt: TPL('orbit').prompt, mode: 'cinematic', dur: 5, ratio: '9:16', created: NOW - 7 * H, tpl: 'orbit' },
      { id: 'v3', poster: 'product-spin', vid: 'product-spin_v', prompt: TPL('spin').prompt, mode: 'cinematic', dur: 5, ratio: '9:16', created: NOW - 1.1 * D, tpl: 'spin' },
      { id: 'v4', poster: 'action-chase', vid: 'action-chase_v', prompt: TPL('chase').prompt, mode: 'cinematic', dur: 5, ratio: '9:16', created: NOW - 2.4 * D, tpl: 'chase' },
      { id: 'v5', poster: 'cinematic-arc', vid: 'cinematic-arc_v', prompt: TPL('arc').prompt, mode: 'cinematic', dur: 5, ratio: '9:16', created: NOW - 4 * D, tpl: 'arc' }
    ],
    audio: [
      { id: 'a1', title: 'Launch day voiceover', kind: 'voice', voice: 'cv1', dur: 18, text: 'Three things I wish I knew before launching my brand. Number one: your first customers are your best marketers.', created: NOW - 2.5 * H },
      { id: 'a2', title: 'Lo-fi bed, warm keys', kind: 'music', voice: null, dur: 30, text: 'Warm lo-fi beat with soft Rhodes keys, vinyl crackle, 82 BPM', created: NOW - 1 * D },
      { id: 'a3', title: 'Product spin narration', kind: 'voice', voice: 'rachel', dur: 9, text: 'Crafted for every step. Meet the Aero One — light, clean, unmistakably you.', created: NOW - 2 * D }
    ],
    projects: [
      { id: 'p1', name: 'Brand launch reel', cover: 'ugc-vlog', updated: NOW - 25 * 60e3, dur: 22, rendered: true },
      { id: 'p2', name: 'Aero One — product ad', cover: 'product-spin', updated: NOW - 1 * D, dur: 15, rendered: true },
      { id: 'p3', name: 'Night city teaser', cover: 'hero-orbit', updated: NOW - 3 * D, dur: 30 }
    ],
    published: [
      { id: 'pub1', title: 'Brand launch reel', poster: 'ugc-vlog', vid: 'ugc-vlog_v', views: 1284, token: 'k8f2-brand-launch', created: NOW - 20 * H },
      { id: 'pub2', title: 'Aero One — product ad', poster: 'product-spin', vid: 'product-spin_v', views: 392, token: 'q1x9-aero-one', created: NOW - 2 * D }
    ],
    chats: [
      { id: 'c1', title: 'Spring launch content plan', when: NOW - 1 * D },
      { id: 'c2', title: 'Hooks for a skincare UGC ad', when: NOW - 3 * D },
      { id: 'c3', title: 'Noir poster series ideas', when: NOW - 8 * D }
    ],
    extraHistory: [
      { id: 'h-f1', service: 'video', prompt: 'Slow dolly-in on a ceramic coffee cup, steam rising, morning light', status: 'failed', credits: 0, created: NOW - 5 * H, poster: 'perfume' },
      { id: 'h-p1', service: 'image', prompt: 'Portrait of Nova in a sunflower field, golden hour, film grain', status: 'processing', credits: 10, created: NOW - 4 * 60e3, poster: 'nova' }
    ],
    notif: 2
  };
}

const KEY = 'vidora-redesign:v1';
let S;
try { S = Object.assign(seed(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch (e) { S = seed(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S, (k, v) => (typeof v === 'string' && v.startsWith('data:') && v.length > 2e5) ? undefined : v)); } catch (e) { /* storage unavailable */ } }
function resetDemo() { const a = S.authed; S = seed(); S.authed = a; save(); }

const plan = () => PLANS.find(p => p.id === S.user.plan) || PLANS[0];
const refById = id => S.refs.find(r => r.id === id);
const voiceById = id => S.voices.find(v => v.id === id) || BUILTIN_VOICES.find(v => v.id === id);
function spend(n, what) {
  if (S.user.coins < n) { openLowCoins(n); return false; }
  S.user.coins -= n; save(); updateCoins(); return true;
}
function updateCoins() {
  $$('[data-coins]').forEach(e => e.textContent = fmt(S.user.coins));
  $$('[data-coinbar]').forEach(e => e.style.width = Math.min(100, S.user.coins / plan().coins * 100) + '%');
}

/* history is derived from the library so everything stays in sync */
function historyRows() {
  const rows = [];
  S.images.forEach(i => rows.push({ id: i.id, service: 'image', prompt: i.prompt, status: 'completed', credits: COST.image, created: i.created, poster: i.src, ref: i }));
  S.videos.forEach(v => rows.push({ id: v.id, service: 'video', prompt: v.prompt, status: v.status || 'completed', credits: v.mode === 'talking' ? COST.talking : (v.dur > 5 ? COST.video10 : COST.video5), created: v.created, poster: v.poster, ref: v }));
  S.audio.forEach(a => rows.push({ id: a.id, service: 'voice', prompt: a.text, status: 'completed', credits: a.kind === 'music' ? COST.music : COST.voice, created: a.created, poster: null, ref: a }));
  S.extraHistory.forEach(h => rows.push(h));
  return rows.sort((a, b) => b.created - a.created);
}
const SERVICE = { image: { label: 'Image Generation', icon: 'image' }, video: { label: 'Video Generation', icon: 'clapperboard' }, voice: { label: 'VoiceSync AI', icon: 'audio-lines' } };
