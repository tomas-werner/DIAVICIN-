// OCR local dans le navigateur : texte, images et PDF. Aucun fichier envoyé à un fournisseur.
(function(){
 const ROOT='/vendor/ocr/';
 const MAX_BYTES=15*1024*1024,MAX_PAGES=10,MAX_PIXELS=8000000,MAX_TEXT=100000;
 const LANGS=['fra+eng','fra','eng','ara','ara+fra'];
 const fail=code=>Object.assign(new Error(code),{code});
 function kind(bytes,name=''){
  if(bytes.length>=5&&String.fromCharCode(...bytes.slice(0,5))==='%PDF-')return 'pdf';
  if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image';
  if([137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return 'image';
  if(bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')return 'image';
  if(/\.txt$/i.test(name)&&!bytes.includes(0))return 'text';
  return null;
 }
 function textItems(items){
  let out='';
  for(const item of items||[]){if(typeof item.str==='string')out+=item.str+(item.hasEOL?'\n':' ');}
  return out.trim();
 }
 let scriptLoad;
 function loadTesseract(){
  if(window.Tesseract?.createWorker)return Promise.resolve(window.Tesseract);
  if(!scriptLoad)scriptLoad=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=ROOT+'tesseract.min.js';
   s.onload=()=>window.Tesseract?.createWorker?resolve(window.Tesseract):reject(fail('moteur_indisponible'));
   s.onerror=()=>{s.remove();reject(fail('assets_ocr_absents'));};document.head.append(s);
  }).catch(e=>{scriptLoad=null;throw e;});
  return scriptLoad;
 }
 function bounded(text){if(typeof text!=='string'||text.length>MAX_TEXT)throw fail('texte_trop_long');return text;}
 function dimensions(w,h){
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<1||h<1||w*h>MAX_PIXELS*8)throw fail('image_trop_grande');
  const scale=Math.min(1,Math.sqrt(MAX_PIXELS/(w*h)));
  return {width:Math.max(1,Math.floor(w*scale)),height:Math.max(1,Math.floor(h*scale))};
 }
 async function scan(file,{language='fra+eng',forceOcr=false,signal,progress=()=>{}}={}){
  if(!file||!Number.isSafeInteger(file.size)||file.size<=0||file.size>MAX_BYTES)throw fail('taille_fichier');
  if(!LANGS.includes(language))throw fail('langue_invalide');
  let worker=null,task=null,renderTask=null,bitmap=null,aborted=false;
  const check=()=>{if(aborted||signal?.aborted)throw fail('annule');};
  const stop=()=>{aborted=true;try{renderTask?.cancel()}catch{};Promise.resolve(worker?.terminate()).catch(()=>{});Promise.resolve(task?.destroy()).catch(()=>{});};
  signal?.addEventListener('abort',stop,{once:true});
  async function recognize(canvas){
   check();
   if(!worker){
    const t=await loadTesseract();check();
    worker=await t.createWorker(language,1,{workerPath:ROOT+'worker.min.js',corePath:ROOT+'core',langPath:ROOT+'lang',
      gzip:true,workerBlobURL:false,cacheMethod:'none',logger:m=>{if(!aborted)progress({stage:'ocr',status:m.status,progress:m.progress});}});
   }
   check();
   const r=await worker.recognize(canvas);check();
   return bounded(r?.data?.text||'');
  }
  try{
   check();const data=new Uint8Array(await file.arrayBuffer());check();
   const type=kind(data,file.name);if(!type)throw fail('format_refuse');
   if(type==='text')return {text:bounded(new TextDecoder('utf-8',{fatal:true}).decode(data)),pages:1,method:'texte'};
   if(type==='image'){
    bitmap=await createImageBitmap(file);check();const size=dimensions(bitmap.width,bitmap.height);
    const canvas=document.createElement('canvas');canvas.width=size.width;canvas.height=size.height;
    const g=canvas.getContext('2d',{alpha:false});g.fillStyle='white';g.fillRect(0,0,size.width,size.height);g.drawImage(bitmap,0,0,size.width,size.height);
    const text=await recognize(canvas);canvas.width=0;canvas.height=0;
    return {text,pages:1,method:'image OCR'};
   }
   const pdfjs=await import('/vendor/ocr/pdf/pdf.min.mjs');check();
   pdfjs.GlobalWorkerOptions.workerSrc=ROOT+'pdf/pdf.worker.min.mjs';
   task=pdfjs.getDocument({data,isEvalSupported:false,enableXfa:false,stopAtErrors:true,maxImageSize:MAX_PIXELS*8,
     cMapUrl:ROOT+'pdf/cmaps/',cMapPacked:true,standardFontDataUrl:ROOT+'pdf/standard_fonts/',wasmUrl:ROOT+'pdf/wasm/',iccUrl:ROOT+'pdf/iccs/'});
   const pdf=await task.promise;check();
   if(pdf.numPages>MAX_PAGES)throw fail('trop_de_pages');
   const parts=[];let ocrPages=0;
   for(let i=1;i<=pdf.numPages;i++){
    check();progress({stage:'pdf',page:i,pages:pdf.numPages});
    const p=await pdf.getPage(i);check();
    let text=textItems((await p.getTextContent()).items);check();
    // Une page scannée (pas de texte significatif) est rasterisée puis reconnue.
    if(forceOcr===true||text.replace(/\s/g,'').length<40){
     const original=p.getViewport({scale:2}),size=dimensions(original.width,original.height),viewport=p.getViewport({scale:2*size.width/original.width});
     const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     renderTask=p.render({canvas,canvasContext:canvas.getContext('2d',{alpha:false}),viewport});await renderTask.promise;renderTask=null;
     text=await recognize(canvas);ocrPages++;canvas.width=0;canvas.height=0;
    }
    parts.push(bounded(text));bounded(parts.join('\n\n'));p.cleanup();
   }
   return {text:bounded(parts.join('\n\n')),pages:pdf.numPages,method:ocrPages?'PDF + OCR':'PDF texte'};
  }finally{signal?.removeEventListener('abort',stop);bitmap?.close();if(worker)await worker.terminate().catch(()=>{});if(task)await task.destroy().catch(()=>{});}
 }
 window.DIAVICIN_OCR_FILE={scan,kind,textItems,dimensions,MAX_BYTES,MAX_PAGES,LANGS};
})();
