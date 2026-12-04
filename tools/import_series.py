"""Import the 「网球 VS 匹克球」 series (text + art) into the site.

Text is copied verbatim from the polished folders; only the delivery notes,
the full video/source lists and the "Page 版本" note in each README are left
out of the pages. Chapter markdown is pre-rendered to HTML (tables extension)
and split around the video section so the site can render its own players.

  python3 tools/import_series.py            # text + images
  python3 tools/import_series.py --text     # text only
"""
import json, re, sys
from pathlib import Path
import markdown
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TEXT = {
    'zh-cn': Path('/home/box/agent-data/tennis-vs-pickleball-polished'),
    'ja': Path('/home/box/agent-data/tennis-vs-pickleball-polished-ja'),
    'en': Path('/home/box/agent-data/tennis-vs-pickleball-polished-en'),
    'vi': Path('/home/box/agent-data/tennis-vs-pickleball-polished-vi'),
}
ART = Path('/workspace/hellotiki/series/tennis-vs-pickleball')
DATA = ROOT / 'src/data/series'
IMG = ROOT / 'public/images/series/tvp'

VIDEO_H2 = re.compile(r'^## (三、|3\. )', re.M)
SOURCES_H2 = re.compile(r'^## (四、|4\. )', re.M)


def md(text: str) -> str:
    return markdown.markdown(text.strip(), extensions=['tables'])


def split_h1(h1: str):
    # 「第 1 章　title」, 「第1章　title」, "Chapter 1 · title", "Chương 1 · title"
    for sep in ('　', ' · '):
        if sep in h1:
            pill, rest = h1.split(sep, 1)
            return pill.strip(), rest.strip()
    return '', h1


def parse_readme(text: str):
    lines = text.splitlines()
    title = lines[0].lstrip('# ').strip()
    motto = re.search(r'^> (.+)$', text, re.M).group(1).strip()
    heads = re.findall(r'^## (.+)$', text, re.M)
    # heads: [delivery, five, toc, videos, sources, open questions, page]
    five_head_raw = heads[1]
    five_heading = re.sub(r'[（(][^）)]*[）)]\s*$', '', five_head_raw).strip()
    toc_heading = heads[2].strip()
    block = text.split('## ' + five_head_raw, 1)[1].split('\n## ', 1)[0]
    five = [re.sub(r'^\d+\.\s*', '', l).strip() for l in block.splitlines() if re.match(r'^\d+\.', l)]
    rows = re.findall(r'^\| (\d+) \| (.+?) \| (.+?) \| \[(ch\d\d-[^\]]+)\.md\]', text, re.M)
    toc = [{'n': int(n), 'title': t.strip(), 'oneLiner': o.strip(), 'slug': s} for n, t, o, s in rows]
    return {'title': title, 'motto': motto, 'fiveHeading': five_heading, 'five': five,
            'tocHeading': toc_heading, 'toc': toc}


def parse_chapter(text: str):
    first, body = text.split('\n', 1)
    h1 = first.lstrip('# ').strip()
    pill, short = split_h1(h1)
    v = VIDEO_H2.search(body)
    s = SOURCES_H2.search(body)
    assert v and s and v.start() < s.start(), 'chapter structure changed'
    pre = body[:v.start()]
    video_heading = body[v.start():].split('\n', 1)[0][3:].strip()
    post = body[s.start():]
    lead = re.search(r'^> (.+)$', pre, re.M).group(1).strip()
    return {'h1': h1, 'pill': pill, 'shortTitle': short, 'lead': lead,
            'beforeVideosHtml': md(pre), 'videosHeading': video_heading, 'afterVideosHtml': md(post)}


def import_text():
    DATA.mkdir(parents=True, exist_ok=True)
    for lang, src in TEXT.items():
        meta = parse_readme((src / 'README.md').read_text(encoding='utf-8'))
        assert len(meta['toc']) == 15 and len(meta['five']) == 5, lang
        chapters = []
        for row in meta['toc']:
            ch = parse_chapter((src / f"{row['slug']}.md").read_text(encoding='utf-8'))
            chapters.append({**row, **ch})
        out = {k: v for k, v in meta.items() if k != 'toc'}
        out['chapters'] = chapters
        (DATA / f'tvp.{lang}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        if lang != 'zh-cn':
            vids = json.loads((src / 'videos.json').read_text(encoding='utf-8'))
            keep = [{k: v[k] for k in ('chapter', 'id', 'title', 'channel', 'duration', 'reason')} for v in vids]
            (DATA / f'tvp-videos.{lang}.json').write_text(json.dumps(keep, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print(lang, 'ok')
    zh_videos = DATA.parent / 'series-videos-zh.json'
    if not zh_videos.exists():
        zh_videos.write_text(json.dumps({str(n): [] for n in range(1, 16)}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def save(im, base: Path, w: int, q_jpg=80, q_webp=78):
    im = im.convert('RGB')
    if im.width != w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f'{base}.jpg', quality=q_jpg, optimize=True, progressive=True)
    im.save(f'{base}.webp', quality=q_webp, method=6)


def import_images():
    IMG.mkdir(parents=True, exist_ok=True)
    widths = (800, 1280, 1920)
    for lang in ('zh-cn', 'ja', 'en', 'vi'):
        folder = ART if lang == 'zh-cn' else ART / lang
        src = Image.open(folder / 'series_hero@2x.jpg')
        for w in widths:
            save(src, IMG / f'hero-{lang}-{w}', w)
        og = Image.open(folder / 'series_og_1200x630.jpg').convert('RGB')
        og.save(IMG / f'og-{lang}.jpg', quality=85, optimize=True, progressive=True)
    for n in range(1, 16):
        src = Image.open(ART / f'ch{n:02d}@2x.jpg')
        for w in (480,) + widths:
            save(src, IMG / f'ch{n:02d}-{w}', w)
        icon = Image.open(ART / 'icons' / f'ch{n:02d}_icon.png').convert('RGBA')
        icon = icon.resize((112, 112), Image.LANCZOS)
        icon.save(IMG / f'icon-ch{n:02d}.png', optimize=True)
        icon.save(IMG / f'icon-ch{n:02d}.webp', quality=85, method=6)
    print('images ok')


if __name__ == '__main__':
    import_text()
    if '--text' not in sys.argv:
        import_images()
