import { unstable_cache } from "next/cache";
import { ApiResponse } from "@/types/apiResponse";
import { apiRequest } from "./cliente";
import { consultarComRetentativa } from "./retentativa";
import { ProdutoApi } from "@/types/produto/produtoApi";
import { Produto } from "@/types/produto/produto";

type Loja = "NEWFLOW" | "INTIMIDADE";

const newflow_id = process.env.newflow_id;
const intimidade_id = process.env.intimidade_id;

function escolherLoja(loja: Loja) {
  if (loja == "INTIMIDADE") {
    return intimidade_id;
  } else {
    return newflow_id;
  }
}

export async function getProdutosApiLoja(loja: Loja): Promise<ProdutoApi[]> {
  const lojaId = escolherLoja(loja);

  if (!lojaId) {
    throw new Error(`ID da loja ${loja} não configurado.`);
  }

  const params = new URLSearchParams({ loja_id: lojaId });
  const response: ApiResponse<ProdutoApi[]> = await apiRequest(
    `produtos?${params.toString()}`,
    "GET",
  );

  return response.data;
}

export async function unificarProdutos(
  produtosIntimidade: Produto[],
  produtosNewFlow: Produto[],
): Promise<Produto[]> {
  const unificados = produtosNewFlow.map((produto) => {
    const correspondente = produtosIntimidade.find(
      (outro) =>
        produto.codigo_interno !== "" &&
        outro.codigo_interno === produto.codigo_interno,
    );

    if (!correspondente) return produto;

    return {
      ...produto,
      estoque: produto.estoque + correspondente.estoque,
    };
  });

  const somenteIntimidade = produtosIntimidade.filter((produto) => {
    return !produtosNewFlow.some(
      (outro) =>
        produto.codigo_interno !== "" &&
        produto.codigo_interno === outro.codigo_interno,
    );
  });

  return somenteIntimidade.concat(unificados);
}

export async function getProdutoLojaById(
  id: number,
  loja: Loja,
): Promise<ProdutoApi> {
  const lojaId = escolherLoja(loja);

  if (!lojaId) {
    throw new Error(`ID da loja ${loja} não configurado.`);
  }

  const params = new URLSearchParams({
    id: String(id),
    loja_id: lojaId,
  });

  const response = await apiRequest<ProdutoApi[]>(
    `produtos?${params.toString()}`,
    "GET",
  );

  const produto = response.data.find((produto) => produto.id == String(id));

  if (!produto) {
    throw new Error(`Produto ${id} não encontrado`);
  }

  return produto;
}

export async function getProdutoLojaByCodigo(
  codigo: string,
  loja: Loja,
): Promise<ProdutoApi> {
  const codigoInterno = codigo.trim();

  if (!codigoInterno) {
    throw new Error("Código não informado.");
  }

  const lojaId = escolherLoja(loja);

  if (!lojaId) {
    throw new Error(`ID da loja ${loja} não configurado.`);
  }

  const params = new URLSearchParams({ loja_id: lojaId });
  params.set("codigo", codigoInterno); // parâmetro de busca da API

  const { data }: ApiResponse<ProdutoApi[]> = await apiRequest(
    `produtos?${params.toString()}`,
    "GET",
  );

  const correspondencias = data.filter(
    (produto) => produto.codigo_interno === codigoInterno,
  );

  if (correspondencias.length === 0) {
    throw new Error(`Produto ${codigoInterno} não encontrado.`);
  }

  if (correspondencias.length > 1) {
    throw new Error(
      `Mais de um produto encontrado para o código ${codigoInterno}.`,
    );
  }

  return correspondencias[0];
}

/**
 * Versão em cache de getProdutoLojaByCodigo, usada pela página do produto.
 * A primeira visita consulta o ERP; as seguintes, de qualquer usuário, reutilizam.
 * Persistência de 10 minutos.
 * Erros não são guardados, então códigos inválidos não poluem o cache.
 */
export async function buscarProdutoCacheado(
  codigo: string,
  loja: Loja = "NEWFLOW",
): Promise<ProdutoApi> {
  const codigoInterno = codigo.trim();
  const buscar = unstable_cache(
    () =>
      consultarComRetentativa(() =>
        getProdutoLojaByCodigo(codigoInterno, loja),
      ),
    ["gestaoclick-produto-v1", loja, codigoInterno],
    {
      revalidate: 600,
      tags: ["gestaoclick-produtos", `produto-${codigoInterno}`],
    },
  );
  return buscar();
}
