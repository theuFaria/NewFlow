import { Suspense } from "react";
import { connection } from "next/server";
import { getProdutoLojaByCodigo } from "@/lib/gestaoclick/produto";
import { consultarComRetentativa } from "@/lib/gestaoclick/retentativa";
import { mapperProduto } from "@/lib/mapper/produto";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import {
  buscarDicionarioGrupos,
  getIdSegmentos,
} from "@/lib/gestaoclick/grupo";
import { classificarSegmentoPorGrupo } from "@/lib/catalogo/grupos";
import { DicionarioVariacoes } from "@/types/produto/grade";
import type { Produto as ProdutoCatalogo } from "@/types/produto/produto";
import ProductDetails from "@/components/produto/ProductDetails";
import ProductImage from "@/components/produto/ProductImage";
import BuyProduct from "@/components/produto/BuyProduct";

type Props = {
  params: Promise<{ codigo: string }>;
};

async function ConteudoProduto({ params }: Props) {
  await connection();
  const { codigo } = await params;
  let produto: ProdutoCatalogo | null = null;

  try {
    const raizes = getIdSegmentos();
    const dicionario: DicionarioVariacoes = await buscarDicionarioVariacoes();
    const dicionarioGrupos = await buscarDicionarioGrupos();
    const produtoApi = await consultarComRetentativa(() =>
      getProdutoLojaByCodigo(codigo, "NEWFLOW"),
    );
    const segmento = classificarSegmentoPorGrupo(
      produtoApi.grupo_id,
      dicionarioGrupos,
      raizes,
    );
    produto = mapperProduto(produtoApi, dicionario, segmento);
  } catch (erro) {
    console.error("Falha ao carregar o produto:", codigo, erro);
  }

  if (!produto) {
    return (
      <p role="alert">
        Não foi possível carregar este produto agora. Tente novamente em
        instantes.
      </p>
    );
  }

  return (
    <>
      <article className="flex gap-x-14 mt-8">
        <section id="imagem" className="w-2/3">
          <ProductImage produto={produto} />
        </section>
        <section id="produto" className="w-1/3 flex flex-col gap-5">
          <ProductDetails produto={produto} />
          <BuyProduct />
        </section>
      </article>
    </>
  );
}

export default function Produto({ params }: Props) {
  return (
    <main className="container">
      <Suspense fallback={<p>Carregando produto...</p>}>
        <ConteudoProduto params={params} />
      </Suspense>
    </main>
  );
}
