"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { TipoEntrega } from "@/lib/compra/comprador";
import type { OpcaoFrete } from "@/lib/frete/tipos";

type CheckoutContextValue = {
  tipoEntrega: TipoEntrega;
  setTipoEntrega: (tipo: TipoEntrega) => void;
  /** Opção de frete escolhida (só no envio). */
  frete: OpcaoFrete | null;
  setFrete: (frete: OpcaoFrete | null) => void;
};

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

/** Divide entre o formulário e o resumo o que muda o total: entrega e frete. */
export default function CheckoutProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [tipoEntrega, setTipoEntrega] = useState<TipoEntrega>("envio");
  const [frete, setFrete] = useState<OpcaoFrete | null>(null);

  const valor = useMemo(
    () => ({ tipoEntrega, setTipoEntrega, frete, setFrete }),
    [tipoEntrega, frete],
  );

  return (
    <CheckoutContext.Provider value={valor}>
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const contexto = useContext(CheckoutContext);
  if (contexto === null) {
    throw new Error("useCheckout deve ser usado dentro de CheckoutProvider");
  }
  return contexto;
}
