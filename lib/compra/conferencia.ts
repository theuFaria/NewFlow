import "server-only";

import { z } from "zod";
import { montarProdutoUnificado } from "@/lib/catalogo/produtoUnificado";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import {
  buscarDicionarioGrupos,
  getIdSegmentos,
} from "@/lib/gestaoclick/grupo";
import { getProdutoLojaByCodigo } from "@/lib/gestaoclick/produto";
import { consultarComRetentativa } from "@/lib/gestaoclick/retentativa";
import type { Produto, VariacaoProduto } from "@/types/produto/produto";

// O carrinho vem do navegador (localStorage) e pode ter sido alterado: aqui só
// valem o código do produto, a variação e a quantidade. Preço, nome e estoque
// são sempre os do GestãoClick.
const itemEnviadoSchema = z.object({
  codigoProduto: z.string().trim().min(1).max(40),
  variacaoId: z.string().trim().max(40).optional(),
  cor: z.string().trim().max(60).optional(),
  tamanho: z.string().trim().max(20).optional(),
  quantidade: z.number().int().min(1).max(999),
  valor: z.number().finite(),
});

const carrinhoEnviadoSchema = z.array(itemEnviadoSchema).min(1).max(50);

export type ItemConferido = {
  codigoProduto: string;
  /** id do produto na loja NewFlow do GestãoClick. */
  produtoId: string;
  variacaoId?: string;
  /** id da variação na loja NewFlow, que a venda pede em `variacao_id`. */
  variacaoErpId?: string;
  nome: string;
  cor?: string;
  tamanho?: string;
  quantidade: number;
  /** Preço unitário do GestãoClick. */
  valor: number;
};

export type ResultadoConferencia =
  | { ok: true; itens: ItemConferido[]; total: number }
  | { ok: false; problemas: string[] };

const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Acha a variação pelo id; carrinhos antigos sem id caem em cor + tamanho. */
function acharVariacao(
  produto: Produto,
  item: z.infer<typeof itemEnviadoSchema>,
): VariacaoProduto | undefined {
  if (item.variacaoId) {
    return produto.variacoes.find((v) => v.id === item.variacaoId);
  }
  return produto.variacoes.find(
    (v) => v.cor?.nome === item.cor && v.tamanho === item.tamanho,
  );
}

/**
 * Confere o carrinho contra o GestãoClick (sem cache): o produto existe, a
 * variação existe, há estoque somando NewFlow e Intimidade, e o preço bate.
 * Qualquer divergência recusa o carrinho, com uma mensagem por item.
 */
export async function conferirCarrinho(
  carrinho: unknown,
): Promise<ResultadoConferencia> {
  // A primeira chamada ao GestãoClick falha com frequência (instabilidade da
  // API deles). Só falhas de consulta repetem: divergência de preço ou estoque
  // é resultado normal da conferência, não erro.
  return consultarComRetentativa(() => conferir(carrinho));
}

async function conferir(carrinho: unknown): Promise<ResultadoConferencia> {
  const lido = carrinhoEnviadoSchema.safeParse(carrinho);
  if (!lido.success) {
    return {
      ok: false,
      problemas: ["Seu carrinho está vazio ou com dados inválidos."],
    };
  }
  const itens = lido.data;

  const contexto = {
    dicionario: await buscarDicionarioVariacoes(),
    dicionarioGrupos: await buscarDicionarioGrupos(),
    raizes: getIdSegmentos(),
  };

  const produtos = new Map<string, Produto | null>();
  for (const codigo of new Set(itens.map((i) => i.codigoProduto))) {
    try {
      produtos.set(
        codigo,
        await montarProdutoUnificado(codigo, contexto, getProdutoLojaByCodigo),
      );
    } catch (erro) {
      if (!(erro instanceof Error && /não encontrado/i.test(erro.message))) {
        // Sem conseguir consultar o ERP não dá para garantir estoque nem preço:
        // propaga para a repetição (e, na segunda falha, para quem chamou).
        throw erro;
      }
      produtos.set(codigo, null);
    }
  }

  const problemas: string[] = [];
  const conferidos: ItemConferido[] = [];
  // A mesma variação pode aparecer em mais de uma linha: soma antes de comparar.
  const pedidoPorVariacao = new Map<string, number>();

  for (const item of itens) {
    const produto = produtos.get(item.codigoProduto);
    if (!produto) {
      problemas.push(
        `O produto ${item.codigoProduto} não está mais disponível.`,
      );
      continue;
    }
    const variacao = acharVariacao(produto, item);
    const descricao = [produto.nome, item.cor, item.tamanho]
      .filter(Boolean)
      .join(" · ");

    if (produto.variacoes.length > 0 && !variacao) {
      problemas.push(`${descricao}: esta opção não está disponível.`);
      continue;
    }

    const chave = `${produto.codigo_interno}|${variacao?.id ?? ""}`;
    const pedido = (pedidoPorVariacao.get(chave) ?? 0) + item.quantidade;
    pedidoPorVariacao.set(chave, pedido);
    const disponivel = variacao?.estoque ?? produto.estoque;

    if (pedido > disponivel) {
      problemas.push(
        disponivel <= 0
          ? `${descricao}: esgotado.`
          : `${descricao}: só ${disponivel === 1 ? "resta 1 unidade" : `restam ${disponivel} unidades`}.`,
      );
      continue;
    }

    // O preço do navegador só serve para avisar que mudou; vale o do ERP, e o
    // da variação quando ela existe (variações podem ter preços diferentes).
    const preco = variacao?.valor ?? produto.valor;
    if (Math.abs(item.valor - preco) > 0.001) {
      problemas.push(
        `${descricao}: o preço mudou para ${moeda(preco)}. Confira o carrinho.`,
      );
      continue;
    }

    conferidos.push({
      codigoProduto: produto.codigo_interno,
      produtoId: produto.id,
      variacaoId: variacao?.id,
      variacaoErpId: variacao?.idErp,
      nome: produto.nome,
      cor: variacao?.cor?.nome,
      tamanho: variacao?.tamanho,
      quantidade: item.quantidade,
      valor: preco,
    });
  }

  if (problemas.length > 0) return { ok: false, problemas };

  const total = conferidos.reduce((s, i) => s + i.valor * i.quantidade, 0);
  return { ok: true, itens: conferidos, total };
}
