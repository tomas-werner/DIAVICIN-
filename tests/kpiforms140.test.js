import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
for(const f of ['kpidict.js','kpiforms.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);
const F=ctx.window.DIAVICIN_KPIFORMS,forms=F.forms();
a.strictEqual(forms.length,192);a.strictEqual(new Set(forms.map(x=>x.code)).size,192);
a.ok(forms.every(f=>f.statut==='validé'&&f.formule&&f.fields.some(x=>x.key==='periode'&&x.required)&&f.fields.some(x=>x.key==='a'&&x.required)&&f.fields.some(x=>x.key==='source'&&x.required)&&f.fields.some(x=>x.key==='validateur'&&x.required)));
a.ok(forms.some(f=>f.fields.some(x=>x.key==='b')));a.ok(forms.some(f=>!f.fields.some(x=>x.key==='b')));
console.log('kpiforms140 OK');
