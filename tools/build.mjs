// Génère questions-data.js : propositions mélangées une fois pour toutes, bonne réponse stockée sous forme d'empreinte.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const { BANK } = createRequire(import.meta.url)('./questions-source.js');
const sh = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const h = (q, o) => createHash('sha256').update(q + '|' + o).digest('hex');
const out = BANK.map(b => ({ c: b.c, q: b.q, o: sh([b.a, ...b.w]), h: h(b.q, b.a) }));
writeFileSync(new URL('../questions-data.js', import.meta.url), '// Fichier généré par tools/build.mjs : ne pas modifier à la main.\nwindow.BANK = ' + JSON.stringify(out) + ';\n');
console.log(out.length + ' questions générées');
