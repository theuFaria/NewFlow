import ProdutoImage from "./ProductImage";
import ProductColor from "./ProductColor";
import { Produto } from "@/types/produto/produto";
import Link from "next/link";
import formatarNome from "@/types/utilitarios/formatarNome";
import formatarMoeda from "@/types/utilitarios/formatarMoeda";

export default function ProductCard({ produto }: { produto: Produto }) {
  const valorFormatado = formatarMoeda(produto.valor);
  const nomeFormatado = formatarNome(String(produto.nome ?? ""));
  const nomeExibicao = nomeFormatado || "Produto sem nome";

  return (
    <div className="w-full max-w-77 min-w-0 mx-auto h-full min-h-135">
      <ProdutoImage produto={produto} />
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
          {valorFormatado}
        </span>
        <span className="text-secondary text-[10px] pb-2">
          Até 2x sem juros
        </span>
        {produto.cores && (
          <div id="colors" className="flex gap-2 pb-2 overflow-hidden">
            {produto.cores.map((cor) => (
              <Link
                key={cor.id}
                title={cor.nome}
                aria-label={`Ver ${nomeExibicao} na cor ${cor.nome}`}
                href={`/produto/${encodeURIComponent(produto.codigo_interno)}`}
              >
                <ProductColor color={cor.hex} hover />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
