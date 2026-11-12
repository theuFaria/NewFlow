"use client";

import { Produto } from "@/types/produto/produto";

export default function ProductDetails({ produto }: { produto: Produto }) {
  return (
    <div>
      <h2>{produto.nome}</h2>
    </div>
  );
}
