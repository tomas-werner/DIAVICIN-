import a from 'node:assert';import {validateUpload} from '../api/_lib/cloudinary-policy.js';
const sha='a'.repeat(64);
const ok=validateUpload({module:'ged',company:'Société A',filename:'contrat.pdf',sizeBytes:1024,sha256:sha});
a.equal(ok.allowed,true);a.equal(ok.folder,'diavicin/societe-a/ged');a.equal(ok.humanValidationRequired,true);a.equal(ok.writePerformed,false);
a.equal(validateUpload({filename:'x.exe',sizeBytes:10,sha256:sha}).reason,'format_refuse');
a.equal(validateUpload({filename:'x.pdf',sizeBytes:999999999,sha256:sha}).reason,'taille_refusee');
a.equal(validateUpload({filename:'x.pdf',sizeBytes:10,sha256:'court'}).reason,'sha256_requis');
console.log('cloudinaryged238 OK');
