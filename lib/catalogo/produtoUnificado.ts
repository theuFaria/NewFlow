import { unificarProdutos, type Loja } from "@/lib/gestaoclick/produto";
import { classificarSegmentoPorGrupo } from "@/lib/catalogo/grupos";
import {
  definirVariacoes,
  mapperProduto,
  opcoesDe,
} from "@/lib/mapeadores/produto";
import type { DicionarioVariacoes } from "@/types/produto/grade";
import type {
  DicionarioGrupos,
  GruposRaizSegmentos,
} from "@/types/produto/grupo";
import type { Produto } from "@/types/produto/produto";
import type { ProdutoApi } from "@/types/produto/produtoApi";

export type ContextoProduto = {
  dicionario: DicionarioVariacoes;
  dicionarioGrupos: DicionarioGrupos;
  raizes: GruposRaizSegmentos;
};

export type BuscarProdutoLoja = (
  codigo: string,
  loja: Loja,
) => Promise<ProdutoApi>;

/**
 * Se a Intimidade não tiver o produto, vale só o estoque da NewFlow. Qualquer
 * outra falha na consulta propaga o erro: sem saber o saldo da Intimidade,
 * é mais seguro não vender do que vender a mais.
 */
export async function montarProdutoUnificado(
  codigo: string,
  { dicionario, dicionarioGrupos, raizes }: ContextoProduto,
  buscar: BuscarProdutoLoja,
): Promise<Produto> {
  const newflow = await buscar(codigo, "NEWFLOW");
  const segmento = classificarSegmentoPorGrupo(
    newflow.grupo_id,
    dicionarioGrupos,
    raizes,
  );

  let intimidade: ProdutoApi | null = null;
  try {
    intimidade = await buscar(codigo, "INTIMIDADE");
  } catch (erro) {
    const naoExiste =
      erro instanceof Error && /não encontrado/i.test(erro.message);
    if (!naoExiste) throw erro;
  }

  const produtosIntimidade = intimidade
    ? [mapperProduto(intimidade, dicionario, segmento)]
    : [];
  const [unificado] = unificarProdutos(produtosIntimidade, [
    mapperProduto(newflow, dicionario, segmento),
  ]);

  // Produto desativado na NewFlow (`ativo` false) não é vendido: fica com
  // estoque 0, sai do catálogo, a página mostra "indisponível" e a conferência
  // recusa.
  if (newflow.ativo === "0") {
    definirVariacoes(
      unificado,
      unificado.variacoes.map((v) => ({ ...v, estoque: 0 })),
    );
    Object.assign(unificado, opcoesDe([]));
    unificado.estoque = 0;
  }
  return unificado;
}
