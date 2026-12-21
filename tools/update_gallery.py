"""Run after adding images: python tools/update_gallery.py (no dependencies required)."""
from pathlib import Path
import json
import re
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'js' / 'gallery-data.js'
EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'}

def natural_key(path):
    return tuple((1, int(part)) if part.isdigit() else (0, part.casefold())
                 for part in re.split(r'(\d+)', path.name))

def read_group(folder_name, metadata_name, season):
    folder = ROOT / 'images' / folder_name
    meta_path = ROOT / 'tools' / metadata_name
    meta = json.loads(meta_path.read_text(encoding='utf-8')) if meta_path.exists() else {}
    if not folder.exists():
        return []
    files = sorted((p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in EXTENSIONS),
                   key=natural_key, reverse=True)
    works = []
    for path in files:
        item = dict(meta.get(path.name, {}))
        item['image'] = f'images/{folder_name}/' + quote(path.name)
        item['season'] = season
        try:
            from PIL import Image
            with Image.open(path) as image:
                item['width'], item['height'] = image.size
        except (ImportError, OSError):
            pass
        works.append(item)
    return works

current = read_group('gallery','gallery-meta.json','current')
archive = read_group('works','archive-meta.json','archive')
OUTPUT.write_text('window.GALLERY = ' + json.dumps(current+archive, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
print(f'{len(current)} current / {len(archive)} archive works generated.')
