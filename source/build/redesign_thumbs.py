"""Puts the full-site redesign first in build/designs_full.json, with thumbnails from exports/00-redesign/."""
import json, base64, io, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); E = os.path.join(HERE, '../exports/00-redesign/')
def uri(p, size, q=74):
    im = Image.open(E + p).convert('RGB').resize(size, Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
F = os.path.join(HERE, 'designs_full.json')
D = [d for d in json.load(open(F)) if d['id'] != '00-redesign']
R = json.load(open(os.path.join(HERE, 'designs.json')))[0]
assert R['id'] == '00-redesign'
R = dict(R, cover=uri('desktop-home.png', (880, 550)), mob=uri('mobile-home.png', (234, 506)), studio=uri('desktop-studio.png', (440, 275), 70), img=uri('desktop-image.png', (440, 275), 70), explore=uri('desktop-explore.png', (440, 275), 70))
json.dump([R] + D, open(F, 'w'))
print('designs_full.json: redesign first, then', len(D), 'directions')
