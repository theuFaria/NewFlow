"use server";

import { cotarFrete } from "@/lib/frete/melhorEnvio";
import type { ResultadoFrete } from "@/lib/frete/tipos";

/**
 * Cotação mostrada na tela. Usa as quantidades e os valores enviados só para
 * estimar; ao enviar o formulário, o servidor cota de novo com os preços do
 * GestãoClick e confere a opção escolhida.
 */
export async function consultarFrete(
  cep: string,
  itens: { quantidade: number; valor: number }[],
): Promise<ResultadoFrete> {
  try {
    const opcoes = await cotarFrete({
      cepDestino: String(cep).replace(/\D/g, ""),
      itens,
    });
    if (opcoes.length === 0) {
      return { ok: false, erro: "Nenhuma opção de envio para este CEP." };
    }
    return { ok: true, opcoes };
  } catch (erro) {
    console.error("Falha ao cotar o frete:", erro);
    return {
      ok: false,
      erro: "Não foi possível calcular o frete agora. Tente novamente em instantes.",
    };
  }
}
