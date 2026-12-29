import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';import crypto from 'node:crypto';
const ctx={window:{},module:{exports:{}},require:(m)=>crypto,TextEncoder};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/portalaccess.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_PORTALACCESS;
const h=await C.hashToken('jeton-test');assert.strictEqual(h.length,64);assert.ok(!h.includes('jeton'));
assert.strictEqual(C.canAccess({dossier:'D1',consent:true},'D1'),true);
assert.strictEqual(C.canAccess({dossier:'D1',consent:true,revoked:true},'D1'),false);
assert.strictEqual(C.canAccess({dossier:'D1',consent:true},'D2'),false);
console.log('DIAVICIN Portails jetons hash consentement révocable OK');
