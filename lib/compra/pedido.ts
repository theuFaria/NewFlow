import "server-only";

import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { pedidos, type ItemPedido } from "@/lib/db/schema";
import { paraNovoCliente, type Comprador } from "@/lib/compra/comprador";
import type { ItemConferido } from "@/lib/compra/conferencia";
import { obterOuCadastrarCliente } from "@/lib/gestaoclick/clientes";
import {
  buscarVendaPorCodigo,
  criarVenda,
  situacaoVenda,
  type VendaCriada,
} from "@/lib/gestaoclick/vendas";

export type NovoPedido = {
  comprador: Comprador;
  /** Itens já conferidos no GestãoClick (preço e estoque). */
  itens: ItemConferido[];
  /** Frete conferido no Melhor Envio; ausente na retirada. */
  frete?: { servicoId: number; preco: number };
};

export type PedidoCriado = { id: string; numero: number };

const centavos = (valor: number) => Math.round(valor * 100);
const reais = (valor: number) => (centavos(valor) / 100).toFixed(2);

/**
 * Cria a venda; se a chamada falhar, confere se ela chegou a ser criada
 * (a falha pode ter sido só na resposta) antes de desistir.
 */
async function criarOuRecuperarVenda(
  ...args: Parameters<typeof criarVenda>
): Promise<VendaCriada> {
  try {
    return await criarVenda(...args);
  } catch (erro) {
    const existente = await buscarVendaPorCodigo(args[0].codigo).catch(
      () => null,
    );
    if (existente) return existente;
    throw erro;
  }
}

/**
 * Registra o pedido no banco, cadastra (ou reaproveita) o cliente e cria a
 * venda "aguardando pagamento" no GestãoClick. O número do pedido no banco é
 * o `codigo` da venda.
 */
export async function criarPedido({
  comprador,
  itens,
  frete,
}: NovoPedido): Promise<PedidoCriado> {
  const valorProdutos =
    itens.reduce((soma, i) => soma + centavos(i.valor) * i.quantidade, 0) /
    100;
  const valorFrete = frete?.preco ?? 0;
  const situacaoId = situacaoVenda("aguardando_pagamento");

  const itensPedido: ItemPedido[] = itens.map((i) => ({
    codigoProduto: i.codigoProduto,
    produtoId: i.produtoId,
    variacaoErpId: i.variacaoErpId,
    nome: i.nome,
    cor: i.cor,
    tamanho: i.tamanho,
    quantidade: i.quantidade,
    valor: i.valor,
  }));

  const [pedido] = await db()
    .insert(pedidos)
    .values({
      email: comprador.email,
      tipoEntrega: comprador.tipoEntrega,
      servicoFreteId: frete?.servicoId ?? null,
      valorProdutos: reais(valorProdutos),
      valorFrete: reais(valorFrete),
      valorTotal: reais(valorProdutos + valorFrete),
      itens: itensPedido,
    })
    .returning({ id: pedidos.id, numero: pedidos.numero });

  const atualizar = (dados: Partial<typeof pedidos.$inferInsert>) =>
    db()
      .update(pedidos)
      .set({ ...dados, atualizadoEm: sql`now()` })
      .where(eq(pedidos.id, pedido.id));

  try {
    const cliente = await obterOuCadastrarCliente(paraNovoCliente(comprador));
    await atualizar({ clienteId: cliente.id });

    const venda = await criarOuRecuperarVenda({
      codigo: pedido.numero,
      clienteId: cliente.id,
      situacaoId,
      valorFrete,
      itens: itens.map((i) => ({
        produtoId: i.produtoId,
        variacaoErpId: i.variacaoErpId,
        quantidade: i.quantidade,
        valor: i.valor,
      })),
    });
    await atualizar({ vendaId: venda.id, status: "aguardando_pagamento" });
  } catch (erro) {
    // Não registra dados do cliente (CPF) no erro.
    const mensagem = erro instanceof Error ? erro.message : String(erro);
    await atualizar({ status: "falhou", erro: mensagem.slice(0, 500) }).catch(
      () => undefined,
    );
    throw erro;
  }

  return pedido;
}
