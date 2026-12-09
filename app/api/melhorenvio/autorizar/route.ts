import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { connection, NextResponse } from "next/server";
import { autorizacaoLigada, urlDeAutorizacao } from "@/lib/frete/oauth";

/**
 * Início da autorização do Melhor Envio. Só responde enquanto
 * MELHORENVIO_AUTORIZACAO=ligada; fora disso a rota "não existe".
 */
export async function GET() {
  // Depende de variáveis de ambiente e de cookies: nunca pode ser pré-renderizada
  // no build (o 404 de "autorização desligada" ficaria fixo).
  await connection();
  if (!autorizacaoLigada()) {
    return new NextResponse("Não encontrado.", { status: 404 });
  }

  // O `state` volta no callback e prova que o retorno é desta mesma tentativa.
  const state = randomBytes(16).toString("hex");
  (await cookies()).set("melhorenvio_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/melhorenvio",
    maxAge: 600,
  });

  return NextResponse.redirect(urlDeAutorizacao(state));
}
