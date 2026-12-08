import { Suspense } from "react";
import { connection } from "next/server";
import { buscarProdutos } from "./content";
import CatalogoProdutos from "../../../components/ui/CatalogoProdutos";
import { Tally1 } from "lucide-react";
import BreadcrumbPagina from "@/components/layout/BreadcrumbPagina";

async function ConteudoCatalogo() {
  // Evita consultar o ERP durante o build; a consulta fica no cache do servidor.
  await connection();

  let resultado: Awaited<ReturnType<typeof buscarProdutos>> | null = null;

  try {
    resultado = await buscarProdutos();
  } catch (erro) {
    console.error("Falha ao carregar o catálogo:", erro);
  }

  if (!resultado) {
    return <p role="alert">Não foi possível carregar o catálogo agora.</p>;
  }

  const { produtos, pendentes } = resultado;

  if (pendentes.length > 0) {
    console.warn(`${pendentes.length} item(ns) do CSV aguardam conferência.`);
  }

  return (
    <>
      <div className="mb-13 flex w-full justify-between">
        <BreadcrumbPagina pagina="produtos" />
        <span className="flex items-center rounded-xl text-sm">
          {`${produtos.length} ${produtos.length === 1 ? "produto" : "produtos"}`}
          <span className="pl-2">
            <Tally1 size={16} />
          </span>
        </span>
      </div>
      <CatalogoProdutos produtos={produtos} />
    </>
  );
}

export default function Catalogo() {
  return (
    <main className="container mt-5">
      <div className="w-full h-[10%] mb-13">
        <p className="font-bold text-2xl">Um novo fluxo de beleza</p>
        <div className="flex w-full justify-between">
          <span className="text-secondary text-sm">
            Movimento, estilo e conforto em cada detalhe.
          </span>
        </div>
      </div>
      <Suspense fallback={<p>Carregando catálogo...</p>}>
        <ConteudoCatalogo />
      </Suspense>
    </main>
  );
}
