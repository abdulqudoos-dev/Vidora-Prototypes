/* Public pages: explore feed, auth flow, share page, 404. */
let feedFilter = 'All', feedIdx = 0, authCtx = { email: '', flow: 'signup' };

function feedList() { return feedFilter === 'All' ? TEMPLATES : TEMPLATES.filter(t => t.kind === feedFilter); }

function pageFeed() {
  const list = feedList(); feedIdx = Math.min(feedIdx, list.length - 1);
  const counts = { All: TEMPLATES.length, Portrait: 5, Cinematic: 5 };
  const liked = new Set(S.liked);
  const slide = (t, i) => `<section class="slide" data-ix="${i}" aria-label="${esc(t.name)}">
    <div class="reel">
      <img src="${src(t.img)}" alt="${esc(t.name)} preview" ${i > 1 ? 'loading="lazy"' : ''}>
      ${t.vid ? `<video muted loop playsinline preload="none" data-src="${t.vid}"></video><div class="prog"><i></i></div><button class="ib mute" data-act="mute" aria-label="Sound">${ic('volume-x')}</button>` : ''}
      <div class="meta">
        <div class="tags"><span class="badge">${ic(t.kind === 'Portrait' ? 'image' : 'clapperboard', 'sm')}${t.kind}</span><span class="badge">${ic('flame', 'sm')}${t.uses} made</span></div>
        <h2>${esc(t.name)}</h2>
        <p>${esc(t.desc)}</p>
      </div>
      <div class="acts">
        <button class="act ${liked.has(t.id) ? 'liked' : ''}" data-act="like" data-id="${t.id}"><span class="b">${ic('heart')}</span><span>${liked.has(t.id) ? 'Saved' : 'Save'}</span></button>
        <button class="act" data-act="share-tpl" data-id="${t.id}"><span class="b">${ic('share-2')}</span><span>Share</span></button>
        <button class="act cr" data-act="create-tpl" data-id="${t.id}"><span class="b">${ic('wand-sparkles', 'lg')}</span><span>Create</span></button>
      </div>
    </div>
  </section>`;
  return `<div class="pub">
    <div class="pub-top">
      <button class="ib hide-d" data-act="drawer" aria-label="Menu" style="color:#fff">${ic('menu', 'lg')}</button>
      <a href="#/" class="hide-d">${logo()}</a>
      <div class="grow"></div>
      ${S.authed ? `<button class="btn btn-sm btn-w" data-go="/dashboard">${ic('layout-dashboard')}Dashboard</button>` : `<button class="btn btn-sm btn-w" data-go="/signup">Sign up free</button>`}
    </div>
    <div class="ex">
      <aside class="ex-side">
        <a href="#/">${logo()}</a>
        <div class="col" style="gap:14px">
          <h1>Star in <span class="grad-tx">anything.</span></h1>
          <p>Pick a look, upload one photo and Vidora puts you in the scene — then animates it, gives it a voice and publishes it everywhere.</p>
        </div>
        <nav class="ex-nav" aria-label="Templates">
          ${[['All', 'layout-template', 'All templates'], ['Portrait', 'image', 'Portrait'], ['Cinematic', 'clapperboard', 'Cinematic']].map(([k, i, l]) => `<button class="${feedFilter === k ? 'on' : ''}" data-act="filter" data-f="${k}">${ic(i)}${l}<span class="n">${counts[k]}</span></button>`).join('')}
        </nav>
        <div class="foot">
          ${S.authed ? `<div class="card"><div class="row" style="margin-bottom:12px">${avatar()}<div><b style="font-size:14px">Welcome back!</b><div class="mu" style="font-size:12.5px">${esc(S.user.name)}</div></div></div><button class="btn btn-p btn-b" data-go="/dashboard">Go to Dashboard ${ic('arrow-right')}</button></div>`
      : `<div class="card"><p class="mu" style="font-size:13.5px;margin-bottom:14px">Create an account to save presets, use voice cloning, and generate videos without watermarks.</p><div class="col" style="gap:8px"><button class="btn btn-p btn-b" data-go="/signup">Sign Up Free</button><button class="btn btn-b" data-go="/login">Sign In</button></div></div>`}
        </div>
      </aside>
      <main class="feed" id="feed">${list.map(slide).join('')}</main>
      <aside class="ex-info" id="exInfo"></aside>
    </div>
    <div class="feed-dots" id="dots">${list.map((_, i) => `<i class="${i === feedIdx ? 'on' : ''}"></i>`).join('')}</div>
  </div>`;
}

function infoPanel(t) {
  const more = TEMPLATES.filter(x => x.kind === t.kind && x.id !== t.id).slice(0, 3);
  return `<div class="col" style="gap:10px;animation:rise .45s var(--e) both" key="${t.id}">
      <span class="eyebrow">${t.kind} template</span>
      <h3>${esc(t.name)}</h3>
      <p class="mu" style="font-size:14px">${esc(t.short)}. ${t.kind === 'Portrait' ? 'Upload your photo to star in it.' : 'Bring any photo to animate it.'}</p>
    </div>
    <button class="btn btn-p btn-lg btn-b" data-act="create-tpl" data-id="${t.id}">${ic('wand-sparkles')}Create with this look</button>
    <div class="card pad" style="padding:6px 18px">
      <div class="steps">
        <div class="step"><span class="k">1</span><div><b>${t.kind === 'Portrait' ? 'Upload one photo' : 'Bring any photo'}</b><span>A clear, front-facing shot works best.</span></div></div>
        <div class="step"><span class="k">2</span><div><b>${t.kind === 'Portrait' ? 'We put you in the scene' : 'We add the camera move'}</b><span>${t.kind === 'Portrait' ? 'Your face stays consistent with Character Lock.' : '5 or 10 second cinematic clip, with native audio.'}</span></div></div>
        <div class="step"><span class="k">3</span><div><b>Edit, voice & publish</b><span>Add captions and a voiceover, then share a link.</span></div></div>
      </div>
    </div>
    <div class="col" style="gap:12px"><div class="row between"><b style="font-size:14px">More ${t.kind.toLowerCase()} looks</b><span class="mu2" style="font-size:12px">${t.uses} made this week</span></div>
      <div class="mini-grid">${more.map(m => `<button class="tile ar-916" data-act="jump" data-id="${m.id}" aria-label="${esc(m.name)}"><img src="${src(m.img)}" alt=""><div class="ov"></div><span class="tl" style="font-size:11px">${esc(m.name)}</span></button>`).join('')}</div>
    </div>`;
}

function mountFeed() {
  const feed = $('#feed'); if (!feed) return;
  const list = feedList();
  const setActive = i => {
    feedIdx = i;
    $$('#dots i').forEach((d, j) => d.classList.toggle('on', j === i));
    const info = $('#exInfo'); if (info) info.innerHTML = infoPanel(list[i]);
    $$('.slide', feed).forEach((s, j) => {
      const v = s.querySelector('video'); if (!v) return;
      if (j === i) {
        if (!v.src) v.src = src(v.dataset.src);
        v.play().then(() => v.classList.add('on')).catch(() => { });
      } else { v.pause(); }
    });
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) setActive(+e.target.dataset.ix); }), { root: feed, threshold: [.6] });
  $$('.slide', feed).forEach(s => io.observe(s));
  $$('.slide video', feed).forEach(v => v.addEventListener('timeupdate', () => { const p = v.closest('.reel').querySelector('.prog i'); if (p && v.duration) p.style.width = (v.currentTime / v.duration * 100) + '%'; }));
  if (feedIdx) feed.children[feedIdx]?.scrollIntoView({ block: 'center' });
  setActive(feedIdx);
  hideOnDesktop();
}
function hideOnDesktop() { $$('.hide-d').forEach(e => e.style.display = isMobile() ? '' : 'none'); }
function feedStep(d) { const feed = $('#feed'); if (!feed) return; const n = Math.max(0, Math.min(feedList().length - 1, feedIdx + d)); feed.children[n].scrollIntoView({ behavior: 'smooth', block: 'center' }); }

function openDrawer() {
  const s = document.createElement('div'); s.className = 'scrim'; s.style.placeItems = 'stretch'; s.style.padding = '0';
  s.innerHTML = `<div class="drawer" role="dialog" aria-label="Menu">
    <div class="row between">${logo()}<button class="ib" data-x aria-label="Close">${ic('x')}</button></div>
    ${S.authed ? `<div class="card pad"><div class="row" style="margin-bottom:14px">${avatar()}<div><b>Welcome back!</b><div class="mu" style="font-size:13px">${esc(S.user.email)}</div></div></div><button class="btn btn-p btn-b" data-go="/dashboard">Go to Dashboard</button></div>`
      : `<p class="mu" style="font-size:14px">Create an account to save presets, use voice cloning, and generate videos without watermarks.</p><div class="col" style="gap:10px"><button class="btn btn-lg btn-b" data-go="/login">Sign In</button><button class="btn btn-p btn-lg btn-b" data-go="/signup">Sign Up Free</button></div>`}
    <div class="hr"></div>
    <div class="ex-nav">${[['All', 'layout-template', 'All templates'], ['Portrait', 'image', 'Portrait'], ['Cinematic', 'clapperboard', 'Cinematic']].map(([k, i, l]) => `<button class="${feedFilter === k ? 'on' : ''}" data-f="${k}">${ic(i)}${l}</button>`).join('')}</div>
    <div style="margin-top:auto" class="mu2"><small>Vidora — turn ideas into videos</small></div>
  </div>`;
  const close = () => { s.classList.add('out'); setTimeout(() => s.remove(), 200); };
  s.onclick = e => { if (e.target === s || e.target.closest('[data-x]') || e.target.closest('[data-go]')) close(); const f = e.target.closest('[data-f]'); if (f) { feedFilter = f.dataset.f; feedIdx = 0; close(); render(); } };
  layer().appendChild(s);
}

function openTplSheet(t) {
  if (S.authed) return go(`/dashboard/${t.tool}/new?tpl=${t.id}`);
  let photo = null;
  const m = openModal(`${mHead(`Star in ${esc(t.name)}`, esc(t.desc))}
    <div class="mb">
      <div class="row" style="gap:14px;align-items:stretch">
        <div class="tile ar-916" style="width:120px;flex:none"><img src="${src(t.img)}" alt=""></div>
        <div class="col grow" style="gap:10px">
          <button class="drop" data-up style="flex:1"><span class="di">${ic('upload')}</span><span><b>Upload your photo</b><small>A clear, front-facing photo works best. It stays in your browser.</small></span></button>
          <button class="btn btn-sm btn-g" data-sample style="align-self:flex-start">${ic('sparkles')}Use a sample photo</button>
        </div>
      </div>
      <div class="tip">${ic('lightbulb')}<div><b>Free account</b>Sign up to generate — your first results are on us, with no watermark on paid plans.</div></div>
    </div>
    <div class="mf"><button class="btn" data-go="/login">I have an account</button><button class="btn btn-p" data-go="/signup">Sign up free to create ${ic('arrow-right')}</button></div>`);
  const setP = p => { photo = p; const d = m.el.querySelector('.drop'); d.classList.add('has'); d.querySelector('.di').innerHTML = `<img src="${p}" alt="">`; d.querySelector('b').textContent = 'Looking good!'; d.querySelector('small').textContent = 'We’ll use this after you sign up.'; };
  m.el.querySelector('[data-up]').onclick = async () => { const f = await pickFile(); f && setP(f.url); };
  m.el.querySelector('[data-sample]').onclick = () => setP(src('s4'));
  m.el.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { authCtx.tpl = t.id; m.close(); }));
}

/* ---------- auth ---------- */
const ART = ['football', 'noir', 'ugc-vlog', 'cyberpunk', 'ski', 'hero-orbit', 'collage', 'action-chase', 'cinematic-arc', 'product-spin', 'hero1', 'chrome'];
function authShell(inner, { top = '' } = {}) {
  const col = k => `<div class="colm">${[...k, ...k].map(x => `<img src="${src(x)}" alt="" loading="lazy">`).join('')}</div>`;
  return `<div class="auth">
    <div class="auth-art" aria-hidden="true">
      <div class="cols">${col(ART.slice(0, 4))}${col(ART.slice(4, 8))}${col(ART.slice(8, 12))}</div>
      <a href="#/" class="logo-link">${logo()}</a>
      <div class="cap">
        <h2>Turn ideas into<br><span class="grad-tx">videos.</span></h2>
        <p>Put yourself in the picture, bring it to life, give it a voice and publish everywhere — all in one studio.</p>
        <div class="quotes">${['Persona-locked faces', 'Talking avatars', 'Voice cloning', 'One-click publish'].map(q => `<span class="badge" style="background:rgba(255,255,255,.1);backdrop-filter:blur(10px);height:30px;padding:0 12px">${ic('check', 'sm')}${q}</span>`).join('')}</div>
      </div>
    </div>
    <div class="auth-main">
      <div class="top"><a href="#/" class="row mu" style="font-size:13.5px;font-weight:550">${ic('arrow-left', 'sm')}Explore templates</a>${top}</div>
      <div class="auth-box"><a href="#/" class="auth-logo">${logo()}</a>${inner}</div>
      <div class="mu2" style="text-align:center;font-size:12px">Prototype · any email and password works</div>
    </div>
  </div>`;
}
const gBtn = label => `<button type="button" class="btn btn-b gbtn" data-act="google"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>${label}</button>`;
const pwField = (name, label, ph, meter = false) => `<div class="fld"><label class="lbl" for="${name}">${label}</label><div class="inp">${ic('lock')}<input class="in" id="${name}" name="${name}" type="password" placeholder="${ph}" autocomplete="${name === 'password' && !meter ? 'current-password' : 'new-password'}" required style="padding-right:48px"><button type="button" class="ib sm" data-act="peek" aria-label="Show password">${ic('eye-off', 'sm')}</button></div>${meter ? '<div class="pw-meter" data-s="0"><i></i><i></i><i></i><i></i></div><span class="hint" data-pwhint>Use 8+ characters with a mix of letters, numbers & symbols.</span>' : ''}</div>`;
const emailField = (v = '') => `<div class="fld"><label class="lbl" for="email">Email address</label><div class="inp">${ic('mail')}<input class="in" id="email" name="email" type="email" placeholder="Enter your email" autocomplete="email" value="${esc(v)}" required autofocus></div></div>`;

function pageLogin() {
  return authShell(`<div><h1>Login to Account</h1></div><p class="sub">Please enter your email and password to continue</p>
    ${gBtn('Continue with Google')}<div class="divider">or</div>
    <form data-form="login" novalidate>${emailField(authCtx.email)}${pwField('password', 'Password', 'Enter your password')}
      <div class="row between"><label class="chk"><input type="checkbox" checked>Remember Password</label><a href="#/forgot-password" style="font-size:13.5px;font-weight:600;color:var(--ac3)">Forgot Password?</a></div>
      <button class="btn btn-p btn-lg btn-b" type="submit"><span>Sign in</span></button>
    </form>
    <p class="mu" style="text-align:center;font-size:14px">Don't have any account? <a href="#/signup" style="color:var(--tx);font-weight:600">Create an Account</a></p>`,
    { top: `<span class="mu" style="font-size:13.5px">New here? <a href="#/signup" style="color:var(--tx);font-weight:600">Sign up</a></span>` });
}
function pageSignup() {
  const t = authCtx.tpl && TPL(authCtx.tpl);
  return authShell(`${t ? `<div class="row" style="gap:12px;padding:10px;border-radius:14px;background:var(--s1);border:1px solid var(--ln)"><img src="${src(t.img)}" style="width:40px;height:52px;border-radius:8px;object-fit:cover" alt=""><div style="font-size:13px"><b>${esc(t.name)}</b><div class="mu">is waiting for you after sign-up</div></div></div>` : ''}
    <div><h1>Create an Account</h1></div><p class="sub">Create your account to start creating with Vidora</p>
    ${gBtn('Sign up with Google')}<div class="divider">or</div>
    <form data-form="signup" novalidate>${emailField(authCtx.email)}${pwField('password', 'Password', 'Create a password', true)}${pwField('confirm', 'Confirm Password', 'Confirm your password')}
      <label class="chk"><input type="checkbox" checked>Remember Password</label>
      <button class="btn btn-p btn-lg btn-b" type="submit"><span>Sign up</span></button>
      <p class="mu2" style="font-size:12px;text-align:center">By signing up you agree to the Terms of Service and Privacy Policy.</p>
    </form>
    <p class="mu" style="text-align:center;font-size:14px">Already have an account? <a href="#/login" style="color:var(--tx);font-weight:600">Sign in</a></p>`,
    { top: `<span class="mu" style="font-size:13.5px">Have an account? <a href="#/login" style="color:var(--tx);font-weight:600">Sign in</a></span>` });
}
function pageForgot() {
  return authShell(`<div class="done-ic mail-ic" style="width:64px;height:64px;border-radius:20px">${ic('key-round', 'lg')}</div>
    <div><h1>Forgot Password?</h1></div><p class="sub">Please enter your email to get a verification code</p>
    <form data-form="forgot" novalidate>${emailField(authCtx.email)}<button class="btn btn-p btn-lg btn-b" type="submit"><span>Send Code</span></button></form>
    <p class="mu" style="text-align:center;font-size:14px">Remembered it? <a href="#/login" style="color:var(--tx);font-weight:600">Sign in</a></p>`);
}
function pageVerify(flow) {
  authCtx.flow = flow;
  return authShell(`<div class="done-ic mail-ic" style="width:64px;height:64px;border-radius:20px">${ic('mail', 'lg')}</div>
    <div><h1>Check your email</h1></div><p class="sub">We sent a 6-digit verification code to <b style="color:var(--tx)">${esc(authCtx.email || 'you@example.com')}</b>. Enter it below to ${flow === 'signup' ? 'verify your account' : 'reset your password'}.</p>
    <form data-form="verify" novalidate><div class="otp">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" maxlength="1" aria-label="Digit ${i + 1}" ${i === 0 ? 'autofocus' : ''}>`).join('')}</div>
      <button class="btn btn-p btn-lg btn-b" type="submit" disabled><span>Verify</span></button>
      <button type="button" class="btn btn-g btn-sm" data-act="demo-code" style="align-self:center">${ic('sparkles')}Fill demo code</button>
    </form>
    <p class="mu" style="text-align:center;font-size:14px">Didn’t get it? <button class="mu" data-act="resend" style="color:var(--tx);font-weight:600" data-left="30">Resend in 0:30</button> · <a href="#/${flow === 'signup' ? 'signup' : 'forgot-password'}" style="color:var(--tx);font-weight:600">Change email</a></p>`);
}
function pageSetPassword() {
  return authShell(`<div class="done-ic mail-ic" style="width:64px;height:64px;border-radius:20px">${ic('shield-check', 'lg')}</div>
    <div><h1>Set a new password</h1></div><p class="sub">Create a new password. Ensure it differs from previous ones for security</p>
    <form data-form="setpw" novalidate>${pwField('password', 'Password', 'Enter new password', true)}${pwField('confirm', 'Confirm Password', 'Confirm new password')}<button class="btn btn-p btn-lg btn-b" type="submit"><span>Reset Password</span></button></form>`);
}
function pageDone(kind) {
  const c = kind === 'pw' ? ['Password Updated Successfully!', 'Your new password has been saved. You can now continue securely.'] : ['Account Created Successfully!', 'Your account has been verified successfully! You can sign in now.'];
  return authShell(`<div class="done-ic" style="align-self:center;margin-bottom:8px"><svg class="ic" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor"/></svg></div>
    <div style="text-align:center"><h1>${c[0]}</h1><p class="mu" style="margin-top:12px;font-size:15px">${c[1]}</p></div>
    <button class="btn btn-p btn-lg btn-b" data-go="/login">Sign in ${ic('arrow-right')}</button>`);
}

function strength(v) { let s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++; return v ? Math.max(1, s) : 0; }

function mountAuth() {
  const f = $('form[data-form]'); if (!f) return;
  const kind = f.dataset.form;
  const pw = f.querySelector('#password'), meter = f.querySelector('.pw-meter');
  if (pw && meter) pw.addEventListener('input', () => { const s = strength(pw.value); meter.dataset.s = s; f.querySelector('[data-pwhint]').textContent = ['Use 8+ characters with a mix of letters, numbers & symbols.', 'Weak — add more characters.', 'Okay — add numbers or symbols.', 'Good password.', 'Strong password.'][s]; });
  if (kind === 'verify') {
    const ins = $$('.otp input', f), btn = f.querySelector('[type=submit]');
    const upd = () => { ins.forEach(i => i.classList.toggle('fill', !!i.value)); btn.disabled = ins.some(i => !i.value); };
    ins.forEach((i, ix) => {
      i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(-1); if (i.value && ins[ix + 1]) ins[ix + 1].focus(); upd(); });
      i.addEventListener('keydown', e => { if (e.key === 'Backspace' && !i.value && ins[ix - 1]) ins[ix - 1].focus(); });
      i.addEventListener('paste', e => { const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!d) return; e.preventDefault(); d.split('').forEach((c, k) => ins[k] && (ins[k].value = c)); upd(); ins[Math.min(5, d.length)].focus(); });
    });
    const rs = $('[data-act=resend]'); let left = 30;
    const tick = setInterval(() => { if (!rs.isConnected) return clearInterval(tick); left--; rs.textContent = left > 0 ? `Resend in 0:${String(left).padStart(2, '0')}` : 'Resend code'; rs.dataset.left = left; }, 1000);
  }
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = f.querySelector('[type=submit]');
    const email = f.querySelector('#email'), conf = f.querySelector('#confirm');
    $$('.in.err', f).forEach(x => x.classList.remove('err')); $$('.hint.err[data-tmp]', f).forEach(x => x.remove());
    const fail = (el, msg) => { el.classList.add('err'); el.closest('.fld').insertAdjacentHTML('beforeend', `<span class="hint err" data-tmp>${msg}</span>`); el.focus(); };
    if (email && !/^\S+@\S+\.\S+$/.test(email.value)) return fail(email, 'Enter a valid email address.');
    if (pw && pw.value.length < (kind === 'login' ? 1 : 8)) return fail(pw, kind === 'login' ? 'Enter your password.' : 'Password must be at least 8 characters.');
    if (conf && conf.value !== pw.value) return fail(conf, 'Passwords don’t match.');
    if (email) authCtx.email = email.value;
    btn.classList.add('busy'); await sleep(900); btn.classList.remove('busy');
    if (kind === 'login') signIn();
    if (kind === 'signup') go('/verify-email-signup');
    if (kind === 'forgot') { toast('Verification code sent', 'info'); go('/verify-email'); }
    if (kind === 'verify') go(authCtx.flow === 'signup' ? '/account-created' : '/set-password');
    if (kind === 'setpw') go('/password-updated');
  });
}
function signIn() {
  S.authed = true; save();
  const t = authCtx.tpl && TPL(authCtx.tpl); authCtx.tpl = null;
  toast(`Welcome back, ${esc(S.user.first)}`);
  go(t ? `/dashboard/${t.tool}/new?tpl=${t.id}` : '/dashboard');
}

/* ---------- share page ---------- */
function pageShare(token) {
  const p = S.published.find(x => x.token === token) || (token === 'demo' ? S.published[0] : null);
  const top = `<div class="share-top"><a href="#/">${logo()}</a><button class="btn btn-p btn-sm" data-go="${S.authed ? '/dashboard' : '/signup'}">${ic('wand-sparkles')}Create your own</button></div>`;
  if (!p) return `<div class="share">${top}<div class="share-body" style="grid-template-columns:1fr"><div class="empty" style="border:0;max-width:440px;margin:auto">
      <div class="ei" style="background:var(--ers);color:var(--er)">${ic('circle-alert', 'lg')}</div><h4 style="font-size:22px;font-family:var(--fd)">This video isn’t available</h4><p>The link may be wrong or the video was unpublished.</p>
      <div class="row" style="margin-top:10px"><button class="btn" data-go="/">${ic('compass')}Explore templates</button><button class="btn btn-p" data-go="${S.authed ? '/dashboard' : '/signup'}">Create your own</button></div></div></div>
    <div class="share-foot">Vidora — turn ideas into videos</div></div>`;
  return `<div class="share"><div class="bgimg" style="background-image:url(${src(p.poster)})"></div>${top}
    <div class="share-body">
      <div class="reel"><img src="${src(p.poster)}" alt=""><video src="${src(p.vid)}" muted loop playsinline autoplay class="on"></video><div class="prog"><i></i></div>
        <div class="meta" style="right:22px"><div class="row" style="gap:10px">${avatar('')}<div><b style="font-size:14px">@${esc(S.user.username)}</b><div style="font-size:12px;color:rgba(255,255,255,.7)">${ago(p.created)}</div></div></div></div></div>
      <div class="share-side">
        <span class="badge ac" style="align-self:inherit">${ic('sparkles', 'sm')}Made with Vidora</span>
        <h1>${esc(p.title)}</h1>
        <div class="row mu" style="gap:16px;font-size:14px"><span class="row" style="gap:6px">${ic('eye', 'sm')}${fmt(p.views)} views</span><span class="row" style="gap:6px">${ic('clock', 'sm')}${ago(p.created)}</span></div>
        <p class="mu">Made in minutes with Vidora — a face, a camera move and a cloned voice. No crew, no studio.</p>
        <div class="row wrap"><button class="btn" data-act="copy-share" data-t="${p.token}">${ic('link')}Copy link</button><button class="btn" data-act="like-share">${ic('heart')}Like</button></div>
        <div class="card pad" style="background:linear-gradient(140deg,rgba(151,88,255,.2),rgba(62,224,255,.06)),var(--s1)"><b style="font-family:var(--fd);font-size:18px">Make one like this</b><p class="mu" style="font-size:13.5px;margin:6px 0 14px">Upload one photo, pick a look and Vidora does the rest.</p><button class="btn btn-p btn-b" data-go="${S.authed ? '/dashboard/video/new' : '/signup'}">Create your own ${ic('arrow-right')}</button></div>
      </div>
    </div>
    <div class="share-foot">Vidora — turn ideas into videos</div></div>`;
}
function mountShare() { const v = $('.share video'); v && v.addEventListener('timeupdate', () => { const p = $('.share .prog i'); if (p && v.duration) p.style.width = v.currentTime / v.duration * 100 + '%'; }); }

function page404() {
  return `<div class="notfound"><div class="col" style="align-items:center;gap:18px">
    <a href="#/">${logo()}</a><div class="big">404</div>
    <h1 style="font-size:32px;margin-top:-30px">This page fell off the timeline</h1><p class="mu">The link may be broken, or the page may have moved.</p>
    <div class="row"><button class="btn" data-go="/">${ic('compass')}Explore templates</button><button class="btn btn-p" data-go="${S.authed ? '/dashboard' : '/login'}">${S.authed ? 'Back to dashboard' : 'Sign in'}</button></div></div></div>`;
}
