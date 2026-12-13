import {
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// O banco guarda só o que o GestãoClick não resolve bem: a sequência do número
// da venda, a ligação pedido ↔ venda ↔ pagamento e os avisos do gateway já
// processados. Produtos, estoque e cadastro do cliente (CPF incluso) ficam no
// GestãoClick.

export const STATUS_PEDIDO = [
  /** Registrado aqui; cliente e venda ainda sendo criados no GestãoClick. */
  "criando",
  "aguardando_pagamento",
  "pago",
  "cancelado",
  /** Falhou ao criar no GestãoClick; ver `erro`. */
  "falhou",
] as const;
export type StatusPedido = (typeof STATUS_PEDIDO)[number];

/** Item como foi conferido no servidor (preço do GestãoClick). */
export type ItemPedido = {
  codigoProduto: string;
  /** id do produto na loja NewFlow do GestãoClick. */
  produtoId: string;
  /** id da variação na loja NewFlow (não o `variacao_api_id`). */
  variacaoErpId?: string;
  nome: string;
  cor?: string;
  tamanho?: string;
  quantidade: number;
  valor: number;
};

export const pedidos = pgTable("pedidos", {
  id: uuid("id").primaryKey().defaultRandom(),
  /**
   * Vai como `codigo` da venda no GestãoClick. Começa em 100000 para não
   * coincidir com a numeração das vendas feitas na loja.
   */
  numero: integer("numero")
    .notNull()
    .unique()
    .generatedAlwaysAsIdentity({ startWith: 100000 }),
  status: text("status", { enum: STATUS_PEDIDO }).notNull().default("criando"),
  email: text("email").notNull(),
  tipoEntrega: text("tipo_entrega", { enum: ["retirada", "envio"] }).notNull(),
  /** Serviço do Melhor Envio escolhido (só no envio). */
  servicoFreteId: integer("servico_frete_id"),
  valorProdutos: numeric("valor_produtos", { precision: 10, scale: 2 }).notNull(),
  valorFrete: numeric("valor_frete", { precision: 10, scale: 2 }).notNull(),
  valorTotal: numeric("valor_total", { precision: 10, scale: 2 }).notNull(),
  itens: jsonb("itens").$type<ItemPedido[]>().notNull(),
  /** id do cliente no GestãoClick. */
  clienteId: text("cliente_id"),
  /** id da venda no GestãoClick (o do caminho /vendas/{id}). */
  vendaId: text("venda_id"),
  /** id da cobrança no gateway de pagamento. */
  pagamentoId: text("pagamento_id"),
  erro: text("erro"),
  criadoEm: timestamp("criado_em", { withTimezone: true })
    .notNull()
    .defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Avisos do gateway já recebidos: o mesmo aviso não é processado duas vezes. */
export const eventosPagamento = pgTable("eventos_pagamento", {
  /** id do aviso no gateway. */
  id: text("id").primaryKey(),
  pedidoId: uuid("pedido_id").references(() => pedidos.id),
  recebidoEm: timestamp("recebido_em", { withTimezone: true })
    .notNull()
    .defaultNow(),
  processadoEm: timestamp("processado_em", { withTimezone: true }),
});
