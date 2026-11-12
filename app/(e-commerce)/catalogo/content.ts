import { unstable_cache } from "next/cache";
import { getProdutoLojaByCodigo } from "@/lib/gestaoclick/produto";
import {
  lerProdutosSelecionados,
  type ProdutoSelecionado,
} from "@/lib/catalogo/produtoSelecionado";
import type { Produto } from "@/types/produto/produto";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import { mapperProduto } from "@/lib/mapper/produto";
import { DicionarioVariacoes } from "@/types/grade";

export type ProdutoPendente = {
  codigo: string;
  motivo: string;
};

export type ResultadoCatalogo = {
  produtos: Produto[];
  pendentes: ProdutoPendente[];
};

async function carregarCatalogoSelecionado(
  selecionados: ProdutoSelecionado[],
): Promise<ResultadoCatalogo> {
  const produtos: Produto[] = [];
  const pendentes: ProdutoPendente[] = [];
  const dicionario: DicionarioVariacoes = await buscarDicionarioVariacoes();

  for (const item of selecionados) {
    try {
      const produto = await getProdutoLojaByCodigo(
        item.codigo_interno,
        "NEWFLOW",
      );
      produtos.push(mapperProduto(produto, dicionario));
    } catch (erro) {
      const produto: ProdutoPendente = {
        codigo: item.codigo_interno,
        motivo: erro instanceof Error ? erro.message : String(erro),
      };
      pendentes.push(produto);
    }
  }

  if (pendentes.length > 0) {
    for (const item of [...pendentes]) {
      try {
        const produto = await getProdutoLojaByCodigo(item.codigo, "NEWFLOW");
        produtos.push(mapperProduto(produto, dicionario));
        pendentes.splice(pendentes.indexOf(item), 1);
      } catch (erro) {
        item.motivo = erro instanceof Error ? erro.message : String(erro);
      }
    }
  }

  if (pendentes.length > 0) {
    console.error("Produtos que falharam após a segunda tentativa:", pendentes);
  }

  return { produtos, pendentes };
}

export async function buscarProdutos(): Promise<ResultadoCatalogo> {
  const selecionados = await lerProdutosSelecionados();
  return buscarCatalogoEmCache(selecionados);
}

// O Next inclui os argumentos na chave: alterações na seleção do CSV geram
// outra entrada, enquanto seleções iguais reutilizam o catálogo em cache.
const buscarCatalogoEmCache = unstable_cache(
  carregarCatalogoSelecionado,
  ["catalogo-produtos-selecionados-v2"],
  { revalidate: 1800 },
);
