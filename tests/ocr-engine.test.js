// Recette réelle des moteurs locaux sur images/PDF entièrement fictifs, séparée des suites rapides.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {createCanvas} from '@napi-rs/canvas';
import {createWorker} from 'tesseract.js';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
const ctx=vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(new URL('../public/ocr.js',import.meta.url),'utf8'),ctx);
vm.runInContext(fs.readFileSync(new URL('../public/ocr-file.js',import.meta.url),'utf8'),ctx);
const O=ctx.window.DIAVICIN_OCR;
const canvas=createCanvas(1000,310),g=canvas.getContext('2d');
g.fillStyle='white';g.fillRect(0,0,1000,310);g.fillStyle='black';g.font='44px sans-serif';
['Reference: FAC-2027-001','Libelle: Fixture fictive','Total HT: 1000,00','TVA 20%','Total TTC: 1200,00'].forEach((line,i)=>g.fillText(line,30,55+i*53));
const jpeg=canvas.toBuffer('image/jpeg');
function pdf(objects){
 const parts=[Buffer.from('%PDF-1.4\n')];const offsets=[0];let n=parts[0].length;
 for(let i=0;i<objects.length;i++){offsets.push(n);const p=Buffer.concat([Buffer.from((i+1)+' 0 obj\n'),Buffer.isBuffer(objects[i])?objects[i]:Buffer.from(objects[i]),Buffer.from('\nendobj\n')]);parts.push(p);n+=p.length;}
 const xref='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+n+'\n%%EOF\n';
 return new Uint8Array(Buffer.concat([...parts,Buffer.from(xref)]));
}
const stream='q 1000 0 0 310 0 0 cm /Im0 Do Q';
const scanned=pdf(['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1000 310] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>',
  '<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream',
  Buffer.concat([Buffer.from('<< /Type /XObject /Subtype /Image /Width 1000 /Height 310 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n'),jpeg,Buffer.from('\nendstream')])]);
const worker=await createWorker('fra',1,{langPath:fileURLToPath(new URL('../node_modules/@tesseract.js-data/fra/4.0.0_best_int',import.meta.url)),cacheMethod:'none',gzip:true});
try{
 const img=await worker.recognize(canvas.toBuffer('image/png'));
 const data=O.extract(img.data.text);
 assert.equal(data.fields['Référence'],'FAC-2027-001');assert.equal(data.fields['Montant TTC'],'1200.00');
 const task=getDocument({data:scanned,isEvalSupported:false});
 try{
  const doc=await task.promise;assert.equal(doc.numPages,1);
  const page=await doc.getPage(1);const text=await page.getTextContent();assert.equal(text.items.length,0);
  const viewport=page.getViewport({scale:1});const surface=createCanvas(viewport.width,viewport.height);
  await page.render({canvas:surface,canvasContext:surface.getContext('2d'),viewport}).promise;
  const recognized=O.extract((await worker.recognize(surface.toBuffer('image/png'))).data.text);
  assert.equal(recognized.fields['Référence'],'FAC-2027-001');assert.equal(recognized.fields['Montant TTC'],'1200.00');
 }finally{await task.destroy();}
}finally{await worker.terminate();}
const textStream='BT /F1 18 Tf 20 250 Td (Reference: FAC-2027-001) Tj 0 -30 Td (Total TTC: 1200,00) Tj ET';
const vector=pdf(['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 300] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
  '<< /Length '+Buffer.byteLength(textStream)+' >>\nstream\n'+textStream+'\nendstream',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']);
const task=getDocument({data:vector,isEvalSupported:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
try{const doc=await task.promise;const page=await doc.getPage(1);const text=ctx.window.DIAVICIN_OCR_FILE.textItems((await page.getTextContent()).items);
 const extracted=O.extract(text);assert.equal(extracted.fields['Référence'],'FAC-2027-001');assert.equal(extracted.fields['Montant TTC'],'1200.00');
}finally{await task.destroy();}
console.log('OCR moteur local : image PNG, PDF scanné et PDF texte fictifs reconnus, référence et TTC corrects');
