import { ItemCart } from "@/types/cart/ItemCart";
import { useCarrinho } from "../cart/CartProvider";
import Button from "../ui/Button";
import QuantitySelector from "../ui/QuantitySelector";

type Props = {
  quantidade: number;
  aoAlterar: (novoValor: number) => void;
  produtoSelecionado: ItemCart;
};

export default function BuyProduct({
  quantidade,
  aoAlterar,
  produtoSelecionado,
}: Props) {
  const { abrirCarrinho, adicionarItem } = useCarrinho();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <QuantitySelector quantidade={quantidade} aoAlterar={aoAlterar} />
        <Button
          texto="Comprar"
          variant="primary"
          sizes={50}
          onClick={() => {
            adicionarItem(produtoSelecionado);
            abrirCarrinho();
          }}
        />
      </div>
      <Button
        texto="Adicionar a sacola"
        variant="white"
        onClick={() => adicionarItem(produtoSelecionado)}
      />
    </div>
  );
}
