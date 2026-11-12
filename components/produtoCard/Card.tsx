import ProdutoCarrosel from "./ProdutoCarrosel";
import ProductColor from "./ProductColor";
import { Produto } from "@/types/produto/produto";
import Link from "next/link";

export default function ProductCard({ produto }: { produto: Produto }) {
  const valor_string: string = produto.valor
    .toFixed(2)
    .toString()
    .replace(".", ",");

  const nomeFormatado = String(produto.nome ?? "")
    .trim()
    .toLocaleLowerCase("pt-BR")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0].toLocaleUpperCase("pt-BR") + word.slice(1))
    .join(" ");
  const nomeExibicao = nomeFormatado || "Produto sem nome";

  return (
    <div className="w-full max-w-77 min-w-0 mx-auto h-full min-h-135">
      <ProdutoCarrosel produto={produto} />
      <div className="h-[25%] flex flex-col font-medium">
        <span className="text-[10px] pb-2 text-accent font-semibold tracking-widest">
          Moda Intima
        </span>
        <h2 className="text-lg pb-2 font-semibold tracking-wide">
          <Link href={`/produto/${encodeURIComponent(produto.codigo_interno)}`}>
            {nomeExibicao}
          </Link>
        </h2>
        <span className="text-sm pb-1 text-accent font-bold">
          R$ {valor_string}
        </span>
        <span className="text-secondary text-[10px] pb-2">
          Até 2x sem juros
        </span>
        {produto.cores && (
          <div id="colors" className="flex gap-2 pb-2 overflow-hidden">
            {produto.cores.map((cor) => (
              <Link
                key={cor}
                href={`/produto/${encodeURIComponent(produto.codigo_interno)}`}
              >
                <ProductColor color={cor} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
