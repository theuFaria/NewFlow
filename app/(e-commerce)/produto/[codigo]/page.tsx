import { Suspense } from "react";
import { connection } from "next/server";
import { getProdutoLojaByCodigo } from "@/lib/gestaoclick/produto";
import { mapperProduto } from "@/lib/mapper/produto";
import { buscarDicionarioVariacoes } from "@/lib/gestaoclick/grade";
import { DicionarioVariacoes } from "@/types/grade";
import ProductDetails from "@/components/ui/ProductDetails";
import BreadcrumbPagina from "@/components/ui/BreadcrumbPagina";

type Props = {
  params: Promise<{ codigo: string }>;
};

async function ConteudoProduto({ params }: Props) {
  await connection();
  const { codigo } = await params;
  const dicionario: DicionarioVariacoes = await buscarDicionarioVariacoes();

  const produto = mapperProduto(
    await getProdutoLojaByCodigo(codigo, "NEWFLOW"),
    dicionario,
  );

  return (
    <>
      <BreadcrumbPagina pagina="produto" nomeProduto={produto.nome} />
      <section id="imagem" className="w-1/2"></section>
      <section id="produto" className="w-1/2">
        <ProductDetails produto={produto} />
      </section>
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
