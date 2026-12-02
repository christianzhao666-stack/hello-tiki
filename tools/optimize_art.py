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

# Journal illustrations (optional). 美工 drops files in this folder; skip work/ and unknowns.
JOURNAL_DINK = Path('/workspace/hellotiki/journal/aggressive-dink')
JOURNAL_OUT = ROOT / 'public/images/journal/aggressive-dink'
JOURNAL_MAP = {
    'power': {'power', 'legs', 'leg', 'loading', 'lower-body', 'lower_body', 'lowerbody', '力量', '下肢'},
    'spin': {'spin', 'paddle', 'paddle-down', 'paddle_down', 'paddledown', 'u-path', 'upath', 'u_path', '旋转', '旋轉', '拍头', '拍頭'},
    'placement': {'placement', 'targets', 'target', '落点', '落點'},
}

def _stem_key(name: str) -> str:
    s = Path(name).stem.lower().replace(' ', '-').replace('_', '-')
    for prefix in ('fig-', 'fig_', 'art-', 'art_'):
        if s.startswith(prefix):
            s = s[len(prefix):]
    return s

if JOURNAL_DINK.is_dir():
    found = {}
    for p in JOURNAL_DINK.iterdir():
        if not p.is_file() or p.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp'}:
            continue
        key = _stem_key(p.name)
        for slot, names in JOURNAL_MAP.items():
            if key in names or any(key.startswith(n) or n in key.split('-') for n in names):
                found[slot] = p
                break
    if found:
        JOURNAL_OUT.mkdir(parents=True, exist_ok=True)
        for slot, src in found.items():
            im = Image.open(src)
            if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
                bg = Image.new('RGBA', im.size, 'white')
                bg.alpha_composite(im.convert('RGBA'))
                im = bg
            save(im, JOURNAL_OUT / slot, 960)
            save(im, JOURNAL_OUT / f'{slot}@2x', 1600)
            print(f'journal aggressive-dink: {src.name} -> {slot}')
