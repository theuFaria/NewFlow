import { Plus, Minus } from "lucide-react";

type Props = {
  quantidade: number;
  aoAlterar: (novoValor: number) => void;
  width?: string;
  height?: string;
  iconsSize?: number;
};

export default function QuantitySelector({
  quantidade,
  aoAlterar,
  width,
  height,
  iconsSize = 16,
}: Props) {
  const tamanho = iconsSize;
  return (
    <div
      className={`flex justify-between ${width ? "" : "w-40"} items-center border border-border p-2 rounded-md`}
      style={{ width, height }}
    >
      <button
        type="button"
        aria-label="Diminuir quantidade"
        disabled={quantidade <= 1}
        onClick={() => aoAlterar(quantidade - 1)}
      >
        <Minus
          size={tamanho}
          cursor={quantidade <= 1 ? "default" : "pointer"}
        />
      </button>
      <span className="transition-all duration-300">{quantidade}</span>
      <button
        type="button"
        aria-label="Aumentar quantidade"
        onClick={() => aoAlterar(quantidade + 1)}
      >
        <Plus size={tamanho} cursor={"pointer"} />
      </button>
    </div>
  );
}
