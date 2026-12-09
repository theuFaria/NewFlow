import "server-only";

import { z } from "zod";

// Fluxo OAuth2 do Melhor Envio (conferido na documentação oficial):
//   1. redirecionar o navegador para {url}/oauth/authorize?...
//   2. o usuário autoriza e volta para o redirect_uri com ?code=...&state=...
//   3. POST {url}/oauth/token troca o code por access_token (30 dias) e
//      refresh_token.
//
// Variáveis de ambiente:
//   MELHORENVIO_URL             sandbox ou produção
//   MELHORENVIO_CLIENT_ID       do aplicativo na Área Dev
//   MELHORENVIO_CLIENT_SECRET   do aplicativo (segredo: nunca no código)
//   MELHORENVIO_REDIRECT_URI    idêntico ao cadastrado no aplicativo
//   MELHORENVIO_CONTATO         e-mail de contato técnico (User-Agent)
//   MELHORENVIO_AUTORIZACAO     "ligada" só enquanto for gerar um token

export const ESCOPO_FRETE = "shipping-calculate";

export function autorizacaoLigada() {
  return process.env.MELHORENVIO_AUTORIZACAO === "ligada";
}

function configuracao() {
  const env = process.env;
  const cfg = {
    url: env.MELHORENVIO_URL?.replace(/\/$/, ""),
    clientId: env.MELHORENVIO_CLIENT_ID,
    clientSecret: env.MELHORENVIO_CLIENT_SECRET,
    redirectUri: env.MELHORENVIO_REDIRECT_URI,
    contato: env.MELHORENVIO_CONTATO,
  };
  const { url, clientId, clientSecret, redirectUri, contato } = cfg;
  if (!url || !clientId || !clientSecret || !redirectUri || !contato) {
    throw new Error("Variáveis de ambiente do Melhor Envio não configuradas.");
  }
  return { url, clientId, clientSecret, redirectUri, contato };
}

export function urlDeAutorizacao(state: string): string {
  const cfg = configuracao();
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    state,
    scope: ESCOPO_FRETE,
  });
  return `${cfg.url}/oauth/authorize?${params.toString()}`;
}

const tokenSchema = z.looseObject({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().optional(),
});

export type TokensMelhorEnvio = z.infer<typeof tokenSchema>;

/** Troca o código recebido no callback pelos tokens. */
export async function trocarCodigoPorToken(
  code: string,
): Promise<TokensMelhorEnvio> {
  const cfg = configuracao();
  const resposta = await fetch(`${cfg.url}/oauth/token`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": `NewFlow (${cfg.contato})`,
    },
    body: JSON.stringify({
      grant_type: "authorization_code",
      client_id: Number(cfg.clientId),
      client_secret: cfg.clientSecret,
      redirect_uri: cfg.redirectUri,
      code,
    }),
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!resposta.ok) {
    throw new Error(`Melhor Envio recusou o código (HTTP ${resposta.status}).`);
  }
  return tokenSchema.parse(await resposta.json());
}
