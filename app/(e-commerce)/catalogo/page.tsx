import { Suspense } from "react";
import { connection } from "next/server";
import { buscarProdutos } from "./content";
import CatalogoProdutos from "./CatalogoProdutos";
import type { Produto } from "@/types/produto/produto";
import { Tally1 } from "lucide-react";

let produtos: Produto[] | null;

async function ConteudoCatalogo() {
  // Evita consultar o ERP durante o build; a consulta fica no cache do servidor.
  await connection();

  try {
    produtos = await buscarProdutos();
  } catch (erro) {
    console.error("Falha ao carregar o catálogo:", erro);
    produtos = null;
  }

  return produtos === null ? (
    <p role="alert">Não foi possível carregar o catálogo agora.</p>
  ) : (
    <CatalogoProdutos produtos={produtos} />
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
          {produtos && (
            <span className="text-sm flex p-1 px-2 items-center rounded-xl">
              {`${produtos.length} ${produtos.length > 1 ? "produtos" : "produto"} `}{" "}
              <span className="pl-2">
                <Tally1 size={16} />
              </span>
            </span>
          )}
        </div>
      </div>
      <Suspense fallback={<p>Carregando catálogo...</p>}>
        <ConteudoCatalogo />
      </Suspense>
    </main>
  );
}
