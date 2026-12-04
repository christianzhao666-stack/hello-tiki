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

# Journal illustrations (optional). 美工 drops files in /workspace/hellotiki/journal/<slug>/
# as <slot>.jpg / <slot>@2x.jpg (or png/webp). Subfolders such as work/ are skipped.
# Run `python3 tools/optimize_art.py` to write webp/jpeg into public/images/journal/<slug>/.
JOURNAL_SRC = Path('/workspace/hellotiki/journal')
JOURNAL_PUBLIC = ROOT / 'public/images/journal'
JOURNAL_SKIP_DIRS = {'work'}
JOURNAL_SKIP_STEMS = {'sheet', 'ref', 'reference', 'references', 'draft', 'chibi-ref', 'chibi_ref'}

# Extra names that map onto a slot, in addition to the slot id itself.
JOURNAL_ALIASES: dict[str, dict[str, set[str]]] = {
    'aggressive-dink': {
        'power': {'legs', 'leg', 'loading', 'lower-body', 'lowerbody', '力量', '下肢'},
        'spin': {'paddle', 'paddle-down', 'paddledown', 'u-path', 'upath', '旋转', '旋轉', '拍头', '拍頭'},
        'placement': {'targets', 'target', '落点', '落點'},
    },
    'one-up-one-back': {
        'net': {'kitchen', 'volley', 'soft-volley', '网前', '網前'},
        'back': {'baseline', 'drop', 'third-shot', '后场', '後場'},
        'courts': {'court', 'size', 'overlay', '场地', '場地'},
    },
}


def _clean_stem(name: str) -> str:
    s = Path(name).stem.lower().replace('@2x', '')
    return s.replace(' ', '-').replace('_', '-').strip('-')


def _journal_slot(slug: str, name: str) -> str | None:
    s = _clean_stem(name)
    if not s or s in JOURNAL_SKIP_STEMS or s.split('-')[0] in JOURNAL_SKIP_STEMS:
        return None
    aliases = JOURNAL_ALIASES.get(slug)
    if not aliases:
        return s
    if s in aliases:
        return s
    for slot, names in aliases.items():
        if s == slot or s in names or any(part == slot or part in names for part in s.split('-')):
            return slot
    return None


if JOURNAL_SRC.is_dir():
    for src_dir in sorted(JOURNAL_SRC.iterdir()):
        if not src_dir.is_dir() or src_dir.name in JOURNAL_SKIP_DIRS:
            continue
        slug = src_dir.name
        candidates: dict[str, list[Path]] = {}
        for img in src_dir.iterdir():
            if not img.is_file() or img.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp'}:
                continue
            slot = _journal_slot(slug, img.name)
            if slot:
                candidates.setdefault(slot, []).append(img)
        if not candidates:
            continue
        out = JOURNAL_PUBLIC / slug
        out.mkdir(parents=True, exist_ok=True)
        for slot, files in candidates.items():
            def rank(img: Path, slot=slot):
                stem = _clean_stem(img.name)
                exact = 1 if stem == slot else 0
                try:
                    w, h = Image.open(img).size
                except Exception:
                    w, h = 0, 0
                return (exact, w * h)
            src = max(files, key=rank)
            im = Image.open(src)
            if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
                bg = Image.new('RGBA', im.size, 'white')
                bg.alpha_composite(im.convert('RGBA'))
                im = bg
            save(im, out / slot, 960)
            save(im, out / f'{slot}@2x', 1600)
            print(f'journal {slug}: {src.name} ({im.size[0]}x{im.size[1]}) -> {slot}')
