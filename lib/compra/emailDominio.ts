import "server-only";

import { Resolver } from "node:dns/promises";

// Falhas que significam "este domínio não existe / não recebe e-mail". Qualquer
// outro erro (tempo esgotado, DNS fora do ar) é instabilidade nossa, não do
// cliente, e não pode barrar a compra.
const SEM_REGISTRO = new Set(["ENOTFOUND", "ENODATA"]);

const resolvedor = new Resolver({ timeout: 3000, tries: 2 });

async function existe(consulta: Promise<unknown[]>): Promise<boolean> {
  try {
    return (await consulta).length > 0;
  } catch (erro) {
    const codigo = (erro as NodeJS.ErrnoException).code;
    if (codigo && SEM_REGISTRO.has(codigo)) return false;
    throw erro;
  }
}

/**
 * `false` só quando o domínio do e-mail certamente não recebe mensagens (sem
 * servidor de e-mail e sem endereço). Não confirma que a caixa existe; só
 * pega domínios inventados ou digitados errados. Na dúvida, devolve `true`.
 */
export async function dominioRecebeEmail(email: string): Promise<boolean> {
  const dominio = email.split("@").at(-1)?.trim().toLowerCase();
  if (!dominio) return false;

  try {
    if (await existe(resolvedor.resolveMx(dominio))) return true;
    // Sem MX, o e-mail ainda chega se o domínio tiver endereço (regra do SMTP).
    if (await existe(resolvedor.resolve4(dominio))) return true;
    return await existe(resolvedor.resolve6(dominio));
  } catch {
    return true;
  }
}
