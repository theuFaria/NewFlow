"use client";

import { useState } from "react";
import Image from "next/image";
import type { Produto } from "@/types/produto/produto";
import Link from "next/link";
import Button from "../ui/Button";

export default function ProdutoImage({ produto }: { produto: Produto }) {
  const [mostrarSegundaFoto, setMostrarSegundaFoto] = useState(false);
  if (produto.fotos.length === 0) {
    return (
      <div className="relative mb-1.5 aspect-4/5 w-full overflow-hidden">
        <Link
          href={`/produto/${encodeURIComponent(produto.codigo_interno)}`}
          className="cursor-default"
          key={produto.codigo_interno}
        >
          <Image
            src="/images/produto_indisponivel.svg"
            alt="Imagem indisponível"
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="rounded-sm object-cover"
          />
        </Link>
      </div>
    );
  }

  const foto =
    mostrarSegundaFoto && produto.fotos.length > 1
      ? produto.fotos[1]
      : produto.fotos[0];

  return (
    <div className="w-full h-[75%] relative mb-1.5 overflow-hidden group-relative">
      <Link
        href={`/produto/${encodeURIComponent(produto.codigo_interno)}`}
        className="block h-full w-full cursor-default"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") {
            setMostrarSegundaFoto(true);
          }
        }}
        onPointerLeave={() => setMostrarSegundaFoto(false)}
      >
        <Image
          src={foto}
          alt={produto.nome}
          fill
          className="object-cover rounded-sm"
          sizes="(max-width: 768px) 100vw, 25vw"
          loading="eager"
        />
      </Link>
    </div>
  );
}
