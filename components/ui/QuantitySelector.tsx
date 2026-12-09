import { Plus, Minus } from "lucide-react";

type Props = {
  quantidade: number;
  aoAlterar: (novoValor: number) => void;
  /** Quantidade máxima permitida (o estoque disponível). */
  maximo?: number;
  width?: string;
  height?: string;
  iconsSize?: number;
};

export default function QuantitySelector({
  quantidade,
  aoAlterar,
  maximo,
  width,
  height,
  iconsSize = 16,
}: Props) {
  const tamanho = iconsSize;
  const noMaximo = maximo !== undefined && quantidade >= maximo;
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
        disabled={noMaximo}
        title={noMaximo ? "Estoque máximo atingido" : undefined}
        onClick={() => aoAlterar(quantidade + 1)}
      >
        <Plus size={tamanho} cursor={noMaximo ? "default" : "pointer"} />
      </button>
    </div>
  );
}
