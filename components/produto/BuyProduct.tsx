import { ItemCart } from "@/types/carrinho/ItemCart";
import { useCarrinho } from "../carrinho/CartProvider";
import Button from "../ui/Button";
import QuantitySelector from "../ui/QuantitySelector";

type Props = {
  quantidade: number;
  maximo: number;
  aoAlterar: (novoValor: number) => void;
  /** `null` enquanto falta escolher cor ou tamanho. */
  produtoSelecionado: ItemCart | null;
  /** A combinação escolhida existe, mas está sem estoque. */
  indisponivel: boolean;
  aoFaltarSelecao: () => void;
};

export default function BuyProduct({
  quantidade,
  maximo,
  aoAlterar,
  produtoSelecionado,
  indisponivel,
  aoFaltarSelecao,
}: Props) {
  const { abrirCarrinho, adicionarItem } = useCarrinho();

  if (indisponivel) {
    return (
      <p
        role="status"
        className="rounded-md border border-border bg-red-50 shadow p-4 text-sm font-semibold"
      >
        Produto indisponível nesta combinação.
      </p>
    );
  }

  function adicionar(abrirDepois: boolean) {
    if (!produtoSelecionado) {
      aoFaltarSelecao();
      return;
    }
    adicionarItem(produtoSelecionado);
    if (abrirDepois) abrirCarrinho();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <QuantitySelector
          quantidade={quantidade}
          maximo={produtoSelecionado ? maximo : undefined}
          aoAlterar={aoAlterar}
        />
        <Button
          texto="Comprar"
          variant="primary"
          onClick={() => adicionar(true)}
        />
      </div>
      <Button
        texto="Adicionar a sacola"
        variant="white"
        onClick={() => adicionar(false)}
      />
    </div>
  );
}
