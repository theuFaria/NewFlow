"use client";

import { Produto } from "@/types/produto/produto";
import Image from "next/image";
import { useState } from "react";

export default function ProductImage({ produto }: { produto: Produto }) {
  const [indice, setIndice] = useState(0);
  const fotos = produto.fotos;

  if (fotos.length === 0) {
    return (
      <div className="w-full h-[60%] contain-content">
        <Image
          src="/images/produto_indisponivel.svg"
          alt={`Produto sem imagem`}
          width={500}
          height={500}
          className="w-full h-full object-contain col-span-3"
        ></Image>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-6 mb-8">
      <div className="col-span-1">
        {fotos.map((foto, posicao) => {
          return (
            <button
              key={foto}
              type="button"
              onClick={() => setIndice(posicao)}
              aria-label={`Ver imagem ${posicao + 1} de ${produto.nome}`}
              className={`h-30 w-30 shrink-0 overflow-hidden rounded-md ${posicao === indice ? "border-2" : ""}`}
            >
              <Image
                src={foto}
                alt={`Imagem ${posicao} de ${produto.nome}`}
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            </button>
          );
        })}
      </div>
      <div className="col-span-5">
        <Image
          src={fotos[indice]}
          width={1000}
          height={1000}
          alt={`Imagem do ${produto.nome}`}
          className="rounded-md"
        />
      </div>
    </div>
  );
}
