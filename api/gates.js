// Registre P0 : preuve distincte de configuration, aucun auto-GO même si toutes les variables existent.
import {authConfigured} from './_lib/auth.js';
export function gates(env=process.env){
 const gate=(id,label,etape,configured=false,localProven=false)=>({id,label,ok:false,configured,localProven,etape});
 const g=[
 gate('auth','Identité, RBAC et ABAC','Login réel Preview, association identité/société et matrice des rôles métier',authConfigured(env),true),
 gate('base','Persistance PostgreSQL durable','Pilote, migrations Preview FREE, CRUD, redémarrage, intégration UI',Boolean(env.DATABASE_URL),true),
 gate('rls','Isolation tenant A/B et RLS','Tests SQL inter-tenant, rôle non propriétaire, refus sans contexte',false,true),
 gate('sessions','Sessions, révocation, limiteur','Révocation individuelle, inactivité, appareils et contrôle distribué prouvés',authConfigured(env),true),
 gate('mfa','MFA admin enrôlée et prouvée','Enrôlement sur téléphone et récupération sécurisée',Boolean(env.DIAVICIN_ADMIN_TOTP_SECRET),true),
 gate('anti_double_vente','Anti-double vente transactionnel','Deux connexions réelles, un seul commit, référentiel lot canonique',false,true),
 gate('audit','Journal d’audit durable','Ancre synthétique GitHub vérifiée ; ancrage périodique et indépendant des comptes d’administration à organiser',false,true),
 gate('posting','Posting CGNC humain','Référentiels, période, journal immutable durable et approbation comptable réelle',false,true),
 gate('cloudinary','Cloudinary GED/OCR et quarantaine','Preset signé, accès privé, contrôle octets, antivirus, OCR et validation humaine',Boolean(env.CLOUDINARY_CLOUD_NAME&&env.CLOUDINARY_API_KEY&&env.CLOUDINARY_API_SECRET),true),
 gate('backup','Sauvegarde et restauration','Copie complète Neon et restauration chiffrée locale vérifiées ; stockage hors site durable et objectifs RPO/RTO à accepter',false,true),
 gate('github','Dépôt GitHub privé DIAVICIN','Décision Yassine sur visibilité/renommage, protections branche',false),
 gate('recette','Recette mobile/accessibilité par Yassine','HTTPS local et Chromium vérifiés ; Preview distante, téléphone physique et validation humaine',false,true),
 gate('free','Conditions hébergement FREE et exploitation','Vérifier termes de chaque compte et usage commercial, sans paiement ni déploiement réel',false)
 ];
 return {production_authorized:false,preproduction:true,gates:g,ouvertes:g.filter(x=>!x.ok).length};
}
export default function handler(req,res){res.setHeader('Cache-Control','no-store');if(req.method!=='GET')return res.status(405).json({ok:false,error:'methode'});res.status(200).json({ok:true,service:'DIAVICIN',...gates()});}
