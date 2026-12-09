import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection, NextResponse, type NextRequest } from "next/server";
import { autorizacaoLigada, trocarCodigoPorToken } from "@/lib/frete/oauth";

const pagina = (corpo: string, status = 200) =>
  new NextResponse(
    `<!doctype html><meta charset="utf-8"><title>Melhor Envio</title>
<body style="font-family:system-ui;max-width:42rem;margin:3rem auto;padding:0 1rem;line-height:1.5">${corpo}</body>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );

const iguais = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Escapa texto para HTML (os tokens vêm de fora). */
const html = (texto: string) =>
  texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Retorno da autorização: confere o `state`, troca o código pelos tokens e
 * mostra os valores uma única vez para copiar no .env. Nada é gravado nem
 * registrado em log.
 */
export async function GET(request: NextRequest) {
  // Depende de variáveis de ambiente e de cookies: nunca pode ser pré-renderizada
  // no build (o 404 de "autorização desligada" ficaria fixo).
  await connection();
  if (!autorizacaoLigada()) {
    return new NextResponse("Não encontrado.", { status: 404 });
  }

  const armazenamento = await cookies();
  const esperado = armazenamento.get("melhorenvio_state")?.value;
  armazenamento.delete("melhorenvio_state");

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");

  if (!esperado || !state || !iguais(esperado, state)) {
    return pagina(
      "<h1>Autorização inválida</h1><p>Comece de novo por <code>/api/melhorenvio/autorizar</code>.</p>",
      400,
    );
  }
  if (!code) {
    return pagina(
      "<h1>Autorização negada</h1><p>O Melhor Envio não devolveu o código.</p>",
      400,
    );
  }

  try {
    const tokens = await trocarCodigoPorToken(code);
    return pagina(`<h1>Token gerado</h1>
<p>Copie agora para o <code>.env.local</code> (e para as variáveis de ambiente da Vercel). Esta página não guarda nada e os valores não aparecem de novo.</p>
<p><b>MELHORENVIO_TOKEN</b></p><textarea readonly rows="6" style="width:100%">${html(tokens.access_token)}</textarea>
<p><b>Refresh token</b> (guarde; renova o token depois de 30 dias)</p><textarea readonly rows="3" style="width:100%">${html(tokens.refresh_token)}</textarea>
<p>Depois de copiar, defina <code>MELHORENVIO_AUTORIZACAO</code> como qualquer outro valor (ou apague) para desligar estas rotas.</p>`);
  } catch (erro) {
    console.error("Falha ao trocar o código do Melhor Envio:", erro);
    return pagina(
      "<h1>Não foi possível gerar o token</h1><p>Confira o Client ID, o Secret e se o redirecionamento é idêntico ao cadastrado no aplicativo.</p>",
      502,
    );
  }
}
