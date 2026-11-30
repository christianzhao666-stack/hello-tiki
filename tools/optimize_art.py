"""Rebuild site art from the 美工 source folders. Re-run after a redraw.
Only reads the named files below; never reference/attachment photos."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
V2 = Path('/workspace/hellotiki/v2_full')
WAIKIKI = Path('/workspace/hellotiki/final/waikiki_rainbow.jpg')

def save(im, base, w):
    im = im.convert('RGB').resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f'{base}.jpg', quality=82, optimize=True, progressive=True)
    im.save(f'{base}.webp', quality=80, method=6)

for prefix, folder in [('rules', 'rules'), ('pain', 'tennis')]:
    out = ROOT / 'public/comics' / folder
    for i in range(1, 9):
        src = Image.open(V2 / f'{prefix}_{i:02d}@2x.png')
        bg = Image.new('RGBA', src.size, 'white'); bg.alpha_composite(src.convert('RGBA'))
        save(bg, out / f'{i:02d}', 800); save(bg, out / f'{i:02d}@2x', 1600)

if WAIKIKI.exists():
    out = ROOT / 'public/images/waikiki'; out.mkdir(parents=True, exist_ok=True)
    im = Image.open(WAIKIKI)
    save(im, out / 'waikiki-rainbow', 960); save(im, out / 'waikiki-rainbow@2x', 1600)
