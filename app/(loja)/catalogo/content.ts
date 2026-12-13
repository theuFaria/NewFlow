import { unstable_cache } from "next/cache";
import { getProdutoLojaByCodigo } from "@/lib/gestaoclick/produto";
import {
  lerProdutosSelecionados,
  type ProdutoSelecionado,
} from "@/lib/catalogo/produtoSelecionado";
import {
  montarProdutoUnificado,
  type ContextoProduto,
} from "@/lib/catalogo/produtoUnificado";
import type { Produto } from "@/types/produto/produto";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import {
  buscarDicionarioGrupos,
  getIdSegmentos,
} from "@/lib/gestaoclick/grupo";
import type {
  DicionarioGrupos,
  GruposRaizSegmentos,
} from "@/types/produto/grupo";
import type { DicionarioVariacoes } from "@/types/produto/grade";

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
  dicionario: DicionarioVariacoes,
  dicionarioGrupos: DicionarioGrupos,
  raizes: GruposRaizSegmentos,
): Promise<ResultadoCatalogo> {
  const contexto: ContextoProduto = { dicionario, dicionarioGrupos, raizes };
  const produtos: Produto[] = [];
  const pendentes: ProdutoPendente[] = [];

  // Esgotados também aparecem (só para ver), depois dos que têm estoque.
  // Desativados no GestãoClick ficam de fora.
  const esgotados: Produto[] = [];
  const adicionar = (produto: Produto) => {
    if (!produto.ativo) return;
    (produto.estoque > 0 ? produtos : esgotados).push(produto);
  };

  for (const item of selecionados) {
    try {
      adicionar(
        await montarProdutoUnificado(
          item.codigo_interno,
          contexto,
          getProdutoLojaByCodigo,
        ),
      );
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
        adicionar(
          await montarProdutoUnificado(
            item.codigo,
            contexto,
            getProdutoLojaByCodigo,
          ),
        );
        pendentes.splice(pendentes.indexOf(item), 1);
      } catch (erro) {
        item.motivo = erro instanceof Error ? erro.message : String(erro);
      }
    }
  }

  if (pendentes.length > 0) {
    console.error("Produtos que falharam após a segunda tentativa:", pendentes);
  }

  return { produtos: [...produtos, ...esgotados], pendentes };
}

export async function buscarProdutos(): Promise<ResultadoCatalogo> {
  const selecionados = await lerProdutosSelecionados();
  if (selecionados.length === 0) return { produtos: [], pendentes: [] };

  const raizes = getIdSegmentos();
  const dicionario = await buscarDicionarioVariacoes();
  const dicionarioGrupos = await buscarDicionarioGrupos();
  return buscarCatalogoEmCache(
    selecionados,
    dicionario,
    dicionarioGrupos,
    raizes,
  );
}

// Alterações no CSV, nas referências ou nas raízes geram outra entrada.
const buscarCatalogoEmCache = unstable_cache(
  carregarCatalogoSelecionado,
  ["catalogo-produtos-selecionados-v8-variacao-erp"],
  // Curto porque o estoque muda com as vendas; a compra confere de novo.
  { revalidate: 900 },
);
