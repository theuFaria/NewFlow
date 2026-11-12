import { Produto } from "@/types/produto/produto";
import { ProdutoApi } from "@/types/produto/produtoApi";
import { DicionarioVariacoes } from "@/types/grade";

export function mapperProduto(
  produto: ProdutoApi,
  dicionario: DicionarioVariacoes,
): Produto {
  const result: Produto = {} as Produto;
  result.nome = produto.nome.trim();
  result.id = Number(produto.id);
  result.estoque = Number(produto.estoque);
  result.valor = Number(produto.valor_venda);
  result.codigo_interno = produto.codigo_interno.trim();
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
      const opcoes = ids.map((id) => dicionario[id]);
      for (const opc of opcoes) {
        if (opc?.tipo === "cor") {
          if (!result.cores.includes(opc.hex)) {
            result.cores.push(opc.hex);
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
