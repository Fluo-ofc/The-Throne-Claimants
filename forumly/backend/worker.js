const ALLOWED_ORIGIN = "https://fluo-ofc.github.io";
const FORUM_HOST = "the-throne-claimants.forumactif.com";
const CODE_TTL_MINUTES = 20;

function json(data, status = 200, origin = ALLOWED_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "cache-control": "no-store"
    }
  });
}
function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return [...bytes].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase();
}
async function hash(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
}
function validOrigin(request) {
  return request.headers.get("Origin") === ALLOWED_ORIGIN;
}
function validForumUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === FORUM_HOST;
  } catch { return false; }
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      if (!validOrigin(request)) return new Response(null, { status: 403 });
      return new Response(null, { headers: {
        "access-control-allow-origin": ALLOWED_ORIGIN,
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers": "content-type",
        "access-control-max-age": "86400"
      }});
    }
    if (!validOrigin(request)) return json({ error: "Origine refusée." }, 403, "null");
    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, service: "Forumly TTC account linking", forum: FORUM_HOST });
    }
    if (url.pathname === "/api/link/start" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Requête invalide." }, 400); }
      const { deviceId, characterId, profileUrl } = body || {};
      if (typeof deviceId !== "string" || deviceId.length < 20 || deviceId.length > 100 ||
          typeof characterId !== "string" || characterId.length > 100 ||
          !validForumUrl(profileUrl) || !new URL(profileUrl).pathname.match(/^\/u\d+\/?$/)) {
        return json({ error: "Profil Searys invalide ou informations manquantes." }, 400);
      }
      const code = "FORUMLY-" + randomCode();
      const challengeId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60000).toISOString();
      await env.DB.prepare("DELETE FROM link_challenges WHERE expires_at < ? OR status = 'verified'")
        .bind(new Date().toISOString()).run();
      await env.DB.prepare("INSERT INTO link_challenges (id, device_id, character_id, profile_url, code_hash, expires_at, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')")
        .bind(challengeId, deviceId, characterId, profileUrl, await hash(code), expiresAt).run();
      return json({ challengeId, code, expiresAt, instructions: "Ajoutez ce code à la signature du compte Forumactif, puis publiez un message public où la signature apparaît. Collez ensuite le lien de ce message pour vérifier." });
    }
    if (url.pathname === "/api/link/status" && request.method === "GET") {
      const id = url.searchParams.get("challengeId");
      const deviceId = url.searchParams.get("deviceId");
      if (!id || !deviceId) return json({ error: "Paramètres manquants." }, 400);
      const row = await env.DB.prepare("SELECT status, character_id, expires_at FROM link_challenges WHERE id = ? AND device_id = ?")
        .bind(id, deviceId).first();
      if (!row) return json({ error: "Demande introuvable." }, 404);
      if (row.status !== "verified" && Date.parse(row.expires_at) < Date.now()) {
        await env.DB.prepare("UPDATE link_challenges SET status = 'expired' WHERE id = ?").bind(id).run();
        return json({ status: "expired" });
      }
      return json({ status: row.status, characterId: row.character_id, expiresAt: row.expires_at });
    }
    if (url.pathname === "/api/link/verify" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Requête invalide." }, 400); }
      const { challengeId, deviceId, proofUrl } = body || {};
      if (typeof challengeId !== "string" || typeof deviceId !== "string" || !validForumUrl(proofUrl)) {
        return json({ error: "Lien de preuve invalide." }, 400);
      }
      const row = await env.DB.prepare("SELECT * FROM link_challenges WHERE id = ? AND device_id = ?")
        .bind(challengeId, deviceId).first();
      if (!row || row.status !== "pending") return json({ error: "Demande introuvable ou déjà utilisée." }, 404);
      if (Date.parse(row.expires_at) < Date.now()) return json({ error: "Le code a expiré. Recommencez." }, 410);
      let proof;
      try {
        const response = await fetch(proofUrl, { headers: { "user-agent": "Forumly-Link-Verification/1.0" }, signal: AbortSignal.timeout(8000) });
        if (!response.ok) return json({ error: "Le message public est inaccessible." }, 400);
        proof = await response.text();
      } catch { return json({ error: "Impossible de consulter ce message. Vérifiez le lien public." }, 400); }
      const profileId = new URL(row.profile_url).pathname.match(/^\\/u(\\d+)/)?.[1];
      if (!profileId || !proof.includes("/u" + profileId)) {
        return json({ error: "Le message ne semble pas provenir du profil Searys associé." }, 400);
      }
      const candidates = proof.match(/FORUMLY-[A-F0-9]{8}/g) || [];
      let codeMatch = false;
      for (const candidate of candidates) {
        if (await hash(candidate) === row.code_hash) codeMatch = true;
      }
      if (!codeMatch) return json({ error: "Code non trouvé. Vérifiez que la signature est visible dans ce message et réessayez." }, 400);
      await env.DB.prepare("UPDATE link_challenges SET status = 'verified', verified_at = ? WHERE id = ? AND device_id = ? AND status = 'pending'")
        .bind(new Date().toISOString(), challengeId, deviceId).run();
      return json({ status: "verified", message: "Le profil Forumactif a été vérifié pour ce navigateur." });
    }
    return json({ error: "Route inconnue." }, 404);
  }
};