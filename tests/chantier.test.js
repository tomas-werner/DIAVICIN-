import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/chantier.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_CHANTIER;
let r=C.build([
 {module:'chantier',form:'Situations travaux',record:{Référence:'SIT-1',Statut:'Validé','Avancement %':'50','Montant TTC':'1000','Retenue garantie %':'10'}},
 {module:'chantier',form:'Situations travaux',record:{Référence:'SIT-2',Statut:'En cours','Avancement %':'100','Montant TTC':'3000'}},
 {module:'chantier',form:'Réserves & levées',record:{Référence:'RES-1',Statut:'En cours',Échéance:'2026-12-01'}},
 {module:'chantier',form:'Réserves & levées',record:{Référence:'RES-2',Statut:'Clôturé',Échéance:'2026-12-01'}}],'2026-12-29');
assert.strictEqual(r.avancementPct,87.5);assert.strictEqual(r.reservesOpen,1);
assert.strictEqual(r.reservesOverdue,1);assert.strictEqual(r.retenueCents,10000);
r=C.build([]);assert.strictEqual(r.avancementPct,null);
console.log('DIAVICIN suivi chantier OK');
