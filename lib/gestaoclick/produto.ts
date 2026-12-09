import { unstable_cache } from "next/cache";
import { ApiResponse } from "@/types/apiResponse";
import { apiRequest } from "./cliente";
import { consultarComRetentativa } from "./retentativa";
import { ProdutoApi } from "@/types/produto/produtoApi";
import { Produto } from "@/types/produto/produto";
import { definirVariacoes, opcoesDe } from "@/lib/mapeadores/produto";

export type Loja = "NEWFLOW" | "INTIMIDADE";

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

/**
 * Estoque compartilhado: as duas lojas guardam o saldo do mesmo produto e a
 * Intimidade pode ficar negativa. A quantidade à venda é NewFlow + Intimidade,
 * variação por variação (uma variação com saldo ≤ 0 não pode ser vendida).
 *
 * Devolve só os produtos da NewFlow. `variacoes` traz todas as cadastradas, com
 * o saldo somado (mínimo 0); `estoque`, `cores` e `tamanhos` consideram apenas
 * as que têm saldo. Produto sem nenhuma unidade vem com `estoque` 0, para o
 * chamador descartá-lo do catálogo.
 */
export function unificarProdutos(
  produtosIntimidade: Produto[],
  produtosNewFlow: Produto[],
): Produto[] {
  return produtosNewFlow.map((produto) => {
    const correspondente = produtosIntimidade.find(
      (outro) =>
        produto.codigo_interno !== "" &&
        outro.codigo_interno === produto.codigo_interno,
    );
    const unificado: Produto = { ...produto };

    if (produto.variacoes.length === 0) {
      // Sem variações: o saldo é o do próprio produto.
      unificado.estoque = Math.max(
        0,
        produto.estoque + (correspondente?.estoque ?? 0),
      );
      return unificado;
    }

    // A variação é a mesma nas duas lojas quando o `variacao_api_id` coincide.
    const saldoIntimidade = new Map(
      (correspondente?.variacoes ?? []).map((v) => [v.id, v.estoque]),
    );
    // Todas as variações cadastradas ficam (com saldo mínimo 0): "não existe"
    // é diferente de "esgotada", e a página do produto mostra a diferença.
    const todas = produto.variacoes.map((v) => ({
      ...v,
      estoque: Math.max(0, v.estoque + (saldoIntimidade.get(v.id) ?? 0)),
    }));
    const comSaldo = todas.filter((v) => v.estoque > 0);

    definirVariacoes(unificado, todas);
    // `estoque`, `cores` e `tamanhos` consideram só o que pode ser vendido.
    Object.assign(unificado, opcoesDe(comSaldo));
    return unificado;
  });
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
 * Persistência de 3 minutos (o estoque muda com as vendas).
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
      revalidate: 180,
      tags: ["gestaoclick-produtos", `produto-${codigoInterno}`],
    },
  );
  return buscar();
}
