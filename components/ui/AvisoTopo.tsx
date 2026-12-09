"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";

type Props = {
  mensagem: string;
  aoFechar: () => void;
  /** Tempo, em milissegundos, até o aviso sumir sozinho. */
  duracao?: number;
};

/** Aviso centralizado na horizontal e no topo da tela; some sozinho. */
export default function AvisoTopo({
  mensagem,
  aoFechar,
  duracao = 4000,
}: Props) {
  useEffect(() => {
    const tempo = setTimeout(aoFechar, duracao);
    return () => clearTimeout(tempo);
  }, [mensagem, aoFechar, duracao]);

  return (
    <div
      role="alert"
      className="fixed left-1/2 top-5 z-50 flex max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-md border border-border bg-white px-5 py-3 text-sm font-semibold shadow-lg"
    >
      <TriangleAlert size={18} aria-hidden="true" />
      <span>{mensagem}</span>
    </div>
  );
}
