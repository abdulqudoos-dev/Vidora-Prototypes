"""Embeds the usevidora.com preset posters + short preview clips into src/redesign/media.js."""
import base64, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, '../assets/presets')
M = {}
for f in sorted(os.listdir(D)):
    k, ext = os.path.splitext(f)
    mime = {'.webp': 'image/webp', '.mp4': 'video/mp4'}[ext]
    key = k.replace('image-', '').replace('vp-', '') + ('_v' if ext == '.mp4' else '')
    M[key] = f'data:{mime};base64,' + base64.b64encode(open(os.path.join(D, f), 'rb').read()).decode()
open(os.path.join(HERE, '../src/redesign/media.js'), 'w').write('window.MEDIA=' + json.dumps(M) + ';\n')
print('media', list(M))
