"use client";

import Image from "next/image";
import Link from "next/link";
import { useCarrinho } from "@/components/carrinho/CartProvider";
import { useCheckout } from "./CheckoutProvider";
import formatarMoeda from "@/types/utilitarios/formatarMoeda";
import formatarNome from "@/types/utilitarios/formatarNome";
import Button from "../ui/Button";

export default function ResumoPedido() {
  const { items, carrinhoCarregado, abrirCarrinho } = useCarrinho();

  const { tipoEntrega, frete } = useCheckout();

  const subtotal = items.reduce(
    (soma, it) => soma + it.valor * it.quantidade,
    0,
  );
  const valorFrete = tipoEntrega === "envio" ? (frete?.preco ?? null) : 0;
  const total = subtotal + (valorFrete ?? 0);

  return (
    <section
      aria-labelledby="resumo-titulo"
      className="flex w-full flex-col gap-5 rounded-lg bg-sand p-8 lg:w-120 lg:shrink-0"
    >
      <div className="flex items-center justify-between font-semibold">
        <h2 id="resumo-titulo" className="text-xl">
          Seu pedido
        </h2>
        <Button
          onClick={abrirCarrinho}
          className="text-[13px] underline hover:cursor-pointer"
          variant="empty"
          texto="Editar carrinho"
        ></Button>
      </div>

      {!carrinhoCarregado ? (
        <p className="text-sm text-secondary">Carregando pedido...</p>
      ) : items.length === 0 ? (
        <div className="flex flex-col gap-2 text-sm text-secondary">
          <p>Seu carrinho está vazio.</p>
          <Link
            href="/catalogo"
            className="font-semibold text-black underline underline-offset-2"
          >
            Ver catálogo
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-5">
            {items.map((item, i) => (
              <li
                key={item.id}
                className={`flex items-start gap-4 ${i > 0 ? "border-t border-border pt-5" : ""}`}
              >
                <div className="relative h-24 w-18 shrink-0 overflow-hidden rounded bg-white">
                  <Image
                    src={item.imagem || "/images/produto_indisponivel.svg"}
                    alt={`Produto ${item.nome}`}
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="text-sm font-semibold">
                    {formatarNome(item.nome)}
                  </p>
                  {(item.cor || item.tamanho) && (
                    <p className="whitespace-pre-wrap text-xs text-secondary">
                      {[
                        item.cor && `Cor: ${item.cor}`,
                        item.tamanho && `Tamanho: ${item.tamanho}`,
                      ]
                        .filter(Boolean)
                        .join("   ")}
                    </p>
                  )}
                  <p className="text-xs text-secondary">
                    Quantidade: {item.quantidade}
                  </p>
                </div>
                <p className="whitespace-nowrap text-sm font-semibold">
                  {formatarMoeda(item.valor * item.quantidade)}
                </p>
              </li>
            ))}
          </ul>

          <hr className="h-0.5 border-0 bg-(--page-ink)" />
          <div className="flex items-center justify-between text-sm text-secondary">
            <span>Subtotal</span>
            <span>{formatarMoeda(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-secondary">
            <span>
              {tipoEntrega === "envio" ? "Frete" : "Retirada na loja"}
            </span>
            <span>
              {valorFrete === null
                ? "Calculado após o CEP"
                : valorFrete === 0
                  ? "Grátis"
                  : formatarMoeda(valorFrete)}
            </span>
          </div>
          <hr className="border-border" />
          <div className="flex items-center justify-between text-xl font-bold">
            <span>Total</span>
            <span>{formatarMoeda(total)}</span>
          </div>
          {/* <p className="text-xs text-secondary">
            Até 2x de {formatarMoeda(total / 2)} sem juros
          </p> */}
        </>
      )}
    </section>
  );
}
