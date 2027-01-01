// COL-02 : collecte de métadonnées publiques, séparée des données ERP.
// Aucun appel au chargement ; adaptateur à injecter et budget FREE explicite.
const DOI = /^10\.\d{4,9}\/[a-z0-9._;()/:+-]+$/i;
export function canonicalDoi(value) {
  if (typeof value !== 'string' || value.length > 255) return null;
  const doi = value.trim().replace(/^(?:https:\/\/doi\.org\/|doi:\s*)/i, '').toLowerCase();
  return DOI.test(doi) ? doi : null;
}
function publicHttps(value) {
  if (typeof value !== 'string' || value.length > 500) return null;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password && !u.search && !u.hash ? u.href : null;
  } catch { return null; }
}
export function normalizeCrossref(payload, expectedDoi) {
  const m = payload?.message;
  const doi = canonicalDoi(m?.DOI);
  if (!doi || doi !== canonicalDoi(expectedDoi) || payload?.status !== 'ok') return null;
  const title = Array.isArray(m.title) && typeof m.title[0] === 'string' ? m.title[0].trim() : '';
  if (!title || title.length > 500 || /[\u0000-\u001f]/.test(title)) return null;
  const rawYear = m.published?.['date-parts']?.[0]?.[0];
  const year = Number.isSafeInteger(rawYear) && rawYear >= 1000 && rawYear <= 9999 ? rawYear : null;
  const licenseLinks = Object.freeze([...new Set((Array.isArray(m.license) ? m.license : [])
    .slice(0, 20).map(l => publicHttps(l?.URL)).filter(Boolean))]);
  return Object.freeze({ doi, title, year, url: 'https://doi.org/' + doi, provider: 'crossref',
    licenseLinks, rightsVerified: false });
}
// Uniquement côté serveur, instance courte ; aucune relance automatique.
// L'intégrateur doit confirmer la gratuité sans dépassement, les droits et le transport.
export function createCrossrefCollector({ fetchMetadata, freeConfirmed, maxRequests = 3 } = {}) {
  const cache = new Map();
  let requests = 0, suspended = false, inFlight = false;
  const enabled = freeConfirmed === true && typeof fetchMetadata === 'function'
    && Number.isSafeInteger(maxRequests) && maxRequests >= 1 && maxRequests <= 10;
  const deny = reason => ({ ok: false, reason, networkPerformed: false });
  async function get(value) {
    const doi = canonicalDoi(value);
    if (!doi) return deny('doi_invalide');
    if (!enabled) return deny('free_non_confirme');
    if (cache.has(doi)) return { ok: true, source: cache.get(doi), cached: true, networkPerformed: false };
    if (suspended) return deny('collecte_suspendue');
    if (inFlight) return deny('requete_en_cours');
    if (requests >= maxRequests) return deny('quota_local_atteint');
    requests++; inFlight = true;
    try {
      const response = await fetchMetadata('https://api.crossref.org/works/' + encodeURIComponent(doi),
        { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } });
      if ([401, 403, 429].includes(response?.status)) {
        suspended = true;
        return { ok: false, reason: 'fournisseur_suspendu', status: response.status, networkPerformed: true };
      }
      if (response?.status !== 200) return { ok: false, reason: 'reponse_non_ok', networkPerformed: true };
      const raw = await response.text();
      if (typeof raw !== 'string' || Buffer.byteLength(raw, 'utf8') > 1024 * 1024)
        return { ok: false, reason: 'reponse_trop_grande', networkPerformed: true };
      const source = normalizeCrossref(JSON.parse(raw), doi);
      if (!source) return { ok: false, reason: 'metadonnees_invalides', networkPerformed: true };
      cache.set(doi, source);
      return { ok: true, source, cached: false, networkPerformed: true };
    } catch { return { ok: false, reason: 'collecte_indisponible', networkPerformed: true }; }
    finally { inFlight = false; }
  }
  return Object.freeze({ get, status: () => ({ enabled, requests, suspended, cacheSize: cache.size, maxRequests: enabled ? maxRequests : 0 }) });
}
