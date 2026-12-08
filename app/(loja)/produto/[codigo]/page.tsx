import { Suspense } from "react";
import { connection } from "next/server";
import { buscarProdutoCacheado } from "@/lib/gestaoclick/produto";
import { mapperProduto } from "@/lib/mapeadores/produto";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import {
  buscarDicionarioGrupos,
  getIdSegmentos,
} from "@/lib/gestaoclick/grupo";
import { classificarSegmentoPorGrupo } from "@/lib/catalogo/grupos";
import { DicionarioVariacoes } from "@/types/produto/grade";
import type { Produto as ProdutoCatalogo } from "@/types/produto/produto";
import ProductImage from "@/components/produto/ProductImage";
import Loading from "./loading";
import SelecaoProduto from "@/components/produto/SelecaoProduto";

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
    const produtoApi = await buscarProdutoCacheado(codigo);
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
      <div
        className="w-full flex-1 flex items-center justify-center"
        role="alert"
      >
        <div className="shadow-md rounded-xl w-100 h-50 p-10 flex flex-col justify-center items-center">
          <p>
            Não foi possível carregar o produto agora. Tente novamente em
            instantes...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <article className="flex gap-x-14 mt-8">
        <section id="imagem" className="w-2/3">
          <ProductImage produto={produto} />
        </section>
        <section id="produto" className="w-1/3 flex flex-col">
          <SelecaoProduto produto={produto} />
        </section>
      </article>
    </>
  );
}

export default function Produto({ params }: Props) {
  return (
    <main className="container flex flex-col">
      <Suspense fallback={<Loading />}>
        <ConteudoProduto params={params} />
      </Suspense>
    </main>
  );
}
