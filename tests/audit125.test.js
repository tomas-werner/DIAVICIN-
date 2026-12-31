import assert from 'node:assert';import fs from 'node:fs';import crypto from 'node:crypto';
import {hashPassword,signSession} from '../api/_lib/auth.js';
import records from '../api/records.js';
import health from '../api/health.js';
import {gates} from '../api/gates.js';
const root=new URL('../',import.meta.url);
const app=fs.readFileSync(new URL('public/app.js',root),'utf8');
const html=fs.readFileSync(new URL('public/index.html',root),'utf8');
const schema=fs.readFileSync(new URL('db/schema.sql',root),'utf8');
// Favoris/audit/corruptions ne sont jamais des saisies métier.
assert.match(app,/mod\.forms\.includes\(frm\)/);
assert.match(app,/Array\.isArray\(rows\)/);
assert.match(app,/isRecord\(record\)/);
assert.doesNotMatch(app,/k!==['"]diavicin:audit['"]/);
// Pagination navigable + soumission limitée à la sélection filtrée.
assert.match(html,/id="pagePrev"/);assert.match(html,/id="pageNext"/);
assert.match(app,/page\*PAGE/);
assert.match(app,/JSON\.stringify\(r\)\.toLowerCase\(\)\.includes\(q\)&&\['Brouillon','Rejeté'\]/);
// Permissions locales pour toutes les transitions.
assert.match(app,/close:'approve',cancel:'approve'/);
// Sauvegarde : brouillons DIAVIFIN inclus, restauration remplace l'ancien état.
globalThis.window={};
eval(fs.readFileSync(new URL('public/backup.js',root),'utf8'));
const B=globalThis.window.DIAVICIN_BACKUP;
const mkStore=init=>{const m=new Map(init);return{m,get length(){return m.size},key:i=>[...m.keys()][i]||null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const src=mkStore([['diavicin:stock:Lots','[]'],['diavicin-diavifin-form:X','{}'],['autre','x']]);
const payload=await B.build(src);assert.equal(payload.keys,2);
const dst=mkStore([['diavicin:ancien:Form','[1]'],['autre','garde']]);
assert.equal(B.restore(dst,payload),2);
assert.equal(dst.m.has('diavicin:ancien:Form'),false);
assert.equal(dst.m.get('autre'),'garde');
// Export CSV : neutralisation des formules tableur.
globalThis.window={};eval(fs.readFileSync(new URL('public/exportall.js',root),'utf8'));
const csv=globalThis.window.DIAVICIN_EXPORTALL.build([{module:'m',form:'f',record:{Référence:'=2+2',Libellé:'@cmd'}}]).csv;
assert.ok(csv.includes("'=2+2"));assert.ok(csv.includes("'@cmd"));
// API : un editor ne peut pas approuver via transition (permission serveur).
process.env.DIAVICIN_SESSION_SECRET=crypto.randomBytes(32).toString('hex');
process.env.DIAVICIN_USERS_JSON=JSON.stringify([{email:'editor@exemple.local',role:'editor',passwordHash:hashPassword('mot-de-passe-test','00'.repeat(16))}]);
const token=signSession({email:'editor@exemple.local',name:'Editor',role:'editor',company:'Test'});
let status=0,body=null;
const res={setHeader(){},status(s){status=s;return this},json(b){body=b;return this}};
await records({method:'POST',headers:{cookie:'diavicin_session='+encodeURIComponent(token)},body:{action:'transition',transition:'approve',record:{status:'En attente validation',createdBy:'autre@exemple.local'}}},res);
assert.equal(status,403);assert.equal(body.error,'permission_refusee');
// Santé alignée + portes : configuré ne vaut pas prouvé, NO-GO maintenu.
let h=null;health({method:'GET'},{setHeader(){},status(){return this},json(b){h=b;return this}});
assert.match(h.version,/^\d+\.\d+\.\d+$/);assert.equal(h.production_authorized,false);
const g=gates({DATABASE_URL:'x',CLOUDINARY_CLOUD_NAME:'a',CLOUDINARY_API_KEY:'b',CLOUDINARY_API_SECRET:'c',DIAVICIN_ADMIN_TOTP_SECRET:'d'});
for(const id of ['base','cloudinary','mfa']){const gate=g.gates.find(x=>x.id===id);assert.equal(gate.configured,true);assert.equal(gate.ok,false);}
assert.equal(g.production_authorized,false);
// Schéma : tenant obligatoire, idempotence par tenant, FK document composite.
assert.match(schema,/company_id uuid not null references companies/);
assert.match(schema,/unique\(company_id,idempotency_key\)/);
assert.match(schema,/foreign key\(record_id,company_id\) references records\(id,company_id\)/);
assert.doesNotMatch(schema,/idempotency_key text unique/);
console.log('audit125 OK');
