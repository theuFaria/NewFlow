"use client";

import Link from "next/link";
import { Search, ShoppingCart } from "lucide-react";
import Button from "../ui/Button";
import { useCarrinho } from "../carrinho/CartProvider";

export default function NavbarEcommerce() {
  const links = [
    { label: "Moda Intima", href: "" },
    { label: "Moda Fitness", href: "" },
  ];

  const { abrirCarrinho, quantidadeItens } = useCarrinho();

  const size = 18;

  return (
    <nav className="grid h-15 w-full grid-cols-[1fr_auto_1fr] items-center px-8 border-b border-secondary shadow">
      <ul className="flex gap-6 font-semibold text-sm">
        {links &&
          links.map((link) => (
            <Link href={link.href} key={link.label}>
              {link.label}
            </Link>
          ))}
      </ul>
      <span className="justify-self-center whitespace-nowrap font-semibold text-2xl tracking-wide">
        <Link href={"/catalogo"}>New Flow</Link>
      </span>
      <ul className="flex gap-6 justify-self-end items-center">
        <li>
          <Search size={size} />
        </li>
        <li>
          <Button
            onClick={() => abrirCarrinho()}
            variant="empty"
            aria-label={
              quantidadeItens > 0
                ? `Abrir carrinho, ${quantidadeItens} ${quantidadeItens === 1 ? "item" : "itens"}`
                : "Abrir carrinho"
            }
            className="relative hover:cursor-pointer"
          >
            <ShoppingCart size={size} />
            {quantidadeItens > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white"
              >
                {quantidadeItens}
              </span>
            )}
          </Button>
        </li>
      </ul>
    </nav>
  );
}
