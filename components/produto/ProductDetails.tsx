import { Produto, CorProduto } from "@/types/produto/produto";
import FormatarNome from "@/types/utilitarios/formatarNome";
import ProductColor from "../produtoCard/ProductColor";
import formatarMoeda from "@/types/utilitarios/formatarMoeda";
import BreadcrumbPagina from "@/components/layout/BreadcrumbPagina";
import Button from "../ui/Button";

export type OpcaoCor = { cor: CorProduto; disponivel: boolean };
export type OpcaoTamanho = { nome: string; disponivel: boolean };

type Props = {
  produto: Produto;
  /** Preço a mostrar: o da variação escolhida, ou o do produto. */
  valor: number;
  cores: OpcaoCor[];
  tamanhos: OpcaoTamanho[];
  /** `null` = nada escolhido ainda. */
  corId: string | null;
  tamanho: string | null;
  aoAlterarCor: (id: string) => void;
  aoAlterarTamanho: (nome: string) => void;
};

function BarraDiagonal() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <line
        x1="0"
        y1="100%"
        x2="100%"
        y2="0"
        stroke="currentColor"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function ProductDetails({
  produto,
  valor,
  cores,
  tamanhos,
  corId,
  tamanho: tamanhoEscolhido,
  aoAlterarCor,
  aoAlterarTamanho,
}: Props) {
  const nomeFormatado = FormatarNome(produto.nome);
  const segmento = FormatarNome(produto.segmento);
  const valorFormatado = formatarMoeda(valor);
  const corAtual = cores.find(({ cor }) => cor.id === corId)?.cor;
  const clasesDivTamanho =
    "relative border-border border flex justify-center items-center w-14 h-12 rounded-md";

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
      {cores.length > 0 && (
        <div id="colors" className="mt-5">
          <p className="">
            <span className="font-semibold">Cor: </span>
            {corAtual?.nome ?? (
              <span className="text-secondary">Selecione</span>
            )}
          </p>
          <div className="flex gap-5 mt-2">
            {cores.map(({ cor, disponivel }) => {
              const escolhida = cor.id === corId;
              return (
                <div className="mt-2" key={cor.id}>
                  <Button
                    variant="empty"
                    aria-label={`${cor.nome}${disponivel ? "" : " (indisponível)"}`}
                    aria-pressed={escolhida}
                    title={disponivel ? cor.nome : `${cor.nome}: indisponível`}
                    className={disponivel ? "" : "opacity-40"}
                    onClick={() => aoAlterarCor(cor.id)}
                  >
                    <div
                      className={
                        escolhida
                          ? "rounded-full border-black border-2"
                          : "rounded-full border-secondary border"
                      }
                    >
                      <ProductColor
                        color={cor.hex}
                        sizes={35}
                        className={
                          escolhida
                            ? "border-white"
                            : "border-white hover:border-0"
                        }
                      />
                    </div>
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {tamanhos.length > 0 && (
        <div id="tamahos" className="mt-2">
          <p className="text-md">
            <span className="font-semibold">Tamanho: </span>
            {tamanhoEscolhido ?? (
              <span className="text-secondary">Selecione</span>
            )}
          </p>
          <div className="flex gap-5 mt-2">
            {tamanhos.map(({ nome, disponivel }) => {
              const escolhido = nome === tamanhoEscolhido;
              return (
                <Button
                  variant="empty"
                  key={nome}
                  aria-pressed={escolhido}
                  aria-label={`${nome}${disponivel ? "" : " (indisponível)"}`}
                  title={disponivel ? nome : `${nome}: indisponível`}
                  onClick={() => aoAlterarTamanho(nome)}
                >
                  <div
                    className={`${clasesDivTamanho} ${
                      escolhido
                        ? "bg-black text-white"
                        : "hover:border-2 hover:border-black hover:cursor-pointer"
                    } ${disponivel ? "" : "opacity-40"}`}
                  >
                    {nome}
                    {!disponivel && <BarraDiagonal />}
                  </div>
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
