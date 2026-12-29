import fs from 'node:fs';import assert from 'node:assert';
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../public/style.css',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
for(const needle of ['lang="fr"','name="viewport"','class="skip"','id="main"','aria-live="polite"','aria-labelledby="dlgTitle"','<caption','aria-label="Rechercher','/kpi.js','/ocr.js','/formdefs.js'])
  assert(html.includes(needle),'index.html: '+needle);
for(const needle of [':focus-visible','min-height:40px','@media(max-width:480px)','@media(max-width:820px)','.skip:focus'])
  assert(css.includes(needle),'style.css: '+needle);
// Aucun gestionnaire inline ni eval dans le code applicatif (CSP stricte)
assert(!/\son(click|submit|change|input)=/.test(html),'gestionnaire inline interdit');
assert(!app.includes('eval('),'eval interdit');
// Échappement HTML présent pour les rendus de saisies
assert(app.includes('const esc='),'échappement HTML');
console.log('DIAVICIN recette accessibilité/mobile OK');
