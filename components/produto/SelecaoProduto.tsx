"use client";

import ProductDetails from "./ProductDetails";
import BuyProduct from "./BuyProduct";
import { Produto } from "@/types/produto/produto";
import { useState } from "react";
import { ItemCart } from "@/types/carrinho/ItemCart";

type Props = {
  produto: Produto;
};

export default function SelecaoProduto({ produto }: Props) {
  const [quantidade, setQuantidade] = useState(1);
  const [cor, setCor] = useState(0);
  const [tamanho, setTamanho] = useState(0);
  const corSelecionada = produto.cores?.at(cor)?.nome;
  const tamanhoSelecionado = produto.tamanhos?.at(tamanho);

  function criarItem(): ItemCart {
    return {
      id: `${produto.id}|${corSelecionada ?? ""}|${tamanhoSelecionado ?? ""}`,
      nome: produto.nome,
      imagem: produto.fotos[0],
      cor: corSelecionada,
      tamanho: tamanhoSelecionado,
      quantidade: quantidade,
      valor: produto.valor,
      codigoProduto: produto.codigo_interno,
    };
  }
  return (
    <div className="flex flex-col gap-5">
      <ProductDetails
        produto={produto}
        cor={cor}
        aoAlterarCor={setCor}
        tamanho={tamanho}
        aoAlterarTamanho={setTamanho}
      />
      <BuyProduct
        quantidade={quantidade}
        aoAlterar={setQuantidade}
        produtoSelecionado={criarItem()}
      />
    </div>
  );
}
