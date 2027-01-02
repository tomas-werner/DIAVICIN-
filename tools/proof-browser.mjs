import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {existsSync} from 'node:fs';
import {fixture,actor} from '../tests/helpers/preview.mjs';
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
    const handler=operationsHandler({
      authorize:async()=>user,
      env:{VERCEL_ENV:'preview',DIAVICIN_OPERATIONS_PREVIEW_ENABLED:'1',DIAVICIN_DB_PREVIEW_ENABLED:'1',DATABASE_URL:'fixture'},
      connect:login??(async()=>{
        await db.query('set role diavicin_app');
        return {query:(...args)=>db.query(...args),end:()=>db.query('reset role')};
      })
    });
    await page.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      if(url.origin!==origin){errors.push('origine étrangère');return route.abort()}
      if(url.pathname==='/api/auth/me')return route.fulfill({json:{ok:true,user,authConfigured:true}});
      if(url.pathname==='/api/operations'){
        const req={headers:request.headers(),query:Object.fromEntries(url.searchParams),method:request.method(),
          body:request.method()==='POST'?request.postDataJSON():undefined};
        const res={setHeader(){},status(code){this.code=code;return this},json(data){this.data=data}};
        await handler(req,res);
        if(!res.data.ok)errors.push(res.data.error);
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
    assert.deepEqual(errors,[]);
    assert.equal(violations.length,0);
    console.log('REC04 Chromium',browser.version(),'— 119 écrans génériques et 54 panneaux, tiers proposé puis approuvé par un autre utilisateur, société isolée. Sessions et transport simulés.',login?'PostgreSQL natif':'PGlite');
  });
}finally{console.log('Erreurs navigateur',errors.slice(0,5));await browser.close()}
