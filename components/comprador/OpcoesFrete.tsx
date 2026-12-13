"use client";

import { Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { consultarFrete } from "../../app/(pagamento)/pagamento/frete";
import type { OpcaoFrete } from "@/lib/frete/tipos";
import formatarMoeda from "@/types/utilitarios/formatarMoeda";
import OpcaoEscolha from "./OpcaoEscolha";

type Estado =
  | { status: "carregando" }
  | { status: "erro"; erro: string }
  | { status: "ok"; opcoes: OpcaoFrete[] };

type Props = {
  cep: string;
  itens: { quantidade: number; valor: number }[];
  escolhida: OpcaoFrete | null;
  aoEscolher: (opcao: OpcaoFrete | null) => void;
  erro?: string;
};

const prazo = (o: OpcaoFrete) =>
  o.prazoMin === o.prazoMax
    ? `${o.prazoMax} dias úteis`
    : `${o.prazoMin} a ${o.prazoMax} dias úteis`;

/** Use com `key` = CEP + itens: ao mudar, a cotação recomeça do zero. */
export default function OpcoesFrete({
  cep,
  itens,
  escolhida,
  aoEscolher,
  erro,
}: Props) {
  const [estado, setEstado] = useState<Estado>({ status: "carregando" });

  useEffect(() => {
    let cancelado = false;
    consultarFrete(cep, itens).then((resultado) => {
      if (cancelado) return;
      setEstado(
        resultado.ok
          ? { status: "ok", opcoes: resultado.opcoes }
          : { status: "erro", erro: resultado.erro },
      );
    });
    return () => {
      cancelado = true;
      aoEscolher(null);
    };
    // A cotação refaz quando o `key` do componente muda (CEP ou itens).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-semibold">Opções de envio</legend>
      {estado.status === "carregando" && (
        <p className="text-sm text-secondary">Calculando o frete...</p>
      )}
      {estado.status === "erro" && (
        <p role="alert" className="text-sm text-red-600">
          {estado.erro}
        </p>
      )}
      {estado.status === "ok" &&
        estado.opcoes.map((opcao) => (
          <OpcaoEscolha
            key={opcao.id}
            name="opcaoFrete"
            value={String(opcao.id)}
            checked={escolhida?.id === opcao.id}
            onChange={() => aoEscolher(opcao)}
            icone={<Truck size={20} />}
            // Só a transportadora e o valor; o nome do serviço (.Com,
            // .Package) fica de fora. Sem a empresa, cai no nome do serviço.
            titulo={`${opcao.empresa || opcao.nome} · ${formatarMoeda(opcao.preco)}`}
            descricao={`Entrega em ${prazo(opcao)}.`}
          />
        ))}
      {erro && (
        <p role="alert" className="text-xs text-red-600">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
