// Portes production DIAVICIN — état honnête, aucun secret exposé (booléens seulement).
import {authConfigured} from './_lib/auth.js';
export function gates(env=process.env){
  const g=[
    {id:'auth',label:'Authentification et rôles configurés',ok:authConfigured(env),etape:'Admin : e-mail + hash + secret de session en env chiffrées'},
    {id:'base',label:'Base Neon/Supabase branchée et prouvée',ok:false,configured:Boolean(env.DATABASE_URL),etape:'Neon FREE : DATABASE_URL en saisie sécurisée, puis migrations + preuve tenant A/B'},
    {id:'rls',label:'Isolation RLS tenant A/B prouvée',ok:false,etape:'Après base : migrations + preuve tenant A/B + sauvegarde restaurée'},
    {id:'cloudinary',label:'Cloudinary GED/OCR branché et prouvé',ok:false,configured:Boolean(env.CLOUDINARY_CLOUD_NAME&&env.CLOUDINARY_API_KEY&&env.CLOUDINARY_API_SECRET),etape:'Cloudinary FREE : clés en saisie sécurisée, puis upload signé + OCR validation humaine prouvés'},
    {id:'mfa',label:'MFA admin enrôlée et prouvée',ok:false,configured:Boolean(env.DIAVICIN_ADMIN_TOTP_SECRET),etape:'Après login admin : enrôlement TOTP sur téléphone + récupération testée'},
    {id:'github',label:'Dépôt GitHub privé DIAVICIN',ok:false,configured:true,etape:'Dépôt public DIAVICIN- actuel : décision Yassine renommage DIAVICIN et/ou passage en privé'},
    {id:'recette',label:'Recette mobile/accessibilité par Yassine',ok:false,etape:'Parcours docs/RECETTE.md sur mobile'},
  ];
  return {production_authorized:false,preproduction:true,gates:g,ouvertes:g.filter(x=>!x.ok).length};
}
export default function handler(req,res){res.setHeader('Cache-Control','no-store');res.status(200).json({ok:true,service:'DIAVICIN',...gates()});}
