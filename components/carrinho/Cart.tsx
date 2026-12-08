"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Button from "../ui/Button";
import { Divide, X } from "lucide-react";
import { useCarrinho } from "./CartProvider";
import styles from "./Cart.module.css";
import ItemCard from "./ItemCart";
import formatarMoeda from "@/types/utilitarios/formatarMoeda";

export default function Cart() {
  const { fecharCarrinho, cartIsOpen, items } = useCarrinho();
  const carrinhoRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!cartIsOpen) return;

    function aoClicar(evento: MouseEvent) {
      const alvo = evento.target as Node;
      if (!carrinhoRef.current?.contains(alvo) && alvo.isConnected) {
        fecharCarrinho();
      }
    }

    function aoPressionarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") fecharCarrinho();
    }

    document.addEventListener("click", aoClicar);
    document.addEventListener("keydown", aoPressionarTecla);
    return () => {
      document.removeEventListener("click", aoClicar);
      document.removeEventListener("keydown", aoPressionarTecla);
    };
  }, [cartIsOpen, fecharCarrinho]);

  const valorTotal = formatarMoeda(
    items.reduce((soma, item) => soma + item.valor * item.quantidade, 0),
  );

  return (
    <aside
      ref={carrinhoRef}
      aria-label="Carrinho de compras"
      className={`${styles.animation}
        ${cartIsOpen ? styles.animation_open : ""}
        absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white p-6 shadow-xl`}
      inert={!cartIsOpen}
    >
      <header className="flex justify-between w-full border-b border-border items-center pb-2 pr-2 shrink-0">
        <span className="font-semibold text-xl">Carrinho</span>
        <Button
          onClick={() => fecharCarrinho()}
          className="hover:cursor-pointer"
        >
          <X size={20} />
        </Button>
      </header>
      <div id="items" className="flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-secondary">
            <p className="leading-5">
              Seu carrinho está vazio
              <br />
              Explore nossa loja para achar seu fluxo.
            </p>
            <Link href="/catalogo" onClick={fecharCarrinho}>
              <Button
                texto="Continuar Comprando"
                variant="primary"
                className="p-2.5"
                textSize="md"
              ></Button>
            </Link>
          </div>
        ) : (
          items.map((item, index) => (
            <ItemCard
              item={item}
              key={item.id}
              border={index !== items.length - 1}
            />
          ))
        )}
      </div>
      {items.length != 0 && (
        <footer className="flex shrink-0 flex-col gap-2 border-t-2 border-black text-sm">
          <div className="mt-4 flex justify-between text-secondary">
            <span>Subtotal: </span>
            <span>{valorTotal}</span>
          </div>
          <hr className="text-border" />
          <div className="flex justify-between font-semibold">
            <span>Total:</span>
            <span>{valorTotal}</span>
          </div>
          <hr className="text-border" />
          <Link href={"/pagamento"} onClick={fecharCarrinho}>
            <Button texto="Finalizar Compra" variant="primary" />
          </Link>
          <Button
            texto="Continuar Comprando"
            variant="white"
            onClick={() => fecharCarrinho()}
          />
        </footer>
      )}
    </aside>
  );
}
