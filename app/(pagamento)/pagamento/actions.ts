"use server";

import {
  CAMPOS_COMPRADOR,
  compradorSchema,
  type CampoComprador,
  type CompradorState,
} from "@/lib/compra/comprador";
import { dominioRecebeEmail } from "@/lib/compra/emailDominio";
import { cotarFrete } from "@/lib/frete/melhorEnvio";
import {
  conferirCarrinho,
  type ItemConferido,
} from "@/lib/compra/conferencia";
import { criarPedido } from "@/lib/compra/pedido";
import type { OpcaoFrete } from "@/lib/frete/tipos";

/** Lê o carrinho enviado pelo navegador; qualquer coisa estranha vira `null`. */
function lerCarrinho(formData: FormData): unknown {
  try {
    return JSON.parse(String(formData.get("carrinho") ?? ""));
  } catch {
    return null;
  }
}

/** A opção escolhida, com o preço da cotação do servidor, ou o erro. */
async function conferirFrete(
  cep: string,
  itens: { quantidade: number; valor: number }[],
  servicoId: number,
): Promise<{ opcao: OpcaoFrete } | { erro: string }> {
  if (!Number.isInteger(servicoId) || servicoId <= 0) {
    return { erro: "Escolha uma opção de envio." };
  }
  try {
    const opcoes = await cotarFrete({ cepDestino: cep, itens });
    const opcao = opcoes.find((o) => o.id === servicoId);
    return opcao
      ? { opcao }
      : { erro: "Esta opção de envio não está mais disponível. Escolha outra." };
  } catch (erro) {
    console.error("Falha ao conferir o frete:", erro);
    return {
      erro: "Não foi possível confirmar o frete agora. Tente novamente em instantes.",
    };
  }
}

export async function salvarComprador(
  _prevState: CompradorState,
  formData: FormData,
): Promise<CompradorState> {
  const values = Object.fromEntries(
    CAMPOS_COMPRADOR.map((campo) => [campo, String(formData.get(campo) ?? "")]),
  ) as Record<CampoComprador, string>;

  const resultado = compradorSchema.safeParse(values);
  const errors: CompradorState["errors"] = resultado.success
    ? {}
    : resultado.error.flatten().fieldErrors;

  // Com o formato válido, confere se o domínio recebe e-mail (pega domínios
  // inventados ou digitados errados; não prova que a caixa existe).
  if (!errors.email && resultado.success) {
    if (!(await dominioRecebeEmail(resultado.data.email))) {
      errors.email = ["Este e-mail parece não existir. Confira o domínio."];
    }
  }

  // Preço e estoque são conferidos no GestãoClick; o carrinho do navegador não
  // é confiável.
  let problemasCarrinho: string[] = [];
  let erroFrete: string | undefined;
  let itens: ItemConferido[] = [];
  let frete: OpcaoFrete | undefined;
  try {
    const conferencia = await conferirCarrinho(lerCarrinho(formData));
    if (!conferencia.ok) {
      problemasCarrinho = conferencia.problemas;
    } else {
      itens = conferencia.itens;
      if (resultado.success && resultado.data.tipoEntrega === "envio") {
        // O frete é cotado de novo com os preços do GestãoClick: o valor
        // mostrado na tela não é aceito sem conferência.
        const conferido = await conferirFrete(
          resultado.data.cep,
          conferencia.itens,
          Number(formData.get("servicoFrete")),
        );
        if ("erro" in conferido) erroFrete = conferido.erro;
        else frete = conferido.opcao;
      }
    }
  } catch (erro) {
    console.error("Falha ao conferir o carrinho:", erro);
    problemasCarrinho = [
      "Não foi possível conferir o estoque agora. Tente novamente em instantes.",
    ];
  }

  if (
    !resultado.success ||
    Object.keys(errors).length > 0 ||
    problemasCarrinho.length > 0 ||
    erroFrete
  ) {
    return {
      ok: false,
      errors,
      problemasCarrinho,
      erroFrete,
      values,
    };
  }

  // Cadastra (ou reaproveita) o cliente e cria a venda "aguardando pagamento".
  // Não registrar o CPF em logs.
  try {
    const pedido = await criarPedido({
      comprador: resultado.data,
      itens,
      frete: frete && { servicoId: frete.id, preco: frete.preco },
    });
    return { ok: true, values, pedido: pedido.numero };
  } catch (erro) {
    console.error(
      "Falha ao criar o pedido:",
      erro instanceof Error ? erro.message : erro,
    );
    return {
      ok: false,
      errors,
      erroPedido:
        "Não foi possível registrar o pedido agora. Tente novamente em instantes.",
      values,
    };
  }
}
