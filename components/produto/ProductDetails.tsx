import { Produto } from "@/types/produto/produto";
import FormatarNome from "@/types/utilitarios/formatarNome";
import ProductColor from "../produtoCard/ProductColor";
import formatarMoeda from "@/types/utilitarios/formatarMoeda";
import BreadcrumbPagina from "@/components/layout/BreadcrumbPagina";

type Props = {
  produto: Produto;
  cor: number;
  tamanho: number;
  aoAlterarCor: (novoValor: number) => void;
  aoAlterarTamanho: (novoValor: number) => void;
};

export default function ProductDetails({
  produto,
  cor: indiceCores,
  tamanho: indiceTamanho,
  aoAlterarCor,
  aoAlterarTamanho,
}: Props) {
  const nomeFormatado = FormatarNome(produto.nome);
  const segmento = FormatarNome(produto.segmento);
  const valorFormatado = formatarMoeda(produto.valor);
  const cores = produto.cores ? produto.cores : [];
  const tamanhos = produto.tamanhos ? produto.tamanhos : [];
  const clasesDivTamanho =
    "border-border border flex justify-center items-center w-14 h-12 rounded-md";

  return (
    <div>
      <div id="nome" className="flex flex-col gap-5">
        <BreadcrumbPagina
          pagina="produto"
          nomeProduto={nomeFormatado}
          segmento={`Moda ${segmento}`}
        />
        <h2 className="text-2xl">{nomeFormatado}</h2>
        <span className="text-sm text-secondary mt-[-15]">{`Moda ${segmento}`}</span>
        <span className="text-xl">{valorFormatado}</span>
        <hr className="text-secondary" />
      </div>
      {cores && (
        <div id="colors" className="mt-5">
          <p className="">
            <span className="font-semibold">Cor: </span>
            {cores[indiceCores]?.nome}
          </p>
          <div className="flex gap-5 mt-2">
            {cores.map((cor, posicao) => {
              return (
                <div className="mt-2" key={cor.id}>
                  <button
                    type="button"
                    aria-label={cor.nome}
                    onClick={() => aoAlterarCor(posicao)}
                  >
                    {posicao === indiceCores ? (
                      <div className="rounded-full border-black border-2">
                        <ProductColor
                          color={cor.hex}
                          sizes={35}
                          key={cor.id}
                          className="border-white"
                        />
                      </div>
                    ) : (
                      <div className="rounded-full border-secondary border">
                        <ProductColor
                          color={cor.hex}
                          sizes={35}
                          key={cor.id}
                          className="border-white hover:border-0"
                        />
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div id="tamahos" className="mt-2">
        <p className="text-md">
          <span className="font-semibold">Tamanho: </span>
          {tamanhos[indiceTamanho]}
        </p>
        <div className="flex gap-5 mt-2">
          {tamanhos.map((tamanho, posicao) => {
            if (posicao === indiceTamanho) {
              return (
                <div
                  className={`${clasesDivTamanho} bg-black text-white`}
                  key={tamanho}
                >
                  {tamanho}
                </div>
              );
            }
            return (
              <button
                type="button"
                key={tamanho}
                onClick={() => aoAlterarTamanho(posicao)}
              >
                <div
                  className={`${clasesDivTamanho} hover:border-2 hover:border-black hover:cursor-pointer`}
                >
                  {tamanho}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
