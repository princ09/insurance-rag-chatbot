"""Builds docs/kb.json from kb/facts.py + kb/sources.py (needs /tmp/sources.json from the source-discovery step, or edit sources.py)."""
import json, sys
sys.path.insert(0, 'kb')
from facts import FACTS
from facts_v2 import UPDATES, NEW
upd = {u[0]: u for u in UPDATES}
FACTS = [upd.pop(f[0], f) for f in FACTS] + NEW
assert not upd, upd
from sources import SOURCES
chunks = []
for fid, srcs, langs in FACTS:
    for lang, (title, text) in langs.items():
        chunks.append({'id': f'{fid}:{lang}', 'fact': fid, 'lang': lang, 'title': title, 'text': text, 'sources': srcs})
json.dump({'sources': SOURCES, 'chunks': chunks}, open('docs/kb.json', 'w'), ensure_ascii=False, indent=0)
print(len(FACTS), 'facts,', len(chunks), 'chunks')
