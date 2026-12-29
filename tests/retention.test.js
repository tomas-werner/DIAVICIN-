import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/retention.js',import.meta.url),'utf8'),ctx);
const backups=Array.from({length:20},(_,i)=>({id:'b'+i,date:'2026-12-'+String(20-i).padStart(2,'0')}));
const r=ctx.window.DIAVICIN_RETENTION.policy(backups,7,4);
assert.ok(r.conserver.length>=7);assert.strictEqual(r.conserver.length+r.supprimer.length,20);
console.log('DIAVICIN Sauvegarde rétention OK');
