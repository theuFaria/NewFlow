import type {
  CorProduto,
  Produto,
  VariacaoProduto,
} from "@/types/produto/produto";
import type { ProdutoApi, ValorTabela } from "@/types/produto/produtoApi";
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
  result.id = produto.id;
  result.estoque = Number(produto.estoque);
  result.valor = Number(produto.valor_venda);
  result.ativo = produto.ativo !== "0";
  result.codigo_interno = produto.codigo_interno.trim();
  result.segmento = segmento;
  result.cores = [];
  result.tamanhos = [];
  result.variacoes = [];

  if (produto.fotos.length >= 1) {
    result.fotos = produto.fotos;
  } else {
    result.fotos = [];
  }

  if (produto.possui_variacao === "1") {
    // O `valor_venda` da raiz é o da primeira tabela de preço: a variação usa
    // a mesma tabela.
    const tabela = Array.isArray(produto.valores)
      ? produto.valores[0]?.tipo_id
      : undefined;
    for (const v of produto.variacoes) {
      const variacao: VariacaoProduto = {
        id: v.variacao.variacao_api_id,
        idErp: String(v.variacao.id),
        codigo: String(v.variacao.codigo ?? "").trim(),
        estoque: Number(v.variacao.estoque),
        valor: precoVariacao(v.variacao.valores, tabela, result.valor),
      };
      result.variacoes.push(variacao);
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
          variacao.cor = { id: opc.id, nome: nomes[indice], hex: opc.hex };
        } else if (opc?.tipo === "tamanho") {
          variacao.tamanho = opc.nome;
        } else if (opc?.tipo === "genero") {
          result.genero = opc.nome.toUpperCase();
        } else if (opc?.tipo === "duasCores") {
          result.duasCores = opc.hex;
        }
      }
    }
    definirVariacoes(result, result.variacoes);
  }

  return result;
}

/** Preço da variação na tabela escolhida; sem ele, o preço da raiz. */
function precoVariacao(
  valores: ValorTabela[] | undefined,
  tabela: string | undefined,
  padrao: number,
): number {
  if (!Array.isArray(valores) || valores.length === 0) return padrao;
  const linha = valores.find((v) => v.tipo_id === tabela) ?? valores[0];
  const preco = Number(linha?.valor_venda);
  return Number.isFinite(preco) && preco > 0 ? preco : padrao;
}

/** Cores e tamanhos das variações, sem repetição e na ordem em que aparecem. */
export function opcoesDe(variacoes: VariacaoProduto[]): {
  cores: CorProduto[];
  tamanhos: string[];
} {
  const cores: CorProduto[] = [];
  const tamanhos: string[] = [];
  for (const { cor, tamanho } of variacoes) {
    if (cor && !cores.some((c) => c.id === cor.id)) cores.push(cor);
    if (tamanho && !tamanhos.includes(tamanho)) tamanhos.push(tamanho);
  }
  return { cores, tamanhos };
}

/**
 * Define as variações do produto e recalcula o que depende delas: o estoque
 * (soma das variações) e as listas de cores e tamanhos.
 */
export function definirVariacoes(
  produto: Produto,
  variacoes: VariacaoProduto[],
): void {
  produto.variacoes = variacoes;
  produto.estoque = variacoes.reduce((soma, v) => soma + v.estoque, 0);
  // O card do catálogo mostra o menor preço; o cobrado é o da variação.
  if (variacoes.length > 0) {
    produto.valor = Math.min(...variacoes.map((v) => v.valor));
  }
  Object.assign(produto, opcoesDe(variacoes));
}
