"use client";

import Image from "next/image";
import { ItemCart } from "@/types/carrinho/ItemCart";
import formatarNome from "@/types/utilitarios/formatarNome";
import formatarMoeda from "@/types/utilitarios/formatarMoeda";
import QuantitySelector from "../ui/QuantitySelector";
import { useCarrinho } from "./CartProvider";
import Link from "next/link";
import Button from "../ui/Button";
import { useState } from "react";
import styles from "./ItemCart.module.css";

const DURACAO_SAIDA_MS = 300;

type Props = {
  item: ItemCart;
  border?: boolean;
};

export default function ItemCard({ item, border }: Props) {
  const { atualizarQuantidade, removerItem } = useCarrinho();
  const [saindo, setSaindo] = useState(false);
  const nomeFormatado = formatarNome(item.nome);
  const valorTotal = item.valor * item.quantidade;

  function remover() {
    if (saindo) return;
    const semMovimento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (semMovimento) {
      removerItem(item);
      return;
    }
    setSaindo(true);

    setTimeout(() => removerItem(item), DURACAO_SAIDA_MS);
  }

  return (
    <div className={`${styles.item} ${saindo ? styles.item_saindo : ""}`}>
      <div className={styles.item_conteudo}>
        <div
          className={`grid grid-cols-5 pt-4 gap-y-10 ${border ? `border-b border-border pb-4` : ""}`}
        >
          <div className="col-span-1">
            <Link
              href={`/produto/${encodeURIComponent(item.codigoProduto)}`}
              title="Página do Produto"
            >
              <Image
                src={
                  item.imagem ? item.imagem : "/images/produto_indisponivel.svg"
                }
                alt={`Produto ${item.nome}`}
                height={500}
                width={300}
              />
            </Link>
          </div>
          <div className="col-span-3 ml-3 flex flex-col justify-between">
            <div>
              <Link
                href={`/produto/${encodeURIComponent(item.codigoProduto)}`}
                title="Página do Produto"
              >
                <h4 className="font-semibold text-sm">{nomeFormatado}</h4>
              </Link>
              <div className="text-[10px] text-secondary flex gap-4 mt-1">
                <span>Cor: {item.cor}</span>
                <span>Tamanho: {item.tamanho}</span>
              </div>
            </div>
            <QuantitySelector
              aoAlterar={(novo) => atualizarQuantidade(item, novo)}
              quantidade={item.quantidade}
              maximo={item.estoque}
              width="75px"
              iconsSize={10}
              height="25px"
            />
          </div>
          <div className="col-span-1 flex flex-col justify-between text-[12px]">
            <span className="text-[12px] font-semibold">
              {formatarMoeda(valorTotal)}
            </span>
            <Button
              texto="Remover"
              variant="empty"
              className="flex justify-start hover:underline underline-offset-2 hover:cursor-pointer"
              onClick={remover}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
