"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Cart from "./Cart";
import { ItemCart } from "@/types/carrinho/ItemCart";

type CartContextValue = {
  cartIsOpen: boolean;
  abrirCarrinho: () => void;
  fecharCarrinho: () => void;
  adicionarItem: (item: ItemCart) => void;
  removerItem: (item: ItemCart) => void;
  atualizarQuantidade: (item: ItemCart, quantidade: number) => void;
  items: ItemCart[];
  quantidadeItens: number;
  carrinhoCarregado: boolean;
};

const CHAVE_STORAGE = "newflow:carrinho";

const CartContext = createContext<CartContextValue | null>(null);

/** Não deixa a quantidade passar do estoque conhecido (quando há). */
function limitar(quantidade: number, estoque: number | undefined) {
  return estoque === undefined ? quantidade : Math.min(quantidade, estoque);
}

type Props = {
  children: ReactNode;
};

export default function CartProvider({ children }: Props) {
  const [cartIsOpen, setOpen] = useState(false);

  const [items, setItems] = useState<ItemCart[]>([]);
  const [hidratado, setHidratado] = useState(false);

  const abrirCarrinho = useCallback(() => setOpen(true), []);
  const fecharCarrinho = useCallback(() => setOpen(false), []);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE_STORAGE);
      if (salvo) setItems(JSON.parse(salvo) as ItemCart[]);
    } catch {
      localStorage.removeItem(CHAVE_STORAGE);
    }
    setHidratado(true);
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(items));
  }, [items, hidratado]);

  const quantidadeItens = items.length;

  function removerItem(item: ItemCart) {
    setItems((itemAtuais) => itemAtuais.filter((it) => it.id !== item.id));
  }

  function adicionarItem(item: ItemCart) {
    setItems((itemAtuais) => {
      if (!itemAtuais.some((it) => it.id === item.id)) {
        return [...itemAtuais, item];
      }
      return itemAtuais.map((it) =>
        it.id === item.id
          ? {
              ...it,
              estoque: item.estoque,
              quantidade: limitar(it.quantidade + item.quantidade, item.estoque),
            }
          : it,
      );
    });
  }

  function atualizarQuantidade(item: ItemCart, quantidade: number) {
    setItems((itemAtuais) =>
      itemAtuais.map((it) =>
        it.id === item.id
          ? { ...it, quantidade: limitar(Math.max(1, quantidade), it.estoque) }
          : it,
      ),
    );
  }

  return (
    <CartContext.Provider
      value={{
        cartIsOpen,
        abrirCarrinho,
        fecharCarrinho,
        adicionarItem,
        removerItem,
        atualizarQuantidade,
        items,
        quantidadeItens,
        carrinhoCarregado: hidratado,
      }}
    >
      {children}
      <Cart />
    </CartContext.Provider>
  );
}

export function useCarrinho() {
  const context = useContext(CartContext);
  if (context === null) {
    throw new Error("useCarrinho deve ser usado dentro de CartProvider");
  }
  return context;
}
