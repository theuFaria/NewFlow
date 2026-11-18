import Button from "../ui/button";
import QuantitySelector from "../ui/QuantitySelector";

export default function BuyProduct() {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <QuantitySelector />
        <Button texto="Comprar" variant="primary" sizes={50} />
      </div>
      <Button texto="Adicionar a sacola" variant="white" />
    </div>
  );
}
