import "server-only";

import { apiRequest } from "./cliente";
import { consultarComRetentativa } from "./retentativa";

export type ItemVenda = {
  produtoId: string;
  variacaoErpId?: string;
  quantidade: number;
  valor: number;
};

export type NovaVenda = {
  /** Número do pedido no site; vai como `codigo` da venda. */
  codigo: number;
  clienteId: string;
  situacaoId: string;
  valorFrete: number;
  itens: ItemVenda[];
};

export type VendaCriada = { id: string; codigo: string };

function isObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

const somenteId = (valor: unknown): valor is string =>
  typeof valor === "string" && /^[0-9]+$/.test(valor);

/** Lê um id numérico de situação do ambiente (as situações são da empresa). */
export function situacaoVenda(
  nome: "aguardando_pagamento" | "pago" | "cancelado",
): string {
  const chave = `situacao_${nome}`;
  const id = process.env[chave];
  if (!somenteId(id)) throw new Error(`${chave} deve conter um ID numérico.`);
  return id;
}

function lojaNewFlow(): string {
  const id = process.env.newflow_id;
  if (!somenteId(id)) throw new Error("newflow_id deve conter um ID numérico.");
  return id;
}

const dinheiro = (valor: number) => valor.toFixed(2);

/** Data de hoje no fuso da loja, no formato AAAA-MM-DD. */
function hoje(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}

function lerVenda(valor: unknown): VendaCriada | null {
  if (!isObjeto(valor) || !somenteId(valor.id)) return null;
  return { id: valor.id, codigo: String(valor.codigo ?? "") };
}

/**
 * Cria a venda na loja NewFlow. NÃO repete a chamada: uma repetição poderia
 * duplicar a venda. Em caso de falha, use `buscarVendaPorCodigo` para saber
 * se ela chegou a ser criada.
 */
export async function criarVenda(venda: NovaVenda): Promise<VendaCriada> {
  // Empresa com vários usuários: sem `usuario_id`, a API usa o usuário master.
  const usuarioId = process.env.usuario_id?.trim();
  const corpo = {
    ...(somenteId(usuarioId) ? { usuario_id: usuarioId } : {}),
    tipo: "produto",
    codigo: String(venda.codigo),
    cliente_id: venda.clienteId,
    situacao_id: venda.situacaoId,
    data: hoje(),
    loja_id: lojaNewFlow(),
    valor_frete: dinheiro(venda.valorFrete),
    produtos: venda.itens.map((item) => ({
      produto: {
        produto_id: item.produtoId,
        ...(item.variacaoErpId ? { variacao_id: item.variacaoErpId } : {}),
        quantidade: String(item.quantidade),
        valor_venda: dinheiro(item.valor),
      },
    })),
  };

  const resposta = await apiRequest<unknown>(
    "vendas",
    "POST",
    JSON.stringify(corpo),
  );
  const criada = isObjeto(resposta) ? lerVenda(resposta.data) : null;
  if (!isObjeto(resposta) || resposta.code !== 200 || !criada) {
    const dados = isObjeto(resposta) ? resposta.data : undefined;
    const mensagem =
      isObjeto(dados) && typeof dados.mensagem === "string"
        ? `: ${dados.mensagem}`
        : "";
    throw new Error(`Resposta inválida ao criar a venda${mensagem}.`);
  }
  return criada;
}

/** Procura a venda pelo número (o `codigo` da tela). `null` se não existir. */
export async function buscarVendaPorCodigo(
  codigo: number,
): Promise<VendaCriada | null> {
  const params = new URLSearchParams({
    codigo: String(codigo),
    loja_id: lojaNewFlow(),
  });
  const resposta = await consultarComRetentativa(() =>
    apiRequest<unknown>(`vendas?${params.toString()}`, "GET"),
  );
  if (
    !isObjeto(resposta) ||
    resposta.code !== 200 ||
    !Array.isArray(resposta.data)
  ) {
    throw new Error("Resposta inválida ao consultar a venda.");
  }
  for (const item of resposta.data) {
    const venda = lerVenda(item);
    if (venda && venda.codigo === String(codigo)) return venda;
  }
  return null;
}
