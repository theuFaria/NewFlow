import { unstable_cache } from "next/cache";
import { getProdutoLojaByCodigo } from "@/lib/gestaoclick/produto";
import {
  lerProdutosSelecionados,
  type ProdutoSelecionado,
} from "@/lib/catalogo/produtoSelecionado";
import type { Produto } from "@/types/produto/produto";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import { mapperProduto } from "@/lib/mapeadores/produto";
import { DicionarioVariacoes } from "@/types/produto/grade";
import {
  buscarDicionarioGrupos,
  getIdSegmentos,
} from "@/lib/gestaoclick/grupo";
import { classificarSegmentoPorGrupo } from "@/lib/catalogo/grupos";
import type {
  DicionarioGrupos,
  GruposRaizSegmentos,
} from "@/types/produto/grupo";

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
  const produtos: Produto[] = [];
  const pendentes: ProdutoPendente[] = [];

  for (const item of selecionados) {
    try {
      const produto = await getProdutoLojaByCodigo(
        item.codigo_interno,
        "NEWFLOW",
      );
      const segmento = classificarSegmentoPorGrupo(
        produto.grupo_id,
        dicionarioGrupos,
        raizes,
      );
      produtos.push(mapperProduto(produto, dicionario, segmento));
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
        const segmento = classificarSegmentoPorGrupo(
          produto.grupo_id,
          dicionarioGrupos,
          raizes,
        );
        produtos.push(mapperProduto(produto, dicionario, segmento));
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
  ["catalogo-produtos-selecionados-v4-segmento"],
  { revalidate: 1800 },
);
