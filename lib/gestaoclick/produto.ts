import { unstable_cache } from "next/cache";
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
    const todas = produto.variacoes.map((v) => ({
      ...v,
      estoque: Math.max(0, v.estoque + (saldoIntimidade.get(v.id) ?? 0)),
    }));
    const comSaldo = todas.filter((v) => v.estoque > 0);

    definirVariacoes(unificado, todas);
    Object.assign(unificado, opcoesDe(comSaldo));
    return unificado;
  });
}

const MAX_PAGINAS_CODIGO = 5;

function isObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/** Confere só o que é usado para escolher o produto; o mapeador lê o resto. */
function isProdutoApi(valor: unknown): valor is ProdutoApi {
  return (
    isObjeto(valor) &&
    typeof valor.id === "string" &&
    typeof valor.codigo_interno === "string"
  );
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

  // O filtro `codigo` é parcial (código interno ou de barras): um código curto
  // pode trazer muitos produtos, então lê todas as páginas antes de concluir
  // que o produto não existe.
  const correspondencias: ProdutoApi[] = [];
  for (let pagina = 1; ; pagina++) {
    if (pagina > MAX_PAGINAS_CODIGO) {
      throw new Error(
        `Busca pelo código ${codigoInterno} trouxe resultados demais.`,
      );
    }
    const params = new URLSearchParams({
      loja_id: lojaId,
      codigo: codigoInterno,
      limite: "100",
      pagina: String(pagina),
    });
    const resposta = await apiRequest<unknown>(
      `produtos?${params.toString()}`,
      "GET",
    );
    if (
      !isObjeto(resposta) ||
      resposta.code !== 200 ||
      resposta.status !== "success" ||
      !Array.isArray(resposta.data) ||
      !resposta.data.every(isProdutoApi)
    ) {
      throw new Error(
        `Resposta inválida ao consultar o produto ${codigoInterno}.`,
      );
    }
    correspondencias.push(
      ...resposta.data.filter(
        (produto) => produto.codigo_interno.trim() === codigoInterno,
      ),
    );
    const meta = resposta.meta;
    if (!isObjeto(meta)) {
      throw new Error("Metadados de paginação dos produtos inválidos.");
    }
    if (meta.proxima_pagina === null || resposta.data.length === 0) break;
  }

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
