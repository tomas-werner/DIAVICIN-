import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {scanBytes,scanManifest,scanHistory} from '../tools/p0-repo-scan.mjs';
const fake=['gh','p_','A'.repeat(36)].join('');
assert.deepEqual(scanBytes(Buffer.from(fake)),{github_token:1});
assert.deepEqual(scanBytes(Buffer.from('example.invalid')), {});
const root=mkdtempSync(resolve('.diavicin-pg-scan-'));
const git=(...args)=>execFileSync('git',['-C',root,...args],{stdio:'ignore'});
try{
 git('init');assert.throws(()=>scanHistory(root));git('config','user.name','Synthetic');git('config','user.email','test@example.invalid');
 writeFileSync(join(root,'fixture.txt'),fake);git('add','fixture.txt');git('commit','-m','synthetic fixture');
 writeFileSync(join(root,'fixture.txt'),'clean');git('add','fixture.txt');git('commit','-m','removed synthetic fixture');
 assert.deepEqual(scanManifest(root,['fixture.txt']).findings,{});
 const result=scanHistory(root);assert.equal(result.blobs,2);assert.equal(Object.keys(result.findings).length,1);
 assert(!JSON.stringify(result).includes(fake));
 assert.throws(()=>scanManifest(root,['../outside']));
 symlinkSync('fixture.txt',join(root,'link'));assert.equal(scanManifest(root,['link']).complete,false);
}finally{rmSync(root,{recursive:true,force:true})}
console.log('P0-11 scan redacted, deleted historical blob found, missing/symlink fail closed');
