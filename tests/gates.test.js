import assert from 'node:assert';import {gates} from '../api/gates.js';
const g=gates({});assert.equal(g.production_authorized,false);assert.equal(g.ouvertes,13);assert.equal(g.gates.find(x=>x.id==='github').configured,false);
assert.ok(g.gates.every(x=>x.etape&&x.label));
const g2=gates({DATABASE_URL:'x',CLOUDINARY_CLOUD_NAME:'a',CLOUDINARY_API_KEY:'b',CLOUDINARY_API_SECRET:'c'});
assert.equal(g2.gates.find(x=>x.id==='base').configured,true);assert.equal(g2.gates.find(x=>x.id==='base').ok,false); // configuré ≠ prouvé
assert.equal(g2.gates.find(x=>x.id==='cloudinary').configured,true);assert.equal(g2.gates.find(x=>x.id==='cloudinary').ok,false);
assert.equal(g2.production_authorized,false); // jamais auto-autorisé
console.log('DIAVICIN gates OK',g.ouvertes,'portes ouvertes sans env');
