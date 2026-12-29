import fs from 'node:fs';import assert from 'node:assert';
const window={};eval(fs.readFileSync(new URL('../public/ocr.js',import.meta.url),'utf8'));
const O=window.DIAVICIN_OCR;
const r=O.extract(`Facture n° FAC-2026-042
Libellé: Appel de fonds lot A12
Date: 28/12/2026
Total HT: 100 000,00
TVA 10%
Total TTC: 110 000,00
Email: client@exemple.ma Tél: 0612345678
CIN: AB123456 TF: 12345/67 Surface: 85,5 m²`);
assert.equal(r.fields['Référence'],'FAC-2026-042');
assert.equal(r.fields['Date'],'2026-12-28');
assert.equal(r.fields['Montant TTC'],'110000.00');
assert.equal(r.fields['Montant HT'],'100000.00');
assert.equal(r.fields['TVA %'],'10');
assert.equal(r.fields['E-mail'],'client@exemple.ma');
assert.equal(r.fields['CIN (masquée)'],'AB***6');
assert(!JSON.stringify(r).includes('AB123456'),'CIN jamais en clair');
assert.equal(r.fields['Titre foncier'],'12345/67');
assert(r.overall>=80);
const empty=O.extract('texte sans rien');
assert.equal(empty.overall,0);assert(empty.warnings.length>=2);
assert.equal(O.maskCin('A12345'),'A1***5');
console.log('DIAVICIN OCR OK');
