import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const file=new URL('../public/kpidict.js',import.meta.url),source=fs.readFileSync(file,'utf8');
const sandbox={window:{}};vm.createContext(sandbox);vm.runInContext(source,sandbox);
const dict=sandbox.window.DIAVICIN_KPIDICT.dictionary();
if(dict.length!==192||new Set(dict.map(d=>d.code)).size!==192||dict.some(d=>d.statut!=='validé'||d.versionValidation!=='KPI-2026-12-29-v1'))throw new Error('dictionnaire_public_inattendu');
const rows=dict.map(d=>[d.code,d.typeCalcul,d.formule,d.unite,d.numerateur,d.denominateur]);
const result='// Généré depuis le dictionnaire public validé, sans nouvelle définition.\nexport const KPI_DICTIONARY_VERSION="KPI-2026-12-29-v1";\nexport const KPI_DICTIONARY_SHA256='+JSON.stringify(createHash('sha256').update(source).digest('hex'))+';\nexport const KPI_CONTRACT_ROWS='+JSON.stringify(rows)+';\n';
const target=new URL('../api/_lib/kpi-contract-data.js',import.meta.url);
if(process.argv.includes('--check')){if(fs.readFileSync(target,'utf8')!==result)throw new Error('contrat_kpi_desynchronise')}
else fs.writeFileSync(target,result);
