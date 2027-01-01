import a from 'node:assert';import fs from 'node:fs';
const sql=fs.readFileSync(new URL('../db/rls-force-proof.sql',import.meta.url),'utf8');
const doc=fs.readFileSync(new URL('../docs/PORTES-P0-PREPARATION.md',import.meta.url),'utf8');
a.ok((sql.match(/force row level security/g)||[]).length>=6);
a.match(sql,/nobypassrls/);a.match(sql,/role_applicatif_non_conforme/);a.match(sql,/pg_has_role/);a.doesNotMatch(sql,/^alter role diavicin_app/im);a.match(sql,/rollback/);a.match(sql,/NON EXÉCUTÉ/);
a.doesNotMatch(sql+doc,/postgres(?:ql)?:\/\/[^\s]+:[^\s@]+@/);
for(const n of['DATABASE_URL','DIAVICIN_ADMIN_EMAIL','DIAVICIN_ADMIN_PASSWORD_HASH','DIAVICIN_SESSION_SECRET','CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'])a.ok(doc.includes(n),n);
a.match(doc,/saisie sécurisée/);a.match(doc,/production_authorized:false/);
console.log('neonpack236 OK');
