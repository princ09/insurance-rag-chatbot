// Precompute multilingual-e5-small embeddings for every KB chunk (int8-quantised) -> docs/embeddings.json
import { pipeline } from '@xenova/transformers';
import fs from 'node:fs';
const kb = JSON.parse(fs.readFileSync('docs/kb.json', 'utf8'));
const extractor = await pipeline('feature-extraction', 'Xenova/multilingual-e5-small', { quantized: true });
const out = {};
for (const c of kb.chunks) {
  const t = await extractor('passage: ' + c.title + '. ' + c.text, { pooling: 'mean', normalize: true });
  out[c.id] = Array.from(t.data, v => Math.round(v * 127));
}
fs.writeFileSync('docs/embeddings.json', JSON.stringify({ model: 'Xenova/multilingual-e5-small', dim: 384, scale: 127, vectors: out }));
console.log('embedded', Object.keys(out).length);
