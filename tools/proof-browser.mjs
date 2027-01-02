import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {existsSync} from 'node:fs';
import {fixture,actor,id} from '../tests/helpers/preview.mjs';
import {financeReadHandler} from '../api/finance-read.js';
import {portalHandler} from '../api/portal.js';
import {saasHandler} from '../api/saas.js';
import {ops03Handler} from '../api/ops03.js';
import {operationsHandler} from '../api/operations.js';
import {ROLES} from '../api/_lib/auth.js';
import {buildRegistry} from './registry-288.mjs';

const origin='https://diavicin.invalid';
const root=resolve('public');
const business=n=>({...actor(n),permissions:ROLES.admin.perms,name:'FICTIF',company:'FICTIF'});
const browser=await chromium.launch({executablePath:process.env.DIAVICIN_CHROMIUM||'/usr/bin/chromium'});
const page=await browser.newPage({serviceWorkers:'block',viewport:{width:1366,height:900}});
page.setDefaultTimeout(7000);
const errors=[],writes=[],violations=[];
page.on('pageerror',error=>errors.push(error.message));
let user=business(11);
async function select(module,form){
  await page.evaluate(([m,f])=>{
    document.querySelector(`#nav button[data-id="${m}"]`).click();
    Array.from(document.querySelectorAll('#forms button')).find(b=>b.dataset.f===f).click();
  },[module,form]);
  assert.equal(await page.locator('#formTitle').textContent(),form);
}
async function open(){
  const summary=page.locator('#decisionPanel summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await page.locator('#decisionFields input[name=code]').waitFor();
}
async function audit(){
  const report=await page.evaluate(async()=>{
    const {violations}=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
    return {overflow:document.documentElement.scrollWidth-innerWidth,issues:violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,4).map(n=>n.target.join(' ')),v.nodes[0].failureSummary?.slice(0,180)])};
  });
  console.log(page.viewportSize().width,JSON.stringify(report));
  if(report.overflow>0||report.issues.length)violations.push(report);
}
try{
  await fixture(async(db,_as,login)=>{
    const options={
      authorize:async()=>user,
      env:{VERCEL_ENV:'preview',DIAVICIN_OPERATIONS_PREVIEW_ENABLED:'1',DIAVICIN_DB_PREVIEW_ENABLED:'1',DIAVICIN_FINANCE_READ_PREVIEW_ENABLED:'1',DIAVICIN_PORTAL_PREVIEW_ENABLED:'1',DIAVICIN_SAAS_PREVIEW_ENABLED:'1',DIAVICIN_OPS03_PREVIEW_ENABLED:'1',DATABASE_URL:'fixture'},
      connect:login??(async()=>{
        await db.query('set role diavicin_app');
        return {query:(...args)=>db.query(...args),end:()=>db.query('reset role')};
      })
    };
    const handlers={'/api/operations':operationsHandler(options),'/api/finance-read':financeReadHandler(options),'/api/portal':portalHandler(options),'/api/saas':saasHandler(options),'/api/ops03':ops03Handler(options)};
    const receipts=[];
    await page.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      if(url.origin!==origin){errors.push('origine étrangère');return route.abort()}
      if(url.pathname==='/api/auth/me')return route.fulfill({json:{ok:true,user,authConfigured:true}});
      if(handlers[url.pathname]){
        const req={headers:request.headers(),query:Object.fromEntries(url.searchParams),method:request.method(),
          body:request.method()==='POST'?request.postDataJSON():undefined};
        const res={setHeader(){},status(code){this.code=code;return this},json(data){this.data=data}};
        await handlers[url.pathname](req,res);
        receipts.push({path:url.pathname,kind:req.query.kind||req.query.view,action:req.body?.action||'list',status:res.code,data:res.data});
        if(!res.data.ok&&!['places_depassees'].includes(res.data.error))errors.push(res.data.error);
        if(req.body&&res.data.ok)writes.push(req.body.action);
        return route.fulfill({status:res.code,json:res.data});
      }
      if(url.pathname.startsWith('/api/'))return route.fulfill({status:503,json:{ok:false}});
      const path=resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
      if(!path.startsWith(root+sep)||!existsSync(path))return route.fulfill({status:404});
      return route.fulfill({path});
    });
    await page.addInitScript({path:'node_modules/axe-core/axe.min.js'});
    async function visit(){
      await page.goto(origin);
      await page.waitForFunction(id=>window.DIAVICIN_USER?.userId===id,user.userId);
    }
    await visit();
    const native=buildRegistry().filter(r=>r.origin==='native');
    const missing=await page.evaluate(rows=>{
      const missed=[];
      for(const {module,form,kind} of rows){
        document.querySelector(`#nav button[data-id="${module}"]`).click();
        Array.from(document.querySelectorAll('#forms button')).find(b=>b.dataset.f===form).click();
        if(document.getElementById('formTitle').textContent!==form)missed.push([module,form,'titre']);
        if(document.getElementById('previewRecordsLoad').disabled!==(kind==='specialise'))missed.push([module,form,'accès générique']);
        if(kind==='generique')continue;
        if(!['financeRead','ops03','hrDossier','saas','portal','decision','specializedProposal','specializedRead']
          .some(k=>document.getElementById(k+'Panel').getClientRects().length>0))missed.push([module,form]);
      }
      return missed;
    },native);
    assert.deepEqual(missing,[]);
    await select('admin','Utilisateurs');
    assert.equal(await page.locator('#decisionPanel').isVisible(),true);
    const setSession=async u=>page.evaluate(detail=>window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail})),u);
    await setSession({...user,mfa:false});
    assert.equal(await page.locator('#decisionPanel').isVisible(),false);
    await setSession(user);
    await select('referentiels','Tiers');
    await open();
    for(const [key,value] of Object.entries({code:'FICTIF-A',identity:'FICTIF-001',from:'2027-01-01',to:'2027-03-31'}))
      await page.locator(`#decisionFields [name="${key}"]`).fill(value);
    // Une actualisation de la vue ne doit pas perdre une saisie en cours.
    await page.evaluate(()=>document.querySelector('#forms .active').click());
    assert.equal(await page.locator('#decisionFields [name=code]').inputValue(),'FICTIF-A');
    await page.locator('#decisionForm button').click();
    await page.locator('#decisionRows').getByText(/À relire/).waitFor();
    assert.equal(await page.locator('#decisionRows button').count(),0);
    await audit();
    await select('referentiels','Banques');
    assert.equal(await page.locator('#decisionRows p').count(),0);
    assert.equal(await page.locator('#decisionPanel').evaluate(p=>p.open),false);
    user=business(12);
    await page.setViewportSize({width:390,height:844});
    await visit();
    await select('referentiels','Tiers');
    await open();
    await page.locator('#decisionRows').getByRole('button',{name:'Valider'}).click();
    await page.locator('#decisionRows').getByText(/Validé v2/).waitFor();
    await audit();
    await setSession(null);
    assert.equal(await page.locator('#decisionPanel').isVisible(),false);
    assert.equal(await page.locator('#decisionRows p, #decisionFields input').count(),0);
    user=business(21);
    await visit();
    await select('referentiels','Tiers');
    await open();
    assert.equal(await page.locator('#decisionRows p').count(),0);
    assert.deepEqual(writes,['propose','approve']);
    // Les parcours supplémentaires utilisent les mêmes handlers et le même PostgreSQL.
    const a=actor(11),b=actor(12),source=id(900),dossier=id(901),portalRecord=id(902),doc=id(903),victim=actor(15);
    await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','admin')",[victim.userId,victim.email]);
    await db.query("insert into memberships values($1,$2,'admin')",[a.companyId,victim.userId]);
    await db.query("insert into records(id,company_id,module,form,status,created_by,data,amount_ttc) values($1,$2,'finance','Encaissements','Validé',$3,$4,12.30)",[source,a.companyId,id(14),JSON.stringify({'Référence':'FICTIF-SOURCE'})]);
    await db.query("insert into records(id,company_id,module,form,status,created_by,data) values($1,$2,'crm','Clients / acquéreurs','Validé',$3,$4)",[portalRecord,a.companyId,id(14),JSON.stringify({'Référence':'FICTIF-PORT'})]);
    await db.query("insert into finance_periods values($1,'FICTIF-P','2027-01-01','2027-12-31','Ouverte')",[a.companyId]);
    await db.query("insert into finance_accounts values($1,'FICTIF-D','Fictif',true,true),($1,'FICTIF-C','Fictif',true,true)",[a.companyId]);
    await db.query("insert into finance_journals values($1,'FICTIF-J','Fictif',true)",[a.companyId]);
    async function switchUser(n,role='admin',product='business'){
      user={...actor(n,role,product),name:'FICTIF',company:'FICTIF',permissions:ROLES[role].perms};
      await visit();
    }
    async function decideForm(module,form,kind,field){
      await select(module,form);
      await page.locator('#decisionPanel').evaluate(p=>p.open=true);
      if(await page.locator('#decisionKind').inputValue()!==kind)await page.locator('#decisionKind').selectOption(kind);
      if(field)await page.locator('#decisionFields [name="'+field+'"]').waitFor();
      await page.locator('#decisionStatus').getByText(/dossier\(s\) sur cette page/).waitFor();
    }
    async function fill(data){
      for(const [k,v] of Object.entries(data)){
        const f=page.locator('#decisionFields [name="'+k+'"]');
        if(await f.evaluate(x=>x.tagName)==='SELECT')await f.selectOption(String(v));else await f.fill(String(v));
      }
    }
    async function propose(data){
      await fill(data);await page.locator('#decisionForm > button').click();
      await page.locator('#decisionRows').getByText(/À relire/).waitFor();
    }
    async function approve(module,form,kind,field){
      await switchUser(12);await decideForm(module,form,kind,field);
      await page.locator('#decisionRows').getByRole('button',{name:'Valider'}).click();
      await page.locator('#decisionRows').getByText(/Validé v2/).waitFor();
    }
    await switchUser(11);
    await decideForm('compta','Écritures','finance_post','source');
    await propose({source,sourceVersion:1,period:'FICTIF-P',journal:'FICTIF-J',date:'2027-01-02',debit:'FICTIF-D',credit:'FICTIF-C',cents:1230});
    await approve('compta','Écritures','finance_post','source');
    await page.locator('#financeReadPanel').evaluate(p=>p.open=true);
    await page.locator('#financeReadLoad').click();await page.locator('#financeReadRows').getByText('1230',{exact:true}).first().waitFor();
    const posting=(await db.query("select id from finance_postings where period_code='FICTIF-P'")).rows[0].id;
    await switchUser(11);await decideForm('compta','Écritures','finance_reverse','posting');await propose({posting,period:'FICTIF-P',journal:'FICTIF-J',date:'2027-01-02'});
    await approve('compta','Écritures','finance_reverse','posting');
    await switchUser(11);await decideForm('compta','Clôture','finance_close','period');await propose({period:'FICTIF-P'});
    await approve('compta','Clôture','finance_close','period');
    await switchUser(11);await decideForm('admin','Utilisateurs','revoke','subject');await propose({subject:victim.userId,role:'admin'});
    await approve('admin','Utilisateurs','revoke','subject');
    await switchUser(11);await decideForm('workflow','Notifications','notice_queue','record');await propose({record:portalRecord,event:'validation'});
    await approve('workflow','Notifications','notice_queue','record');
    await decideForm('workflow','Notifications','workflow_inbox');await page.locator('#decisionRows').getByRole('button',{name:'Marquer comme lu'}).click();
    await page.waitForFunction(()=>document.querySelector('#decisionRows p')&&!document.querySelector('#decisionRows button'));
    await switchUser(11);await decideForm('admin','Sociétés / dossiers','portal_link','dossier');await propose({dossier,record:portalRecord,subject:id(14),kind:'buyer',recordVersion:1,ref:'FICTIF-PORT'});
    await approve('admin','Sociétés / dossiers','portal_link','dossier');
    await switchUser(14,'editor','portal');await select('portails','Portail acquéreur');
    await page.locator('#portalPanel').evaluate(p=>p.open=true);await page.locator('#portalLoad').click();await page.locator('#portalRows').getByText(/FICTIF-PORT/).waitFor();
    await select('portails','Demandes externes');await page.locator('#portalPanel').evaluate(p=>p.open=true);await page.locator('#portalDossier').fill(dossier);await page.locator('#portalCategory').selectOption('document');await page.locator('#portalCreate').click();await page.locator('#portalRows p').waitFor();
    await select('portails','Portail acquéreur');await page.locator('#portalPanel').evaluate(p=>p.open=true);await page.locator('#portalLoad').click();
    page.once('dialog',dialog=>dialog.accept());await page.locator('#portalRows').getByRole('button',{name:/Retirer définitivement/}).click();
    await page.locator('#portalStatus').getByText(/0 élément/).waitFor();
    await switchUser(11);await decideForm('admin','Rôles & permissions','hr_grant','subject');
    const dates=(await db.query("select current_date::text f,(current_date+30)::text t")).rows[0];
    await propose({subject:id(13),employee:id(904),permission:'employee_read',state:'grant',from:dates.f,to:dates.t});
    await approve('admin','Rôles & permissions','hr_grant','subject');
    await switchUser(11);await decideForm('ged','Documents','ged_intake','document');await propose({document:doc,revision:1,ref:'FICTIF-GED-RECETTE'});
    await approve('ged','Documents','ged_intake','document');
    await switchUser(11);await decideForm('ged','Scan OCR','ged_check','document');await fill({document:doc,revision:1,ref:'FICTIF-GED-RECETTE'});
    await page.locator('#decisionFields').getByRole('button',{name:'Extraire le texte du PDF privé'}).click();
    await page.waitForFunction(()=>document.querySelector('#decisionFields [name=ocr]')?.value==='FICTIF-GED-RECETTE',null,{timeout:30000});
    await page.locator('#decisionForm > button').click();await page.locator('#decisionRows').getByText(/À relire/).waitFor();
    await approve('ged','Validation OCR','ged_check','document');
    await select('ged','Classement GED');await page.locator('#ops03Panel').evaluate(p=>p.open=true);await page.locator('#ops03Load').click();await page.locator('#ops03Scope option').waitFor({state:'attached'});
    await page.locator('#ops03Create').click();await page.locator('#ops03Rows p').waitFor();
    await switchUser(11,'admin','saas');
    async function saasPage(form){await select('saas',form);await page.locator('#saasPanel').evaluate(p=>p.open=true)}
    async function saasCreate(form,data){
      await saasPage(form);
      for(const [key,value] of Object.entries(data)){const f=page.locator('#saasFields [data-key="'+key+'"]');if(await f.evaluate(x=>x.tagName)==='SELECT')await f.selectOption(String(value));else await f.fill(String(value))}
      await page.locator('#saasCreate').click();await page.locator('#saasRows p').first().waitFor();
      await page.waitForFunction(()=>!document.querySelector('#saasCreate').disabled);
      return receipts.findLast(r=>r.path==='/api/saas'&&r.action==='create').data.record;
    }
    const tenant=await saasCreate('Tenants',{code:'FICTIF-T',state:'draft'});
    const plan=await saasCreate('Plans & licences',{code:'FICTIF-P',seat_limit:2});
    await switchUser(12,'admin','saas');await saasPage('Tenants');await page.locator('#saasLoad').click();await page.locator('#saasRows').getByRole('button',{name:'Activer en simulation'}).click();await page.locator('#saasRows').getByText(/active/).waitFor();
    await switchUser(11,'admin','saas');await saasCreate('Abonnements',{tenant_id:tenant.id,plan_id:plan.id});
    await saasCreate('Consommation',{tenant_id:tenant.id,period:'2027-01',metric:'seats',declared_value:2});
    await switchUser(12,'admin','saas');await saasPage('Abonnements');await page.locator('#saasLoad').click();
    await page.locator('#saasRows').getByText(/Places déclarées 2\/2/).waitFor();await page.locator('#saasRows').getByRole('button',{name:'Activer en simulation'}).click();await page.locator('#saasRows').getByText(/active/).waitFor();
    await switchUser(11,'admin','saas');await saasCreate('Consommation',{tenant_id:tenant.id,period:'2027-02',metric:'seats',declared_value:3});
    await saasPage('Abonnements');await page.locator('#saasLoad').click();await page.locator('#saasRows').getByText(/quota dépassé/).waitFor();
    await audit();
    assert.equal((await db.query("select count(*)::int n from finance_postings where period_code='FICTIF-P'")).rows[0].n,2);
    assert.equal((await db.query("select count(*)::int n from workflow_receipts")).rows[0].n,1);
    assert.equal((await db.query("select count(*)::int n from portal_withdrawals")).rows[0].n,1);
    const proved=[...new Set(receipts.filter(r=>r.status===200||r.status===201).map(r=>r.path+' '+r.kind+' '+r.action))].sort();
    console.log('REC04 parcours HTTP/UI réellement exécutés',JSON.stringify(proved));
    assert.deepEqual(errors,[]);
    assert.equal(violations.length,0);
    console.log('REC04 Chromium',browser.version(),'— 119 écrans génériques, 54 panneaux, circuits spécialisés et isolation de recette. Sessions et transport simulés.',login?'PostgreSQL natif':'PGlite');
  });
}finally{console.log('Erreurs navigateur',errors.slice(0,5));await browser.close()}
