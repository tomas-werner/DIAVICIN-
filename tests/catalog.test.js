import fs from 'node:fs';import assert from 'node:assert';
const s=fs.readFileSync(new URL('../public/catalog.js',import.meta.url),'utf8');const window={};eval(s);const c=window.DIAVICIN_CATALOG;
assert(c.modules.length>=20);assert(c.modules.reduce((a,m)=>a+m.forms.length,0)>=100);assert(c.roles.length>=30);
assert.equal(new Set(c.modules.map(m=>m.id)).size,c.modules.length);
for(const m of c.modules)assert(m.forms.length>=5,m.id);
console.log('DIAVICIN catalog OK',c.modules.length,'modules',c.modules.reduce((a,m)=>a+m.forms.length,0),'formulaires',c.roles.length,'rôles');
