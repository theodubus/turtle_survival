// Liste les cas suspects des aperçus d'un dossier, ou des GIF donnés, avant que l'humain les voie (T-0071) :
//   node outils/chercher-defauts.js sources/apercus/dark-bowser
// Une ligne par cas : l'aperçu, la case (en rangées, de gauche à droite), le genre, l'image du GIF où regarder, la mesure.
// Un cas suspect se regarde, il ne se corrige pas d'office : sur les aperçus validés de la planche 11, une case sur dix
// environ en a un, voulu ou dessiné ainsi. Ce que le script ne voit pas : defauts.js, en tête.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { chercherDefauts } from './defauts.js';

const chemins = process.argv.slice(2);
if (!chemins.length) {
    console.error('usage : node outils/chercher-defauts.js <dossier ou GIF>…');
    process.exit(2);
}
const gifs = chemins.flatMap((c) => (statSync(c).isDirectory() ? readdirSync(c).filter((f) => f.endsWith('.gif')).sort().map((f) => join(c, f)) : [c]));
let n = 0;
for (const gif of gifs) {
    for (const d of chercherDefauts(readFileSync(gif))) {
        console.log(`${basename(gif, '.gif')} · case ${d.case} · ${d.genre} · image ${d.image} : ${d.texte}`);
        n += 1;
    }
}
console.log(`${n} cas suspect${n > 1 ? 's' : ''} dans ${gifs.length} aperçu${gifs.length > 1 ? 's' : ''}`);
