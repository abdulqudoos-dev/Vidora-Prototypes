"""Builds the overview page that presents all six directions.
Usage: python3 build/make_index.py [out.html] [--site]  (--site links to ./<name>/ instead of artifact URLs)"""
import json, sys, base64, urllib.parse, os
OUT = next((a for a in sys.argv[1:] if not a.startswith("--")), "dist/index.html")
SITE = "--site" in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'designs_full.json')))
fav = open(os.path.join(HERE, '../assets/favicon.svg')).read().strip()
png = base64.b64encode(open(os.path.join(HERE, '../assets/apple-touch-icon.png'), 'rb').read()).decode()
SHORT = {'00': 'Full website redesign', '01': 'Signature', '02': 'Claymorphism', '03': 'Glass', '04': 'Editorial', '05': 'Pro studio', '06': 'Guided'}

F = D[0] if D[0]['n'] == '00' else None
if F: D = D[1:]
feat = f'''
  <a class="feat" href="{F['path'] if SITE else F['url']}">
    <div class="ftx">
      <span class="new">New · Start here</span>
      <h2>{F['name']} <em>— the full website, redesigned.</em></h2>
      <p>{F['desc']}</p>
      <ul class="pages">{''.join(f'<li>{x}</li>' for x in ['Template feed','Sign in & sign up','Password reset','Share page','Assistant','Identity','Image','Video','Voice','Editing Studio','Subscriptions','History','Settings'])}</ul>
      <span class="cta">Open the redesign <span aria-hidden="true">→</span></span>
    </div>
    <div class="fshot"><img class="desk" src="{F['cover']}" alt="Redesigned dashboard on desktop"><img class="mob" src="{F['mob']}" alt="Redesigned template feed on mobile"></div>
  </a>''' if F else ''

cards = ''.join(f'''
  <a class="card" href="{d['path'] if SITE else d['url']}">
    <div class="shot"><img class="desk" src="{d['cover']}" alt="{d['name']} on desktop" loading="lazy"><img class="mob" src="{d['mob']}" alt="{d['name']} on mobile" loading="lazy"></div>
    <div class="cap"><span class="n">{d['n']}</span><b>{d['name']}</b><span class="t">{SHORT[d['n']]}</span><span class="go" aria-hidden="true">→</span></div>
  </a>''' for d in D)

page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vidora — Prototypes</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,{urllib.parse.quote(fav)}">
<link rel="apple-touch-icon" href="data:image/png;base64,{png}">
<meta name="theme-color" content="#07060a">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>
:root{{--bg:#07060a;--ln:rgba(255,255,255,.08);--tx:#f4f1fb;--mu:#8f8aa1;--ac:#a78bfa}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--tx);font-family:Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}}
body::before{{content:"";position:fixed;inset:-30% -20% auto auto;width:1000px;height:800px;background:radial-gradient(closest-side,rgba(124,58,237,.16),transparent);pointer-events:none}}
a{{color:inherit;text-decoration:none}}
.wrap{{position:relative;max-width:1200px;margin:0 auto;padding:40px 28px 80px}}
.logo{{display:flex;align-items:center;gap:10px;font-weight:600;font-size:17px;letter-spacing:-.02em}}
.logo img{{width:28px;height:28px}}
h1{{font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(46px,7vw,92px);line-height:.95;letter-spacing:-.02em;margin:64px 0 56px}}
h1 em{{color:var(--ac)}}
.grid{{display:grid;grid-template-columns:1fr 1fr;gap:56px 40px}}
.card{{display:block}}
.shot{{position:relative;padding:0 56px 34px 0}}
.desk{{width:100%;display:block;border-radius:14px;border:1px solid var(--ln);box-shadow:0 40px 80px -30px rgba(0,0,0,.9);transition:transform .6s cubic-bezier(.2,.8,.2,1)}}
.mob{{position:absolute;right:0;bottom:0;width:22%;border-radius:20px;border:4px solid #1c1924;box-shadow:0 30px 60px -20px rgba(0,0,0,.9);transition:transform .6s cubic-bezier(.2,.8,.2,1)}}
.card:hover .desk{{transform:translateY(-4px)}}
.card:hover .mob{{transform:translateY(-10px) rotate(-2deg)}}
.cap{{display:flex;align-items:baseline;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid var(--ln)}}
.n{{font-family:'Instrument Serif',serif;font-size:26px;color:var(--ac)}}
.cap b{{font-family:'Instrument Serif',serif;font-weight:400;font-size:34px;letter-spacing:-.01em}}
.t{{color:var(--mu);font-size:14px}}
.go{{margin-left:auto;font-size:22px;color:var(--mu);transition:.3s}}
.card:hover .go{{color:var(--ac);transform:translateX(4px)}}
.feat{{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:48px;align-items:center;padding:36px;margin-bottom:88px;border-radius:28px;border:1px solid rgba(167,139,250,.28);background:radial-gradient(80% 120% at 100% 0%,rgba(151,88,255,.22),transparent 60%),radial-gradient(60% 80% at 0% 100%,rgba(62,224,255,.08),transparent 60%),#0d0b13;box-shadow:0 40px 100px -40px rgba(124,58,237,.55)}}
.new{{display:inline-block;font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#d9c7ff;background:rgba(151,88,255,.18);padding:6px 11px;border-radius:99px}}
.feat h2{{font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(34px,3.6vw,52px);line-height:1;letter-spacing:-.01em;margin:18px 0 16px}}
.feat h2 em{{color:var(--ac)}}
.feat p{{color:var(--mu);font-size:15px;line-height:1.6;margin:0 0 18px}}
.pages{{list-style:none;padding:0;margin:0 0 24px;display:flex;flex-wrap:wrap;gap:6px}}
.pages li{{font-size:12.5px;padding:4px 10px;border-radius:99px;border:1px solid var(--ln);color:#cfc9de}}
.cta{{display:inline-flex;align-items:center;gap:10px;height:46px;padding:0 20px;border-radius:13px;background:linear-gradient(135deg,#b38bff,#9758ff 45%,#6b3df5);color:#fff;font-weight:600;box-shadow:0 12px 30px -10px rgba(151,88,255,.9);transition:.3s}}
.feat:hover .cta{{filter:brightness(1.1);transform:translateY(-1px)}}
.fshot{{position:relative;padding:0 48px 30px 0}}
.feat:hover .desk{{transform:translateY(-4px)}}.feat:hover .mob{{transform:translateY(-10px) rotate(-2deg)}}
.sub{{font-family:'Instrument Serif',serif;font-weight:400;font-size:36px;margin:0 0 32px}}
.sub span{{color:var(--mu);font-size:22px}}
@media (max-width:980px){{.feat{{grid-template-columns:1fr;padding:22px;gap:28px;margin-bottom:64px}}}}
@media (max-width:820px){{.grid{{grid-template-columns:1fr;gap:44px}}h1{{margin:44px 0 40px}}.shot{{padding:0 40px 26px 0}}.cap b{{font-size:30px}}}}
</style></head><body>
<main class="wrap">
  <div class="logo"><img src="data:image/svg+xml,{urllib.parse.quote(fav)}" alt="">Vidora</div>
  <h1>The full site, <em>redesigned.</em></h1>{feat}
  <h3 class="sub">Six UI directions <span>· one simple flow</span></h3>
  <div class="grid">{cards}
  </div>
</main>
</body></html>'''
open(OUT, 'w').write(page)
print('index', len(page) // 1024, 'KB')
