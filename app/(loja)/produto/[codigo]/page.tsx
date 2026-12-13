import { Suspense } from "react";
import { connection } from "next/server";
import { buscarProdutoCacheado } from "@/lib/gestaoclick/produto";
import Link from "next/link";
import { montarProdutoUnificado } from "@/lib/catalogo/produtoUnificado";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import {
  buscarDicionarioGrupos,
  getIdSegmentos,
} from "@/lib/gestaoclick/grupo";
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
    produto = await montarProdutoUnificado(
      codigo,
      { dicionario, dicionarioGrupos, raizes },
      buscarProdutoCacheado,
    );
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

  // Esgotado abre normalmente (só para ver); desativado no GestãoClick, não.
  if (!produto.ativo) {
    return (
      <div
        className="w-full flex-1 flex items-center justify-center"
        role="status"
      >
        <div className="shadow-md rounded-xl w-100 h-50 p-10 flex flex-col justify-center items-center gap-3 text-center">
          <p>Este produto está indisponível no momento.</p>
          <Link href="/catalogo" className="font-semibold underline">
            Ver catálogo
          </Link>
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
