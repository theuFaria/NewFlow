"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRight, ChevronLeft, Circle } from "lucide-react";
import { Produto } from "@/types/produto/produto";
import Link from "next/link";

export default function ProdutoCarrosel({ produto }: { produto: Produto }) {
  const [indice, setIndice] = useState(0);
  if (produto.fotos.length === 0) {
    return (
      <div className="relative mb-1.5 aspect-4/5 w-full overflow-hidden">
        <Image
          src="/images/produto_indisponivel.svg"
          alt="Imagem indisponível"
          fill
          sizes="(max-width: 768px) 100vw, 25vw"
          className="rounded-sm object-cover"
        />
      </div>
    );
  }

  function proximaImagem() {
    setIndice((indice) =>
      indice !== produto.fotos.length - 1 ? indice + 1 : 0,
    );
  }

  function imagemAnterior() {
    setIndice((indice) =>
      indice === 0 ? produto.fotos.length - 1 : indice - 1,
    );
  }

  return (
    <div className="w-full h-[75%] relative mb-1.5 group overflow-hidden">
      <Link
        href={`/produto/${encodeURIComponent(produto.codigo_interno)}`}
        className="cursor-default"
      >
        <Image
          src={produto.fotos[indice]}
          alt={produto.nome}
          fill={true}
          className="object-cover rounded-sm"
          sizes="1000"
          loading="eager"
        />
      </Link>
      {produto.fotos.length > 1 && (
        <div className="absolute inset-0 pointer-events-none hidden justify-between items-center px-2 group-hover:flex duration-150">
          <button
            type="button"
            onClick={imagemAnterior}
            aria-label="Ver imagem anterior"
            className="py-1 hover:cursor-pointer w-8 h-8 rounded-full bg-[#5A595F]  opacity-50 flex items-center justify-center pointer-events-auto"
          >
            <span className="pr-1">
              <ChevronLeft size={20} />
            </span>
          </button>

          <div className="flex h-full items-end justify-center gap-3 mb-4">
            {produto.fotos.map((_, posicao) => (
              <Circle
                key={posicao}
                size={8}
                fill={indice === posicao ? "#111" : "#eee"}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={proximaImagem}
            aria-label="Ver próxima imagem"
            className="py-1 hover:cursor-pointer w-8 h-8 bg-[#5A595F] rounded-full opacity-50 flex items-center justify-center pointer-events-auto"
          >
            <span className="pl-1">
              <ChevronRight size={20} />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
