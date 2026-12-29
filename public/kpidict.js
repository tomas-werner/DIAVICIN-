// DIAVICIN Dictionnaire KPI 192 / 15 domaines — KPI validés par Yassine le 2026-12-29, seuils paramétrés par la société, aucun seuil imposé.
(function(){
const FIELDS=['code','domaine','nom','definition','formule','numerateur','denominateur','unite','frequence','source','formulaires','proprietaire','validateur','seuilAlerte','seuilCritique','sens','fraicheur','historique','drillDown','test','statut'];
const D={
'Direction':['Taux de réalisation des objectifs','Écart budget vs réel','Rentabilité nette programme','Marge brute globale','Délai moyen de décision','Risques critiques ouverts','Conformité des reportings','Trésorerie disponible jours','Endettement net / EBITDA','Retour sur capitaux employés','Satisfaction parties prenantes','Taux de clôture des actions comité'],
'Foncier':['Surface foncière sécurisée','Coût foncier par m²','Taux de faisabilité positive','Délai acquisition moyen','Titres fonciers régularisés','Permis obtenus / déposés','Quotes-parts non régularisées','Servitudes bloquantes','Budget foncier consommé','Pipeline foncier qualifié','Prix moyen terrain par zone','Conditions suspensives échues'],
'Projets':['Avancement physique pondéré','Avancement financier','Écart planning jours','Budget engagé / budget initial','Budget facturé / engagé','Réserves ouvertes par programme','PV signés / attendus','Délai programme moyen','Coût par m² construit','Versions de plans actives','Clôtures contrôlées','Risques projet critiques','Jalons atteints à temps'],
'Stock immobilier':['Lots disponibles','Taux de disponibilité','Prix moyen par m²','Rotation du stock','Options expirées','Conflits double-vente détectés','Surface vendable totale','Lots invendus > 180 jours','Remises moyennes accordées','Vitrine publiée opt-in','Historique statuts complet','Typologies en rupture','Valeur du stock au prix affiché'],
'CRM & commercial':['Prospects qualifiés','Taux conversion prospect-réservation','Visites par prospect','Délai première réponse','Relances en retard','Budget pipeline','Sources de leads efficaces','Réclamations ouvertes','Satisfaction client','Commissions sur encaissé','Consentements CNDP valides','Doublons tiers détectés','Offres en attente'],
'Ventes & VEFA':['Réservations du mois','VEFA signées','Appels de fonds émis','Appels encaissés / émis','Impayés VEFA','Désistements','Livraisons réalisées','Solde acquéreurs','Trop-perçus','Séquestres bloqués','Délai réservation-livraison','Avenants en cours','Actes notariés signés'],
'Chantier':['Situations validées','Attachements en retard','Réserves levées / ouvertes','Retenues de garantie','Pénalités de retard','Courbe S écart','Accidents chantier','Ordres de service ouverts','Réceptions provisoires','Réceptions définitives','Journal chantier à jour','Marchés avenants ratio','Qualité réception'],
'Achats':['Demandes en attente','Délai commande moyen','Comparatifs offres réalisés','Économies achats','Contrôle budget disponible','Rapprochement 3-way conforme','Fournisseurs évalués','Commandes en retard','Engagements ouverts','Factures fournisseurs impayées','Retenues garantie fournisseurs','Appels d’offres clôturés','Dépendance fournisseur'],
'Stocks & magasin':['Valeur du stock','Ruptures de stock','Rotation des articles','Inventaires réalisés','Écarts inventaire','Transferts en cours','Alertes stock actives','Outillage disponible','Lots périmés','Seuils réappro atteints','Emplacements occupés','Sorties sans bon','Valorisation CMP/FIFO écart'],
'Finance & trésorerie':['Trésorerie 13 semaines','Encaissements du mois','Décaissements du mois','Séquestres à débloquer','Crédits échéances à venir','Coût moyen de la dette','Limites paiement dépassées','Prévisionnel vs réalisé','Délai moyen encaissement','Délai moyen paiement','Financements actifs','Garanties émises','Alertes trésorerie'],
'Comptabilité & fiscalité':['Écritures équilibrées','Lettrage automatique taux','Clôtures période à temps','États de synthèse produits','TVA collectée','TVA déductible','Crédit TVA reporté','Déclarations déposées à temps','Retenues à la source','Contrôles fiscaux ouverts','Auxiliaires rapprochés','Analytique programme complète','Écarts rapprochement bancaire'],
'RH & paie':['Effectif actif','Turnover','Congés en attente','Absences du mois','Masse salariale','Coût moyen par salarié','Formations réalisées','Évaluations clôturées','Bulletins produits','Déclarations CNSS/AMO à temps','Avances en cours','Recrutements ouverts','Accidents du travail'],
'Locatif & syndic':['Taux occupation locative','Loyers encaissés / appelés','Impayés locatifs','Dépôts de garantie détenus','Baux renouvelés','États des lieux signés','Charges copropriété appelées','Appels de charges impayés','AG tenues / planifiées','Travaux copropriété en cours','Incidents syndic ouverts','Quittances émises','Régularisations charges'],
'SAV & qualité':['Tickets SAV ouverts','Délai moyen résolution','SLA respectés','Garanties actives','Interventions planifiées','Non-conformités ouvertes','Audits réalisés','Incidents HSE','Actions correctives clôturées','Satisfaction après intervention','Pièces détachées consommées','Permis de travail actifs','Réclamations récurrentes'],
'BI & SaaS':['KPI calculés à jour','Fraîcheur des données','Snapshots BI produits','Rapports générés','Alertes KPI déclenchées','Tenants actifs','Licences utilisées','Tickets support ouverts','Consommation par tenant','Disponibilité supervision','Exports réalisés','Utilisateurs actifs']};

const META={
'Direction':['Direction générale','Direction & pilotage : Objectifs & KPI, Décisions & comités, Risques & conformité, Reporting consolidé','mensuelle'],
'Foncier':['Juriste / Foncier','Foncier & développement : Prospection, Faisabilité, Acquisition, Titres fonciers, Permis','mensuelle'],
'Projets':['Chef de projet immobilier','Projets immobiliers : Programmes, Phases & planning, Budget projet, Avancement, Clôture','hebdomadaire'],
'Stock immobilier':['Directeur commercial','Stock immobilier : Lots / unités, Disponibilités, Prix & grilles, Options & réservations','hebdomadaire'],
'CRM & commercial':['Directeur commercial','CRM & commercial : Prospects, Visites, Offres, Réservations, Réclamations','hebdomadaire'],
'Ventes & VEFA':['Directeur commercial','Ventes & VEFA : Réservations, VEFA & jalons, Appels de fonds, Désistements, Livraisons','hebdomadaire'],
'Chantier':['Directeur technique','Chantier & travaux : Situations, Attachements, Réceptions, Réserves, Journal','hebdomadaire'],
'Achats':['Acheteur','Achats & fournisseurs : Demandes, Appels d’offres, Commandes, Réceptions, Évaluation','hebdomadaire'],
'Stocks & magasin':['Magasinier / Stock','Stocks & magasin : Articles, Entrées / sorties, Inventaires, Transferts, Alertes','hebdomadaire'],
'Finance & trésorerie':['Trésorier','Finance & trésorerie : Budgets, Prévisions, Encaissements, Décaissements, Séquestres, Crédits','hebdomadaire'],
'Comptabilité & fiscalité':['Comptable','Comptabilité : Écritures, Lettrage, Clôture, États de synthèse ; Fiscalité : TVA, Déclarations','mensuelle'],
'RH & paie':['Directeur RH','RH : Employés, Recrutement, Congés, Évaluations, Formation ; Paie : Bulletins, CNSS / AMO','mensuelle'],
'Locatif & syndic':['Gestion locative','Locatif : Baux, Loyers & charges, Impayés ; Syndic : Appels de charges, AG, Incidents','mensuelle'],
'SAV & qualité':['SAV / Maintenance','SAV : Tickets, Interventions, Garanties, Satisfaction ; Qualité : Non-conformités, Audits, HSE','hebdomadaire'],
'BI & SaaS':['Contrôleur de gestion','Analyse & BI : Ratios, Budgets vs réel, Exports ; SaaS : Tenants, Licences, Support, Supervision','quotidienne']};
const low=s=>String(s).toLowerCase();
function classify(nom){
 const n=low(nom);let type='count',a='Nombre d’éléments correspondant au critère « '+nom+' » sur la période',b='',unit='nombre';
 const pct=(x,y)=>{type='percent';a=x;b=y;unit='%'};const ratio=(x,y,u='x')=>{type='ratio';a=x;b=y;unit=u};
 const avg=(x,y,u)=>{type='average';a=x;b=y;unit=u};const diff=(x,y,u='MAD')=>{type='difference';a=x;b=y;unit=u};
 const sum=(x,u='MAD')=>{type='sum';a=x;b='';unit=u};
 if(nom.includes(' / ')){const [x,y]=nom.split(' / ');if(/ebitda/.test(n))ratio(x,y);else pct(x,y)}
 else if(/prévisionnel vs réalisé/.test(n)){type='percentAbs';a='Réalisé − prévisionnel';b='|Prévisionnel|';unit='%'}
 else if(/trésorerie disponible jours/.test(n))ratio('Trésorerie disponible','Décaissements quotidiens moyens','jours');
 else if(/trésorerie 13 semaines/.test(n))sum('Somme des flux nets prévisionnels des 13 semaines');
 else if(/rentabilité nette/.test(n))pct('Résultat net du programme','Chiffre d’affaires du programme');
 else if(/marge brute/.test(n))pct('Marge brute (produits − coûts directs)','Produits');
 else if(/retour sur capitaux/.test(n))pct('Résultat d’exploitation après impôt saisi','Capitaux employés moyens');
 else if(/coût moyen de la dette/.test(n))pct('Charges d’intérêts de la période','Encours moyen de dette');
 else if(/crédit tva reporté/.test(n)){type='maxZeroDifference';a='TVA déductible';b='TVA collectée';unit='MAD'}
 else if(/écart|valorisation cmp\/fifo/.test(n))diff('Valeur réelle / première valeur','Valeur de référence / seconde valeur',/planning|délai/.test(n)?'jours':/courbe s/.test(n)?'points':/budget/.test(n)?'MAD':'unité du KPI');
 else if(/avancement (physique|financier)/.test(n))pct('Somme (avancement × pondération)','Somme des pondérations');
 else if(/taux|conformité|satisfaction|occupation|disponibilité|rotation|turnover|lettrage|auxiliaires rapprochés|analytique.*complète|historique statuts complet|consentements.*valides|qualité réception|sla respectés|disponibilité supervision|licences utilisées|budget.*consommé|budget engagé|budget facturé|dépendance fournisseur|sources de leads/.test(n)){
   if(/satisfaction/.test(n))avg('Somme des notes de satisfaction saisies','Nombre de réponses','note moyenne');
   else if(/rotation/.test(n))ratio('Sorties / ventes de la période','Stock moyen');
   else pct('Éléments conformes, réalisés ou concernés : '+nom,'Total du périmètre de référence : '+nom)}
 else if(/délai moyen|délai .*moyen|délai première|délai réservation|délai programme/.test(n))avg('Somme des délais observés en jours','Nombre de dossiers observés','jours');
 else if(/coût .*par m²|prix moyen .*par m²|prix moyen terrain/.test(n))ratio('Montant total concerné','Surface totale en m²','MAD/m²');
 else if(/coût par m²/.test(n))ratio('Coût total de construction','Surface construite en m²','MAD/m²');
 else if(/par programme|par salarié|par prospect|par tenant/.test(n))avg('Total mesuré : '+nom,'Nombre d’unités du périmètre','valeur moyenne');
 else if(/économies achats/.test(n))diff('Prix de référence / budget approuvé','Prix obtenu');
 else if(/contrôle budget disponible/.test(n))diff('Budget approuvé','Engagements ouverts');
 else if(/valeur|solde|masse salariale|budget pipeline|impayés|trop-perçus|séquestres|retenues|pénalités|encaissements|décaissements|tva collectée|tva déductible|retenues à la source|commissions|dépôts de garantie|charges copropriété appelées|appels de charges impayés|consommation/.test(n))sum('Somme des montants validés du périmètre : '+nom);
 else if(/surface/.test(n))sum('Somme des surfaces du périmètre : '+nom,'m²');
 else if(/fraîcheur/.test(n))avg('Somme des âges des données en heures','Nombre de sources mesurées','heures');
 const formule=type==='percent'?a+' / '+b+' × 100':type==='percentAbs'?a+' / '+b+' × 100':type==='ratio'||type==='average'?a+' / '+b:type==='difference'?a+' − '+b:type==='maxZeroDifference'?'MAX('+a+' − '+b+' ; 0)':a;
 const sens=/délai|retard|risque|impayé|rupture|accident|non-conformité|dépassement|endettement|turnover|réclamation|ticket.*ouvert|écart|coût|pénalité|désistement|option.*expirée|conflit|doublon|bloquant|échue|en attente|incident|alerte|périmé|sans bon/.test(n)?'plus bas = mieux':/taux de réalisation|conversion|satisfaction|conformité|disponibilité|occupation|clôture des actions|encaissés|signé|obtenu|levées|respectés|à jour|complète|valides/.test(n)?'plus haut = mieux':'à interpréter avec cible et contexte';
 return{type,numerateur:a,denominateur:b,formule,unite:unit,sens,justification:'Formule validée : '+formule+'. Le résultat n’est calculé que si les variables et la source sont renseignées ; sinon nd motivé, aucune valeur inventée.'};
}
function dictionary(){const out=[];let n=0;for(const [dom,names] of Object.entries(D)){const meta=META[dom]||['Contrôleur de gestion','saisies DIAVICIN','mensuelle'];for(const nom of names){n++;const c=classify(nom),code='KPI-'+String(n).padStart(3,'0');out.push({code,domaine:dom,nom,definition:'Mesure validée de « '+nom+' » sur la société, le périmètre et la période sélectionnés.',formule:c.formule,numerateur:c.numerateur,denominateur:c.denominateur,unite:c.unite,frequence:meta[2],source:meta[1],formulaires:meta[1],proprietaire:meta[0],validateur:'Direction / Contrôle de gestion',seuilAlerte:'à paramétrer par la société',seuilCritique:'à paramétrer par la société',sens:c.sens,fraicheur:'date de la mesure et de la source',historique:'mesures conservées par période, sans écrasement',drillDown:'formulaires sources du domaine',test:'Contrôle '+code+' : variables, source, justification et dénominateur non nul si applicable',statut:'validé',typeCalcul:c.type,justification:c.justification,validePar:'Yassine',dateValidation:'2026-12-29',versionValidation:'KPI-2026-12-29-v1'})}}return out}
function build(entries){const dict=dictionary();const byDomain={};for(const k of dict)byDomain[k.domaine]=(byDomain[k.domaine]||0)+1;return{total:dict.length,domains:Object.keys(byDomain).length,fields:FIELDS.length,byDomain,rows:dict,validated:dict.filter(k=>k.statut==='validé').length,withFormula:dict.filter(k=>k.formule&&k.justification).length,versionValidation:'KPI-2026-12-29-v1',saisies:(entries||[]).length,mention:'192 KPI validés par Yassine le 2026-12-29 ; formules et justifications intégrées, seuils à paramétrer par la société, aucun seuil inventé.'}}
const api={build,dictionary,FIELDS,classify,META};if(typeof window!=='undefined')window.DIAVICIN_KPIDICT=api;if(typeof module!=='undefined')module.exports=api;})();
