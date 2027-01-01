/**
 * Shared pure-fetch token & stock-avatar helpers for the global top 3 free real-time
 * hyper-realistic WebRTC video avatar APIs:
 *   1. Simli Trinity-2   (50 free min/mo, no card)     — app.simli.com
 *   2. Anam Cara-4.1     (30 free min/mo, no card)     — lab.anam.ai
 *   3. HeyGen LiveAvatar (Free Sandbox + trial credits) — app.liveavatar.com
 *
 * All three return `Access-Control-Allow-Origin: *`, so this exact module runs safely
 * inside BOTH Express (Desktop) AND Capacitor Android WebView (Static mode)!
 */

import { AVATAR_PERSONAS } from "./constants.ts";
import type { AvatarPersonaId } from "./types.ts";

const ANAM_FALLBACK_FEMALE = "071b0286-4cce-4808-bee2-e642f1062de3"; // Liv
const LIVEAVATAR_SANDBOX_AVATAR = "dd73ea75-1218-4ef3-92ce-606d5f7fbc0a";

async function resolveAnamAvatarId(
  apiKey: string,
  personaId: AvatarPersonaId,
  explicitId?: string,
): Promise<string> {
  const cleaned = (explicitId || "").trim();
  if (cleaned) return cleaned;

  const persona = AVATAR_PERSONAS[personaId] ?? AVATAR_PERSONAS.anna;
  if (persona.anamAvatarId) return persona.anamAvatarId;

  // Dynamically pick a matching male/female stock avatar from Anam's live catalog
  try {
    const res = await fetch("https://api.anam.ai/v1/avatars", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{ id?: string; name?: string; gender?: string }>;
      };
      const items = Array.isArray(json.data) ? json.data : [];
      const wantedGender = persona.gender === "male" ? "male" : "female";
      const match =
        items.find(
          (a) =>
            typeof a.id === "string" &&
            typeof a.gender === "string" &&
            a.gender.toLowerCase() === wantedGender,
        ) ||
        items.find((a) => typeof a.id === "string" && a.id.trim().length > 0);
      if (match?.id) return match.id;
    }
  } catch {
    // Fall through to verified stock avatar
  }
  return ANAM_FALLBACK_FEMALE;
}

export async function requestAnamSessionToken(opts: {
  apiKey: string;
  personaId: AvatarPersonaId;
  avatarId?: string;
}): Promise<{ sessionToken: string; avatarId: string }> {
  const apiKey = opts.apiKey.trim();
  if (!apiKey) {
    throw new Error(
      "Anam API key is not configured. Get 30 free min/month (no card) at lab.anam.ai and add it in Settings -> AI Avatar.",
    );
  }
  const persona = AVATAR_PERSONAS[opts.personaId] ?? AVATAR_PERSONAS.anna;
  const avatarId = await resolveAnamAvatarId(apiKey, opts.personaId, opts.avatarId);

  const res = await fetch("https://api.anam.ai/v1/auth/session-token", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personaConfig: {
        name: persona.name,
        avatarId,
        avatarModel: "cara-4.1-express",
        enableAudioPassthrough: true,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    // Retry without `enableAudioPassthrough` / `avatarModel` in case account tier uses default schema
    if (res.status === 400 || res.status === 422) {
      const retry = await fetch("https://api.anam.ai/v1/auth/session-token", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personaConfig: {
            name: persona.name,
            avatarId,
          },
        }),
      });
      if (retry.ok) {
        const data = (await retry.json()) as { sessionToken?: string };
        if (data.sessionToken) {
          return { sessionToken: data.sessionToken, avatarId };
        }
      }
    }
    throw new Error(`Anam token error (${res.status}): ${errText.slice(0, 180) || res.statusText}`);
  }

  const data = (await res.json()) as { sessionToken?: string };
  if (!data.sessionToken) {
    throw new Error("Anam API returned no sessionToken.");
  }
  return { sessionToken: data.sessionToken, avatarId };
}

async function resolveLiveAvatarId(
  apiKey: string,
  personaId: AvatarPersonaId,
  explicitId?: string,
  sandbox = false,
): Promise<string> {
  const cleaned = (explicitId || "").trim();
  if (cleaned) return cleaned;
  if (sandbox) return LIVEAVATAR_SANDBOX_AVATAR;

  const persona = AVATAR_PERSONAS[personaId] ?? AVATAR_PERSONAS.anna;
  try {
    const res = await fetch("https://api.liveavatar.com/v1/avatars/public", {
      headers: { "X-API-KEY": apiKey },
    });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          results?: Array<{ id?: string; avatar_id?: string; name?: string; gender?: string }>;
        };
      };
      const results = json.data?.results ?? [];
      const wanted = persona.gender === "male" ? "male" : "female";
      const pick =
        results.find((a) => (a.gender || "").toLowerCase() === wanted && (a.id || a.avatar_id)) ||
        results.find((a) => a.id || a.avatar_id);
      const id = pick?.id || pick?.avatar_id;
      if (id) return id;
    }
  } catch {
    // Fall through to official sandbox avatar ID
  }
  return persona.liveavatarAvatarId || LIVEAVATAR_SANDBOX_AVATAR;
}

export async function requestLiveAvatarSessionToken(opts: {
  apiKey: string;
  personaId: AvatarPersonaId;
  avatarId?: string;
  sandbox?: boolean;
}): Promise<{ session_token: string; avatarId: string; sandbox: boolean }> {
  const apiKey = opts.apiKey.trim();
  if (!apiKey) {
    throw new Error(
      "HeyGen LiveAvatar API key is not configured. Sign up free at app.liveavatar.com and add it in Settings -> AI Avatar.",
    );
  }
  const sandbox = Boolean(opts.sandbox);
  const avatarId = await resolveLiveAvatarId(apiKey, opts.personaId, opts.avatarId, sandbox);

  const res = await fetch("https://api.liveavatar.com/v1/sessions/token", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      mode: "LITE",
      is_sandbox: sandbox,
      avatar_id: avatarId,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `HeyGen LiveAvatar token error (${res.status}): ${errText.slice(0, 180) || res.statusText}`,
    );
  }

  const json = (await res.json()) as {
    session_token?: string;
    data?: { session_token?: string };
  };
  const sessionToken = json.session_token || json.data?.session_token;
  if (!sessionToken) {
    throw new Error("HeyGen LiveAvatar returned no session_token.");
  }
  return { session_token: sessionToken, avatarId, sandbox };
}
