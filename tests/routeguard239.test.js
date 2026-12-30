import a from 'node:assert';import {guardRoute,ROUTES} from '../api/_lib/route-guard.js';
const editor={role:'editor',email:'e@x.local',company:'A',product:'business'};
a.equal(guardRoute(null,'GET','/api/health').allowed,true);
a.equal(guardRoute(editor,'POST','/api/cloudinary/sign',{company:'A'}).allowed,true);
a.equal(guardRoute(editor,'POST','/api/cloudinary/sign',{company:'B'}).reason,'societe_refusee');
a.equal(guardRoute(editor,'PUT','/api/records').reason,'route_inconnue');
a.equal(guardRoute({role:'viewer',product:'business'},'POST','/api/records').allowed,false);
a.equal(Object.keys(ROUTES).length,9);
console.log('routeguard239 OK');
