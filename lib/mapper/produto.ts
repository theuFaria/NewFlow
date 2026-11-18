import { Produto } from "@/types/produto/produto";
import { ProdutoApi } from "@/types/produto/produtoApi";
import { DicionarioVariacoes } from "@/types/produto/grade";
import type { SegmentoProduto } from "@/types/produto/grupo";

/** Converte o DTO do ERP em Produto, incluindo o segmento já classificado. */
export function mapperProduto(
  produto: ProdutoApi,
  dicionario: DicionarioVariacoes,
  segmento: SegmentoProduto,
): Produto {
  const result: Produto = {} as Produto;
  result.nome = produto.nome.trim();
  result.id = Number(produto.id);
  result.estoque = Number(produto.estoque);
  result.valor = Number(produto.valor_venda);
  result.codigo_interno = produto.codigo_interno.trim();
  result.segmento = segmento;
  result.cores = [];
  result.tamanhos = [];

  if (produto.fotos.length >= 1) {
    result.fotos = produto.fotos;
  } else {
    result.fotos = [];
  }

  if (produto.possui_variacao === "1") {
    for (const v of produto.variacoes) {
      const ids = v.variacao.variacao_api_id.split(":");
      const nomes = v.variacao.nome.split("/").map((nome) => nome.trim());
      if (
        ids.length !== nomes.length ||
        ids.some((id, indice) => (id === "") !== (nomes[indice] === ""))
      ) {
        throw new Error(
          `IDs e nomes de variação desalinhados no produto ${produto.codigo_interno}.`,
        );
      }
      const opcoes = ids.map((id) => dicionario[id]);
      for (const [indice, opc] of opcoes.entries()) {
        if (opc?.tipo === "cor") {
          if (!result.cores.some((cor) => cor.id === opc.id)) {
            result.cores.push({
              id: opc.id,
              nome: nomes[indice],
              hex: opc.hex,
            });
          }
        } else if (opc?.tipo === "tamanho") {
          if (!result.tamanhos.includes(opc.nome)) {
            result.tamanhos.push(opc.nome);
          }
        } else if (opc?.tipo === "genero") {
          result.genero = opc.nome.toUpperCase();
        } else if (opc?.tipo === "duasCores") {
          result.duasCores = opc.hex;
        }
      }
    }
  }

  return result;
}
