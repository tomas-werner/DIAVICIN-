import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/outbox.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_OUTBOX;
const r=C.build([{module:'m',form:'f',record:{Référence:'A',Libellé:'Relance',Statut:'En cours',Échéance:'2026-12-01'}},{module:'m',form:'f',record:{Référence:'A',Libellé:'Relance',Statut:'En cours',Échéance:'2026-12-01'}},{module:'m',form:'f',record:{Référence:'B',Statut:'Validé',Échéance:'2026-12-01'}}],'2026-12-29');
assert.strictEqual(r.total,1);assert.strictEqual(r.hautes,1);assert.match(r.rows[0].statut,/manuellement/);
console.log('DIAVICIN Notifications outbox locale, dédupliquée, aucun envoi auto OK');
