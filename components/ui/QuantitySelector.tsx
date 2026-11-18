"use client";
import { Plus, Minus } from "lucide-react";
import { useState } from "react";

export default function QuantitySelector() {
  const [quantidade, setQuantidade] = useState(1);

  function diminuir() {
    if (quantidade <= 1) {
      return;
    }
    setQuantidade(quantidade - 1);
  }

  function aumentar() {
    setQuantidade(quantidade + 1);
  }
  const tamanho = 16;
  return (
    <div
      className={`flex justify-between items-center w-40 border border-border p-2 rounded-md`}
    >
      <button type="button" id="plus" onClick={diminuir} key={"plus"}>
        <Minus
          size={tamanho}
          cursor={quantidade <= 1 ? "default" : "pointer"}
        />
      </button>
      <span className="transition-all duration-300" id="quantidade">
        {quantidade}
      </span>
      <button type="button" id="aumentar" onClick={aumentar} key={"minus"}>
        <Plus size={tamanho} cursor={"pointer"} />
      </button>
    </div>
  );
}
