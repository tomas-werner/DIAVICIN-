// Fabrication des assets OCR à partir des dépendances verrouillées, sans CDN runtime.
import {mkdir,copyFile,cp,stat} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
const root=new URL('../',import.meta.url);
const base=resolve(root.pathname,'public/vendor/ocr');
const modules=resolve(root.pathname,'node_modules');
async function copy(src,dest){
 const from=resolve(modules,src),to=resolve(base,dest);
 await mkdir(dirname(to),{recursive:true});await copyFile(from,to);
}
await copy('tesseract.js/dist/tesseract.min.js','tesseract.min.js');
await copy('tesseract.js/dist/worker.min.js','worker.min.js');
await copy('tesseract.js/dist/tesseract.min.js.LICENSE.txt','tesseract.min.js.LICENSE.txt');
await copy('tesseract.js/dist/worker.min.js.LICENSE.txt','worker.min.js.LICENSE.txt');
await copy('tesseract.js/LICENSE.md','tesseract-LICENSE.md');
await copy('tesseract.js-core/LICENSE','core/LICENSE');
for(const stem of ['tesseract-core-lstm','tesseract-core-simd-lstm','tesseract-core-relaxedsimd-lstm']){
 for(const ext of ['.wasm.js','.wasm'])await copy('tesseract.js-core/'+stem+ext,'core/'+stem+ext);
}
// OEM LSTM-only, choix de l'architecture dans le worker verrouillé.
for(const lang of ['fra','eng','ara']){
 await copy('@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz','lang/'+lang+'.traineddata.gz');
 await copy('@tesseract.js-data/'+lang+'/package.json','lang/'+lang+'-package.json');
}
for(const f of ['pdf.min.mjs','pdf.worker.min.mjs'])await copy('pdfjs-dist/build/'+f,'pdf/'+f);
await copy('pdfjs-dist/LICENSE','pdf/LICENSE');
for(const dir of ['cmaps','standard_fonts','wasm','iccs']) {
 const src=resolve(modules,'pdfjs-dist',dir);
 if(!(await stat(src)).isDirectory())throw Error('Asset PDF manquant : '+dir);
 await cp(src,resolve(base,'pdf',dir),{recursive:true});
}
console.log('Assets OCR locaux prêts (FR/EN/AR, PDF et images).');
