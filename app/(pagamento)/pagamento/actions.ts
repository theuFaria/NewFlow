"use server";

import {
  CAMPOS_COMPRADOR,
  compradorSchema,
  type CampoComprador,
  type CompradorState,
} from "@/lib/compra/comprador";
import { dominioRecebeEmail } from "@/lib/compra/emailDominio";
import { cotarFrete } from "@/lib/frete/melhorEnvio";
import { conferirCarrinho } from "@/lib/compra/conferencia";

/** Lê o carrinho enviado pelo navegador; qualquer coisa estranha vira `null`. */
function lerCarrinho(formData: FormData): unknown {
  try {
    return JSON.parse(String(formData.get("carrinho") ?? ""));
  } catch {
    return null;
  }
}

/** `undefined` quando a opção escolhida existe na cotação do servidor. */
async function conferirFrete(
  cep: string,
  itens: { quantidade: number; valor: number }[],
  servicoId: number,
): Promise<string | undefined> {
  if (!Number.isInteger(servicoId) || servicoId <= 0) {
    return "Escolha uma opção de envio.";
  }
  try {
    const opcoes = await cotarFrete({ cepDestino: cep, itens });
    return opcoes.some((opcao) => opcao.id === servicoId)
      ? undefined
      : "Esta opção de envio não está mais disponível. Escolha outra.";
  } catch (erro) {
    console.error("Falha ao conferir o frete:", erro);
    return "Não foi possível confirmar o frete agora. Tente novamente em instantes.";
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
  try {
    const conferencia = await conferirCarrinho(lerCarrinho(formData));
    if (!conferencia.ok) {
      problemasCarrinho = conferencia.problemas;
    } else if (resultado.success && resultado.data.tipoEntrega === "envio") {
      // O frete é cotado de novo com os preços do GestãoClick: o valor mostrado
      // na tela não é aceito sem conferência.
      erroFrete = await conferirFrete(
        resultado.data.cep,
        conferencia.itens,
        Number(formData.get("servicoFrete")),
      );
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

  // TODO: definir o destino de resultado.data (celular, cpf e cep só com dígitos,
  // email em minúsculas): gateway de pagamento, cadastro de cliente no GestãoClick
  // (paraNovoCliente + obterOuCadastrarCliente em lib/gestaoclick/clientes.ts) ou
  // estado do checkout. Não registrar o CPF em logs.

  return { ok: true, values };
}
