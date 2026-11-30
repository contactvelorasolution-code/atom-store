import { createClient } from "npm:@supabase/supabase-js@2.119.0";

const allowedOrigins = new Set([
  "https://atom-store-pi.vercel.app",
  "https://atom-store-contactvelorasolution-3816.vercel.app",
]);

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin":
      origin && allowedOrigins.has(origin)
        ? origin
        : "https://atom-store-pi.vercel.app",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
  const reply = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers });
  if (origin && !allowedOrigins.has(origin))
    return reply(403, { error: "Origine non autorisée." });
  if (req.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (req.method !== "POST")
    return reply(405, { error: "Méthode non autorisée." });
  if (Number(req.headers.get("content-length") || 0) > 8192)
    return reply(413, { error: "Requête trop volumineuse." });
  const bearer = req.headers.get("authorization");
  if (!bearer?.startsWith("Bearer "))
    return reply(401, { error: "Connexion requise." });
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: bearer } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  try {
    // Verify the bearer token with Auth; never trust decoded client claims.
    const { data: identity, error: authError } = await userClient.auth.getUser(
      bearer.slice(7),
    );
    if (authError || !identity.user)
      return reply(401, { error: "Session expirée. Reconnectez-vous." });
    const { data: authorized, error: permissionError } = await userClient.rpc(
      "atom_team_authorized",
    );
    if (permissionError || authorized !== true)
      return reply(403, {
        error: "Seul un administrateur actif peut créer un compte.",
      });
    const raw = await req.text();
    if (raw.length > 8192)
      return reply(413, { error: "Requête trop volumineuse." });
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return reply(400, { error: "Requête invalide." });
    }
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const name = String(body.name || "").trim();
    const role = String(body.role || "");
    const password = String(body.password || "");
    const request = String(body.request || "");
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      !name ||
      name.length > 100 ||
      !["admin", "gestionnaire", "vendeur", "livreur"].includes(role) ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        request,
      )
    )
      return reply(400, {
        error: "Vérifiez le nom, l’adresse e-mail et le rôle.",
      });
    if (
      password.length < 12 ||
      password.length > 128 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password)
    )
      return reply(400, {
        error:
          "Mot de passe : 12 caractères minimum, avec majuscule, minuscule et chiffre.",
      });
    // The service key never leaves this server-side function.
    const privileged = createClient(url, service, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const args = {
      p_actor: identity.user.id,
      p_email: email,
      p_name: name,
      p_role: role,
      p_request: request,
      p_user: null as string | null,
    };
    const lookup = async () =>
      privileged.rpc("atom_team_account", { ...args, p_action: "lookup" });
    const first = await lookup();
    if (first.error)
      return reply(400, { error: first.error.message, safeToEdit: true });
    if (first.data.complete)
      return reply(200, { success: true, email, role, resumed: true });
    let id = first.data.id as string | null;
    if (!id) {
      const created = await privileged.auth.admin.createUser({
        email,
        password,
        // These are employee accounts provisioned by an authenticated administrator,
        // not public self-registration; no confirmation email or password email is sent.
        email_confirm: true,
        app_metadata: {
          atom_request: request,
          atom_actor: identity.user.id,
          atom_name: name,
          atom_role: role,
        },
      });
      if (created.error || !created.data.user) {
        const recovered = await lookup();
        if (recovered.error || !recovered.data.id)
          return reply(400, {
            safeToEdit:
              !!created.error && [400, 422].includes(created.error.status || 0),
            error:
              recovered.error?.message ||
              created.error?.message ||
              "Création impossible.",
          });
        id = recovered.data.id;
      } else id = created.data.user.id;
    }
    const finished = await privileged.rpc("atom_team_account", {
      ...args,
      p_action: "finish",
      p_user: id,
    });
    if (finished.error)
      return reply(400, {
        error:
          finished.error.message +
          " Réessayez sans modifier les informations pour reprendre la création.",
      });
    return reply(200, { success: true, email, role });
  } catch {
    // Do not log request bodies, bearer tokens or passwords.
    return reply(500, {
      error: "Création non confirmée. Réessayez avec les mêmes informations.",
    });
  }
});
