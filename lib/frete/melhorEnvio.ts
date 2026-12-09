import "server-only";

import { z } from "zod";
import type { OpcaoFrete } from "./tipos";
import { consultarComRetentativa } from "@/lib/gestaoclick/retentativa";


const pedidoSchema = z.object({
  cepDestino: z.string().regex(/^\d{8}$/),
  itens: z
    .array(
      z.object({
        quantidade: z.number().int().min(1).max(999),
        valor: z.number().min(0).max(100000),
      }),
    )
    .min(1)
    .max(50),
});

export type PedidoFrete = z.infer<typeof pedidoSchema>;

const respostaSchema = z.array(
  z.looseObject({
    id: z.number(),
    name: z.string(),
    price: z.coerce.number().optional(),
    custom_price: z.coerce.number().optional(),
    delivery_time: z.number().optional(),
    custom_delivery_time: z.number().optional(),
    delivery_range: z.object({ min: z.number(), max: z.number() }).optional(),
    custom_delivery_range: z
      .object({ min: z.number(), max: z.number() })
      .optional(),
    error: z.unknown().optional(),
    company: z.object({ name: z.string() }).optional(),
  }),
);

function configuracao() {
  const env = process.env;
  const numero = (valor: string | undefined) =>
    Number(valor?.replace(",", "."));
  const cfg = {
    url: env.MELHORENVIO_URL?.replace(/\/$/, ""),
    token: env.MELHORENVIO_TOKEN,
    contato: env.MELHORENVIO_CONTATO,
    cepOrigem: env.FRETE_CEP_ORIGEM?.replace(/\D/g, ""),
    peso: numero(env.FRETE_PESO_ITEM_KG),
    largura: numero(env.FRETE_LARGURA_CM),
    altura: numero(env.FRETE_ALTURA_CM),
    comprimento: numero(env.FRETE_COMPRIMENTO_CM),
  };
  const ok =
    cfg.url &&
    cfg.token &&
    cfg.contato &&
    cfg.cepOrigem?.length === 8 &&
    [cfg.peso, cfg.largura, cfg.altura, cfg.comprimento].every(
      (n) => Number.isFinite(n) && n > 0,
    );
  if (!ok) {
    throw new Error("Variáveis de ambiente do frete não configuradas.");
  }
  return cfg as Required<typeof cfg>;
}

/**
 * Cota o frete no Melhor Envio. Cada unidade usa o pacote padrão configurado;
 * o Melhor Envio agrupa os itens. Só leitura: pode repetir em caso de falha.
 */
export async function cotarFrete(pedido: PedidoFrete): Promise<OpcaoFrete[]> {
  const dados = pedidoSchema.parse(pedido);
  const cfg = configuracao();

  const corpo = {
    from: { postal_code: cfg.cepOrigem },
    to: { postal_code: dados.cepDestino },
    products: dados.itens.map((item, indice) => ({
      id: String(indice + 1),
      width: cfg.largura,
      height: cfg.altura,
      length: cfg.comprimento,
      weight: cfg.peso,
      insurance_value: Number(item.valor.toFixed(2)),
      quantity: item.quantidade,
    })),
  };

  const resposta = await consultarComRetentativa(async () => {
    const r = await fetch(`${cfg.url}/api/v2/me/shipment/calculate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.token}`,
        "User-Agent": `NewFlow (${cfg.contato})`,
      },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (!r.ok) throw new Error(`Melhor Envio respondeu HTTP ${r.status}.`);
    return r.json();
  });

  const servicos = respostaSchema.parse(resposta);

  return servicos
    .flatMap((s): OpcaoFrete[] => {
      // Serviço que não atende o CEP vem sem preço ou com erro.
      const preco = s.custom_price ?? s.price;
      if (s.error || preco === undefined || !Number.isFinite(preco)) return [];
      const faixa = s.custom_delivery_range ?? s.delivery_range;
      const dias = s.custom_delivery_time ?? s.delivery_time ?? faixa?.max ?? 0;
      return [
        {
          id: s.id,
          nome: s.name,
          empresa: s.company?.name ?? "",
          preco,
          prazoMin: faixa?.min ?? dias,
          prazoMax: faixa?.max ?? dias,
        },
      ];
    })
    .sort((a, b) => a.preco - b.preco);
}
