import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/exportall.js',import.meta.url),'utf8'),ctx);
const E=ctx.window.DIAVICIN_EXPORTALL;
let r=E.build([{module:'ventes',form:'Réservations',record:{Référence:'RES-1',Libellé:'Lot "A";12',Statut:'Validé','Montant TTC':'100'}}]);
assert.strictEqual(r.rows,1);assert.ok(r.csv.includes('"Lot ""A"";12"'));
assert.ok(r.csv.startsWith('﻿module;formulaire;Référence'));
r=E.build([]);assert.strictEqual(r.rows,0);assert.ok(r.csv.includes('module;formulaire'));
console.log('DIAVICIN export global CSV OK');
