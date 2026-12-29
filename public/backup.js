// Sauvegarde locale DIAVICIN — export/import JSON avec empreinte SHA-256, vérification avant import.
window.DIAVICIN_BACKUP={
  collect(storage){const data={};for(let i=0;i<storage.length;i++){const k=storage.key(i);
    if(k&&(k.startsWith('diavicin:')||k.startsWith('diavicin-diavifin-form:')))data[k]=storage.getItem(k);}return data;},
  async digest(text){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');},
  async build(storage){const data=this.collect(storage);const body=JSON.stringify(data);
    return {app:'DIAVICIN',version:1,exportedAt:new Date().toISOString(),keys:Object.keys(data).length,sha256:await this.digest(body),data};},
  async verify(payload){if(!payload||payload.app!=='DIAVICIN'||!payload.data)return {ok:false,error:'format'};
    const sha=await this.digest(JSON.stringify(payload.data));
    return sha===payload.sha256?{ok:true,keys:Object.keys(payload.data).length}:{ok:false,error:'empreinte'};},
  restore(storage,payload){let n=0;const old=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&(k.startsWith('diavicin:')||k.startsWith('diavicin-diavifin-form:')))old.push(k);}
    if(storage.removeItem)for(const k of old)storage.removeItem(k);
    for(const [k,v] of Object.entries(payload?.data||{}))
      if((k.startsWith('diavicin:')||k.startsWith('diavicin-diavifin-form:'))&&typeof v==='string'){storage.setItem(k,v);n++;}return n;}
};
